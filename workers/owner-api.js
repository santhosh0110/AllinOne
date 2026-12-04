/**
 * EverydayKit 2.0 — Cloudflare Worker Edge API
 * Protects all /api/owner/* routes with Cloudflare Access JWT verification
 * and uses parameterized D1 prepared statements.
 */

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  });
}

function decodeBase64Url(str) {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (str.length % 4)) % 4);
  const bin = atob(padded);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

/**
 * Verifies Cloudflare Access Cf-Access-Jwt-Assertion signature & claims.
 */
export async function verifyCloudflareAccessJwt(request, env) {
  const token = request.headers.get('Cf-Access-Jwt-Assertion');
  if (!token) {
    return { ok: false, status: 401, error: 'Missing Cloudflare Access assertion header.' };
  }
  if (!env.CF_ACCESS_TEAM_DOMAIN || !env.CF_ACCESS_AUD) {
    return { ok: false, status: 500, error: 'Cloudflare Access verification environment variables not configured.' };
  }

  const parts = token.split('.');
  if (parts.length !== 3) {
    return { ok: false, status: 401, error: 'Malformed JWT token.' };
  }

  try {
    const header = JSON.parse(new TextDecoder().decode(decodeBase64Url(parts[0])));
    const payload = JSON.parse(new TextDecoder().decode(decodeBase64Url(parts[1])));

    const now = Math.floor(Date.now() / 1000);
    if (typeof payload.exp === 'number' && payload.exp < now) {
      return { ok: false, status: 401, error: 'Access token expired.' };
    }
    const audList = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
    if (!audList.includes(env.CF_ACCESS_AUD)) {
      return { ok: false, status: 403, error: 'Access token audience mismatch.' };
    }

    const certsRes = await fetch(`https://${env.CF_ACCESS_TEAM_DOMAIN}/cdn-cgi/access/certs`);
    if (!certsRes.ok) {
      return { ok: false, status: 502, error: 'Unable to fetch Cloudflare Access JWKS.' };
    }
    const { keys = [] } = await certsRes.json();
    const jwk = keys.find((k) => k.kid === header.kid);
    if (!jwk) {
      return { ok: false, status: 401, error: 'Matching signing key not found.' };
    }

    const cryptoKey = await crypto.subtle.importKey(
      'jwk',
      jwk,
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
      false,
      ['verify']
    );

    const signedData = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);
    const signature = decodeBase64Url(parts[2]);
    const valid = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', cryptoKey, signature, signedData);
    if (!valid) {
      return { ok: false, status: 401, error: 'Invalid Access JWT signature.' };
    }

    return { ok: true, email: payload.email || 'owner' };
  } catch {
    return { ok: false, status: 401, error: 'Access JWT verification failed.' };
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Public anonymous feedback endpoint (no user accounts required)
    if (url.pathname === '/api/feedback' && request.method === 'POST') {
      if (!env.DB) return jsonResponse({ ok: false, error: 'D1 database binding unavailable.' }, 503);
      let body;
      try {
        body = await request.json();
      } catch {
        return jsonResponse({ ok: false, error: 'Invalid JSON payload.' }, 400);
      }
      const topic = String(body.topic || 'Feedback').trim().slice(0, 60);
      const message = String(body.message || '').trim().slice(0, 1500);
      const toolId = body.toolId ? String(body.toolId).trim().slice(0, 80) : null;
      if (!message) return jsonResponse({ ok: false, error: 'Message is required.' }, 400);

      await env.DB.prepare(
        'INSERT INTO feedback_submissions (tool_id, topic, message) VALUES (?1, ?2, ?3)'
      ).bind(toolId, topic, message).run();

      return jsonResponse({ ok: true }, 201);
    }

    // Protected Owner API routes
    if (url.pathname.startsWith('/api/owner/')) {
      const auth = await verifyCloudflareAccessJwt(request, env);
      if (!auth.ok) {
        return jsonResponse({ ok: false, error: auth.error }, auth.status);
      }
      if (!env.DB) {
        return jsonResponse({ ok: false, error: 'D1 database binding unavailable.' }, 503);
      }

      if (url.pathname === '/api/owner/overview' && request.method === 'GET') {
        const counts = await env.DB.prepare(
          `SELECT status, COUNT(*) as count FROM tools GROUP BY status`
        ).all();
        const bySector = await env.DB.prepare(
          `SELECT sector_id, COUNT(*) as total,
                  SUM(CASE WHEN status IN ('Completed', 'Tested') THEN 1 ELSE 0 END) as completed
           FROM tools GROUP BY sector_id ORDER BY total DESC`
        ).all();
        const bySubcategory = await env.DB.prepare(
          `SELECT subcategory_id, COUNT(*) as total,
                  SUM(CASE WHEN status IN ('Completed', 'Tested') THEN 1 ELSE 0 END) as completed
           FROM tools GROUP BY subcategory_id ORDER BY total DESC`
        ).all();
        const mostUsed = await env.DB.prepare(
          `SELECT id, name, sector_id, usage_count, status FROM tools ORDER BY usage_count DESC LIMIT 10`
        ).all();
        const recentTools = await env.DB.prepare(
          `SELECT id, name, sector_id, status, created_at FROM tools ORDER BY created_at DESC LIMIT 10`
        ).all();

        return jsonResponse({
          ok: true,
          ownerEmail: auth.email,
          statusCounts: counts.results || [],
          bySector: bySector.results || [],
          bySubcategory: bySubcategory.results || [],
          mostUsed: mostUsed.results || [],
          recentTools: recentTools.results || []
        });
      }

      if (url.pathname === '/api/owner/tools' && request.method === 'PATCH') {
        let body;
        try {
          body = await request.json();
        } catch {
          return jsonResponse({ ok: false, error: 'Invalid JSON body.' }, 400);
        }
        const allowed = new Set(['Planned', 'In Development', 'Completed', 'Tested']);
        if (!body.id || !allowed.has(body.status)) {
          return jsonResponse({ ok: false, error: 'Valid tool id and status are required.' }, 400);
        }
        await env.DB.prepare(
          `UPDATE tools SET status = ?1, updated_at = datetime('now') WHERE id = ?2`
        ).bind(body.status, String(body.id)).run();

        return jsonResponse({ ok: true });
      }

      return jsonResponse({ ok: false, error: 'Owner endpoint not found.' }, 404);
    }

    return jsonResponse({ ok: false, error: 'Route not found.' }, 404);
  }
};
