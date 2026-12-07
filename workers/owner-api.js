/**
 * EverydayKit 2.0 — Cloudflare Worker Edge API
 * Protects all /api/owner/* routes with Cloudflare Access JWT verification,
 * exposes /api/assistant (keeping API keys strictly server-side),
 * and records aggregate operational telemetry in D1 without storing PII.
 */

const DEFAULT_PUBLIC_SETTINGS = Object.freeze({
  aiEnabled: true,
  aiProvider: 'gemini',
  aiModel: 'gemini-2.0-flash',
  aiDailyLimit: 250,
  guideEnabled: true,
  defaultGuide: 'nila',
  animationsEnabled: true,
  guideIntensity: 'normal',
  donationEnabled: true,
  donationCooldownHours: 24,
  buyMeACoffeeUrl: 'https://buymeacoffee.com/santhosh01l'
});

const TELEMETRY_EVENT_ALLOWLIST = new Set([
  'pwa_installed',
  'pwa_install_prompted',
  'tool_failed',
  'donation_popup_displayed',
  'donation_popup_dismissed',
  'donation_link_clicked'
]);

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

export function sanitizeOwnerSettings(input = {}, base = DEFAULT_PUBLIC_SETTINGS) {
  const providers = new Set(['gemini', 'openai', 'workers-ai']);
  const normalizeGuide = (g) => {
    if (g === 'nila' || g === 'ava') return 'nila';
    if (g === 'santo' || g === 'alex') return 'santo';
    return null;
  };
  const intensities = new Set(['low', 'normal', 'high']);

  let safeUrl = base.buyMeACoffeeUrl;
  if (typeof input.buyMeACoffeeUrl === 'string' && input.buyMeACoffeeUrl.trim()) {
    try {
      const parsed = new URL(input.buyMeACoffeeUrl.trim());
      if (parsed.protocol === 'https:') safeUrl = parsed.toString();
    } catch {
      // keep previous valid URL
    }
  }

  return {
    aiEnabled: typeof input.aiEnabled === 'boolean' ? input.aiEnabled : base.aiEnabled,
    aiProvider: providers.has(input.aiProvider) ? input.aiProvider : base.aiProvider,
    aiModel: typeof input.aiModel === 'string' && input.aiModel.trim() ? input.aiModel.trim().slice(0, 64) : base.aiModel,
    aiDailyLimit: Math.min(10000, Math.max(1, parseInt(input.aiDailyLimit ?? base.aiDailyLimit, 10) || base.aiDailyLimit)),
    guideEnabled: typeof input.guideEnabled === 'boolean' ? input.guideEnabled : base.guideEnabled,
    defaultGuide: normalizeGuide(input.defaultGuide) || base.defaultGuide,
    animationsEnabled: typeof input.animationsEnabled === 'boolean' ? input.animationsEnabled : base.animationsEnabled,
    guideIntensity: intensities.has(input.guideIntensity) ? input.guideIntensity : base.guideIntensity,
    donationEnabled: typeof input.donationEnabled === 'boolean' ? input.donationEnabled : base.donationEnabled,
    donationCooldownHours: Math.min(720, Math.max(1, parseInt(input.donationCooldownHours ?? base.donationCooldownHours, 10) || base.donationCooldownHours)),
    buyMeACoffeeUrl: safeUrl
  };
}

async function readSiteSettings(db) {
  if (!db) return { ...DEFAULT_PUBLIC_SETTINGS };
  try {
    const row = await db.prepare('SELECT value_json FROM site_settings WHERE key = ?1').bind('platform_config').first();
    if (!row || !row.value_json) return { ...DEFAULT_PUBLIC_SETTINGS };
    return sanitizeOwnerSettings(JSON.parse(row.value_json), DEFAULT_PUBLIC_SETTINGS);
  } catch {
    return { ...DEFAULT_PUBLIC_SETTINGS };
  }
}

async function callConfiguredAiProvider({ prompt, currentToolId, env, settings }) {
  const sysPrompt = `You are the EverydayKit AI guide. Return strict JSON with keys: {"reply":"string","recommendedToolIds":["tool-id"],"actionType":"open_tool|guide_form|guide_document|guide_pdf|explain_calculation|none","actionToolId":"string|null","steps":["step1"]}. Only cite real EverydayKit utility tasks; stay concise. Current tool context: ${currentToolId || 'home'}.`;

  if (settings.aiProvider === 'gemini' && env.GEMINI_API_KEY) {
    const model = encodeURIComponent(settings.aiModel || 'gemini-2.0-flash');
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: `${sysPrompt}\n\nUser request: ${prompt}` }] }],
        generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 450 }
      })
    });
    if (!res.ok) throw new Error(`Gemini API HTTP ${res.status}`);
    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const tokens = Number(data?.usageMetadata?.totalTokenCount || 320);
    return { provider: 'gemini', model: settings.aiModel, response: JSON.parse(rawText), tokens };
  }

  if (settings.aiProvider === 'openai' && env.OPENAI_API_KEY) {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: settings.aiModel || 'gpt-4o-mini',
        response_format: { type: 'json_object' },
        max_tokens: 450,
        messages: [
          { role: 'system', content: sysPrompt },
          { role: 'user', content: prompt }
        ]
      })
    });
    if (!res.ok) throw new Error(`OpenAI API HTTP ${res.status}`);
    const data = await res.json();
    const rawText = data?.choices?.[0]?.message?.content || '{}';
    const tokens = Number(data?.usage?.total_tokens || 320);
    return { provider: 'openai', model: settings.aiModel, response: JSON.parse(rawText), tokens };
  }

  if (settings.aiProvider === 'workers-ai' && env.AI && typeof env.AI.run === 'function') {
    const model = settings.aiModel || '@cf/meta/llama-3.1-8b-instruct';
    const out = await env.AI.run(model, {
      messages: [
        { role: 'system', content: sysPrompt },
        { role: 'user', content: prompt }
      ]
    });
    const rawText = typeof out?.response === 'string' ? out.response : JSON.stringify(out || {});
    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = { reply: rawText.slice(0, 600), recommendedToolIds: [], actionType: 'none', steps: [] };
    }
    return { provider: 'workers-ai', model, response: parsed, tokens: 300 };
  }

  return null;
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

    // Public runtime configuration (non-secret flags only)
    if (url.pathname === '/api/settings/public' && request.method === 'GET') {
      const settings = await readSiteSettings(env.DB);
      const hasSecret = Boolean(env.GEMINI_API_KEY || env.OPENAI_API_KEY || env.AI);
      return jsonResponse({
        ...settings,
        aiEnabled: Boolean(settings.aiEnabled && hasSecret)
      });
    }

    // Public anonymous live visitor ping & count (ephemeral session token only; no IPs/cookies/PII)
    if (url.pathname === '/api/metrics/ping' && request.method === 'POST') {
      let body = {};
      try {
        body = await request.json();
      } catch {
        body = {};
      }
      const rawTok = String(body.sessionToken || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
      const token = rawTok.length >= 8 ? rawTok : `anon_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;
      const pagePath = String(body.pagePath || '/').slice(0, 120);
      const isNewSession = Boolean(body.isNewSession);

      if (!env.DB) {
        if (env.LIVE_METRICS) {
          try {
            const doId = env.LIVE_METRICS.idFromName('global-live-metrics');
            const stub = env.LIVE_METRICS.get(doId);
            const doRes = await stub.fetch('https://metrics/ping', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ sessionToken: token, pagePath, isNewSession })
            });
            if (doRes.ok) {
              const payload = await doRes.json();
              return jsonResponse(payload);
            }
          } catch {
            // Fall through cleanly
          }
        }
        return jsonResponse({ ok: true, mode: 'edge-no-db', activeUsers: null, totalSessions: null });
      }

      const nowEpoch = Math.floor(Date.now() / 1000);
      const cutoff = nowEpoch - 300;

      try {
        await env.DB.prepare(
          `INSERT INTO active_visitors (session_token, page_path, last_seen_epoch)
           VALUES (?1, ?2, ?3)
           ON CONFLICT(session_token) DO UPDATE SET page_path = ?2, last_seen_epoch = ?3`
        ).bind(token, pagePath, nowEpoch).run();

        await env.DB.prepare(
          `DELETE FROM active_visitors WHERE last_seen_epoch < ?1`
        ).bind(cutoff).run();

        if (isNewSession) {
          await env.DB.prepare(
            `INSERT INTO site_counters (key, value) VALUES ('total_sessions', 1)
             ON CONFLICT(key) DO UPDATE SET value = value + 1`
          ).run();
        }

        const activeRow = await env.DB.prepare(
          `SELECT COUNT(*) as cnt FROM active_visitors WHERE last_seen_epoch >= ?1`
        ).bind(cutoff).first();
        const totalRow = await env.DB.prepare(
          `SELECT value FROM site_counters WHERE key = 'total_sessions'`
        ).first();

        return jsonResponse({
          ok: true,
          mode: 'd1-live',
          activeUsers: Number(activeRow?.cnt || 1),
          totalSessions: Number(totalRow?.value || 1)
        });
      } catch {
        return jsonResponse({ ok: true, mode: 'edge-fallback', activeUsers: null, totalSessions: null });
      }
    }

    if (url.pathname === '/api/metrics/visitors' && request.method === 'GET') {
      if (!env.DB) {
        if (env.LIVE_METRICS) {
          try {
            const doId = env.LIVE_METRICS.idFromName('global-live-metrics');
            const stub = env.LIVE_METRICS.get(doId);
            const doRes = await stub.fetch('https://metrics/visitors');
            if (doRes.ok) {
              const payload = await doRes.json();
              return jsonResponse(payload);
            }
          } catch {
            // Fall through cleanly
          }
        }
        return jsonResponse({ ok: true, mode: 'edge-no-db', activeUsers: null, totalSessions: null });
      }
      const cutoff = Math.floor(Date.now() / 1000) - 300;
      try {
        const activeRow = await env.DB.prepare(
          `SELECT COUNT(*) as cnt FROM active_visitors WHERE last_seen_epoch >= ?1`
        ).bind(cutoff).first();
        const totalRow = await env.DB.prepare(
          `SELECT value FROM site_counters WHERE key = 'total_sessions'`
        ).first();
        return jsonResponse({
          ok: true,
          mode: 'd1-live',
          activeUsers: Number(activeRow?.cnt || 0),
          totalSessions: Number(totalRow?.value || 0)
        });
      } catch {
        return jsonResponse({ ok: true, mode: 'edge-fallback', activeUsers: null, totalSessions: null });
      }
    }

    // Public anonymous operational telemetry (aggregate counters only; zero user inputs)
    if (url.pathname === '/api/telemetry/event' && request.method === 'POST') {
      if (!env.DB) return jsonResponse({ ok: false, stored: false }, 202);
      let body;
      try {
        body = await request.json();
      } catch {
        return jsonResponse({ ok: false, error: 'Invalid JSON' }, 400);
      }
      const eventType = String(body.event || '').trim();
      if (!TELEMETRY_EVENT_ALLOWLIST.has(eventType)) {
        return jsonResponse({ ok: false, error: 'Unsupported telemetry event.' }, 400);
      }
      const toolId = body.toolId ? String(body.toolId).trim().slice(0, 80) : null;
      const detail = body.detail ? String(body.detail).trim().slice(0, 120) : null;
      await env.DB.prepare(
        'INSERT INTO operational_events (event_type, tool_id, detail) VALUES (?1, ?2, ?3)'
      ).bind(eventType, toolId, detail).run();
      return jsonResponse({ ok: true }, 201);
    }

    // Real Server-Side AI Assistant (secrets stay exclusively inside Cloudflare Worker env)
    if (url.pathname === '/api/assistant' && request.method === 'POST') {
      let body;
      try {
        body = await request.json();
      } catch {
        return jsonResponse({ ok: false, error: 'Invalid JSON request.' }, 400);
      }
      const prompt = String(body.prompt || '').trim().slice(0, 600);
      const currentToolId = body.currentToolId ? String(body.currentToolId).trim().slice(0, 80) : '';
      if (!prompt) return jsonResponse({ ok: false, error: 'Prompt is required.' }, 400);

      const settings = await readSiteSettings(env.DB);
      if (!settings.aiEnabled) {
        return jsonResponse({ ok: false, configured: false, reason: 'disabled_by_owner' }, 200);
      }

      const dayKey = new Date().toISOString().slice(0, 10);
      if (env.DB) {
        try {
          const used = await env.DB.prepare(
            'SELECT COALESCE(SUM(request_count), 0) as total FROM ai_usage_logs WHERE day_key = ?1'
          ).bind(dayKey).first();
          if ((used?.total || 0) >= settings.aiDailyLimit) {
            return jsonResponse({ ok: false, error: 'Daily AI assistant limit reached.' }, 429);
          }
        } catch {
          // Proceed cleanly if table not initialized yet
        }
      }

      try {
        const result = await callConfiguredAiProvider({ prompt, currentToolId, env, settings });
        if (!result) {
          return jsonResponse({ ok: false, configured: false, reason: 'provider_key_missing' }, 200);
        }

        const estCost = Number(((result.tokens / 1000000) * 0.15).toFixed(6));
        if (env.DB) {
          try {
            await env.DB.prepare(
              `INSERT INTO ai_usage_logs (day_key, provider, model, request_count, estimated_tokens, estimated_cost_usd)
               VALUES (?1, ?2, ?3, 1, ?4, ?5)
               ON CONFLICT(day_key, provider, model) DO UPDATE SET
                 request_count = request_count + 1,
                 estimated_tokens = estimated_tokens + ?4,
                 estimated_cost_usd = estimated_cost_usd + ?5`
            ).bind(dayKey, result.provider, result.model, result.tokens, estCost).run();
          } catch {
            // Non-fatal logging error
          }
        }

        return jsonResponse({
          ok: true,
          configured: true,
          provider: result.provider,
          model: result.model,
          response: result.response
        });
      } catch (err) {
        return jsonResponse({ ok: false, error: err.message || 'AI provider error' }, 502);
      }
    }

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

    // Protected Owner API routes (strict Cloudflare Access JWT required)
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

        let aiMetrics = [];
        let pwaInstalls = 0;
        let failedOperations = [];
        let activeUsers = 0;
        let totalSessions = 0;
        try {
          aiMetrics = (await env.DB.prepare(
            `SELECT day_key, provider, model, request_count, estimated_tokens, estimated_cost_usd FROM ai_usage_logs ORDER BY day_key DESC LIMIT 14`
          ).all()).results || [];
          const pwaRow = await env.DB.prepare(
            `SELECT COUNT(*) as total FROM operational_events WHERE event_type = 'pwa_installed'`
          ).first();
          pwaInstalls = pwaRow?.total || 0;
          failedOperations = (await env.DB.prepare(
            `SELECT tool_id, COUNT(*) as failures, MAX(created_at) as last_seen FROM operational_events WHERE event_type = 'tool_failed' GROUP BY tool_id ORDER BY failures DESC LIMIT 15`
          ).all()).results || [];
          const cutoff = Math.floor(Date.now() / 1000) - 300;
          const activeRow = await env.DB.prepare(
            `SELECT COUNT(*) as cnt FROM active_visitors WHERE last_seen_epoch >= ?1`
          ).bind(cutoff).first();
          const totalRow = await env.DB.prepare(
            `SELECT value FROM site_counters WHERE key = 'total_sessions'`
          ).first();
          activeUsers = Number(activeRow?.cnt || 0);
          totalSessions = Number(totalRow?.value || 0);
        } catch {
          // Schema tables optional on older D1 instances
        }

        const settings = await readSiteSettings(env.DB);
        return jsonResponse({
          ok: true,
          ownerEmail: auth.email,
          statusCounts: counts.results || [],
          bySector: bySector.results || [],
          bySubcategory: bySubcategory.results || [],
          mostUsed: mostUsed.results || [],
          recentTools: recentTools.results || [],
          aiMetrics,
          pwaInstalls,
          activeUsers,
          totalSessions,
          failedOperations,
          settings
        });
      }

      if (url.pathname === '/api/owner/settings' && request.method === 'GET') {
        const settings = await readSiteSettings(env.DB);
        return jsonResponse({ ok: true, settings });
      }

      if (url.pathname === '/api/owner/settings' && (request.method === 'PUT' || request.method === 'PATCH')) {
        let body;
        try {
          body = await request.json();
        } catch {
          return jsonResponse({ ok: false, error: 'Invalid JSON settings payload.' }, 400);
        }
        const current = await readSiteSettings(env.DB);
        const next = sanitizeOwnerSettings(body, current);
        await env.DB.prepare(
          `INSERT INTO site_settings (key, value_json, updated_at) VALUES (?1, ?2, datetime('now'))
           ON CONFLICT(key) DO UPDATE SET value_json = ?2, updated_at = datetime('now')`
        ).bind('platform_config', JSON.stringify(next)).run();
        return jsonResponse({ ok: true, settings: next });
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
