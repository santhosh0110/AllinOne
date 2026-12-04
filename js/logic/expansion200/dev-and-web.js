/**
 * Pure Logic: Developer & Data (15), File Mgmt Helpers (4), Web & Internet (14) = 33 tools.
 */
import { yamlToJson, jsonToYaml, xmlToJson, jsonToXml } from '../../../shared/file-engine/conversion-engine.js';

export function formatSqlQuery({ sql, minify = false }) {
  const raw = String(sql || '').trim();
  if (!raw) throw new Error('Enter a SQL query.');
  if (minify) return { outputText: raw.replace(/\s+/g, ' '), downloadFilename: 'query.min.sql' };
  const keywords = ['SELECT', 'FROM', 'WHERE', 'INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'JOIN', 'GROUP BY', 'ORDER BY', 'HAVING', 'LIMIT', 'VALUES', 'SET'];
  let out = raw.replace(/\s+/g, ' ');
  for (const kw of keywords) {
    out = out.replace(new RegExp(`\\b${kw}\\b`, 'gi'), `\n${kw}`);
  }
  return { outputText: out.trim(), downloadFilename: 'query.sql' };
}

export function formatValidateXml({ xmlText, mode = 'format' }) {
  const parsed = xmlToJson(xmlText);
  if (mode === 'minify') {
    return { outputText: String(xmlText).replace(/>\s+</g, '><').trim(), downloadFilename: 'minified.xml' };
  }
  const indented = jsonToXml(parsed, 'root');
  return { outputText: indented, downloadFilename: 'formatted.xml' };
}

export function validateFormatYaml({ yamlText, toJson = false }) {
  const jsonStr = yamlToJson(yamlText);
  const out = toJson ? jsonStr : jsonToYaml(jsonStr);
  return { outputText: out, downloadFilename: toJson ? 'data.json' : 'formatted.yaml' };
}

export function diffJsonObjects({ leftJson, rightJson }) {
  const a = JSON.parse(String(leftJson || '{}'));
  const b = JSON.parse(String(rightJson || '{}'));
  const diffs = [];
  const walk = (x, y, p) => {
    if (x === y) return;
    if (x && y && typeof x === 'object' && typeof y === 'object' && !Array.isArray(x) && !Array.isArray(y)) {
      const keys = new Set([...Object.keys(x), ...Object.keys(y)]);
      for (const k of keys) walk(x[k], y[k], p ? `${p}.${k}` : k);
    } else if (JSON.stringify(x) !== JSON.stringify(y)) {
      diffs.push({ path: p || '(root)', before: x === undefined ? null : x, after: y === undefined ? null : y });
    }
  };
  walk(a, b, '');
  return { outputText: JSON.stringify(diffs, null, 2), metrics: [{ label: 'Differences', value: diffs.length }], downloadFilename: 'json-diff.json' };
}

export function flattenJsonPaths({ jsonText }) {
  const obj = JSON.parse(String(jsonText || '{}'));
  const flat = {};
  const walk = (cur, prefix) => {
    if (cur && typeof cur === 'object') {
      for (const [k, v] of Object.entries(cur)) {
        walk(v, prefix ? `${prefix}.${k}` : k);
      }
    } else {
      flat[prefix || 'value'] = cur;
    }
  };
  walk(obj, '');
  return { outputText: JSON.stringify(flat, null, 2), metrics: [{ label: 'Leaf Paths', value: Object.keys(flat).length }], downloadFilename: 'flattened.json' };
}

export function parseQueryStringUrl({ urlOrQuery }) {
  const raw = String(urlOrQuery || '').trim();
  if (!raw) throw new Error('Enter a URL or query string.');
  const q = raw.includes('?') ? raw.split('?').slice(1).join('?') : raw;
  const params = new URLSearchParams(q);
  const out = {};
  for (const [k, v] of params.entries()) {
    out[k] = k in out ? [].concat(out[k], v) : v;
  }
  return { outputText: JSON.stringify(out, null, 2), metrics: [{ label: 'Params', value: Object.keys(out).length }] };
}

export function convertDotenvToJson({ envText, redactSecrets = true }) {
  const res = {};
  for (const line of String(envText || '').split(/\r?\n/)) {
    const clean = line.trim();
    if (!clean || clean.startsWith('#')) continue;
    const eq = clean.indexOf('=');
    if (eq <= 0) continue;
    const key = clean.slice(0, eq).trim();
    const val = clean.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
    res[key] = redactSecrets && /secret|key|token|pass|pwd/i.test(key) ? '***REDACTED***' : val;
  }
  return { outputText: JSON.stringify(res, null, 2), metrics: [{ label: 'Variables', value: Object.keys(res).length }], downloadFilename: 'env.json' };
}

export function buildHttpCorsHeaders({ allowOrigin = 'https://everydaykit.example', methods = 'GET, POST, OPTIONS', maxAge = 86400 }) {
  const headers = {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': methods,
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': String(maxAge)
  };
  return { outputText: JSON.stringify(headers, null, 2) };
}

export function buildRedirectRules({ rulesText, target = 'netlify' }) {
  const lines = String(rulesText || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const out = lines.map((l) => {
    const [from, to, code = '301'] = l.split(/\s+/);
    if (target === 'htaccess') return `Redirect ${code} ${from || '/old'} ${to || '/new'}`;
    return `${from || '/old'} ${to || '/new'} ${code}`;
  }).join('\n');
  return { outputText: out, downloadFilename: target === 'htaccess' ? '.htaccess' : '_redirects' };
}

export function generateRobotsTxt({ disallowPaths = '/owner/\n/api/', sitemapUrl = 'https://everydaykit.example/sitemap.xml' }) {
  const disallows = String(disallowPaths || '').split('\n').map((s) => s.trim()).filter(Boolean);
  const txt = [
    'User-agent: *',
    ...(disallows.length ? disallows.map((d) => `Disallow: ${d}`) : ['Allow: /']),
    sitemapUrl ? `\nSitemap: ${sitemapUrl.trim()}` : ''
  ].filter(Boolean).join('\n');
  return { outputText: txt, downloadFilename: 'robots.txt' };
}

export function generateXmlSitemap({ urlsText, changefreq = 'weekly', priority = '0.8' }) {
  const urls = String(urlsText || '').split(/\r?\n/).map((u) => u.trim()).filter(Boolean);
  if (!urls.length) throw new Error('Enter at least one URL.');
  const items = urls.map((u) => `  <url><loc>${u}</loc><changefreq>${changefreq}</changefreq><priority>${priority}</priority></url>`).join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</urlset>`;
  return { outputText: xml, metrics: [{ label: 'URLs', value: urls.length }], downloadFilename: 'sitemap.xml' };
}

export function jsonToTypeScriptInterface({ rootName = 'ApiResponse', jsonText }) {
  const obj = JSON.parse(String(jsonText || '{}'));
  const sample = Array.isArray(obj) ? (obj[0] || {}) : obj;
  const fields = Object.entries(sample).map(([k, v]) => {
    const t = Array.isArray(v) ? 'unknown[]' : (v === null ? 'null' : typeof v);
    return `  ${k}: ${t};`;
  });
  const ts = `export interface ${rootName || 'ApiResponse'} {\n${fields.join('\n')}\n}`;
  return { outputText: ts, downloadFilename: `${(rootName || 'types').toLowerCase()}.ts` };
}

export function generateNanoIds({ count = 5, length = 16 }) {
  const alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz_-';
  const n = Math.max(1, Math.min(50, Math.floor(Number(count) || 5)));
  const len = Math.max(6, Math.min(64, Math.floor(Number(length) || 16)));
  const ids = [];
  for (let i = 0; i < n; i++) {
    const bytes = new Uint8Array(len);
    crypto.getRandomValues(bytes);
    ids.push([...bytes].map((b) => alphabet[b % alphabet.length]).join(''));
  }
  return { outputText: ids.join('\n'), metrics: [{ label: 'Generated IDs', value: n }], downloadFilename: 'ids.txt' };
}

export function compareSemverVersions({ versionA = '1.2.0', versionB = '1.10.0' }) {
  const parse = (v) => String(v || '').trim().replace(/^v/i, '').split('-')[0].split('.').map((n) => Number(n) || 0);
  const a = parse(versionA);
  const b = parse(versionB);
  let cmp = 0;
  for (let i = 0; i < 3; i++) {
    if ((a[i] || 0) > (b[i] || 0)) { cmp = 1; break; }
    if ((a[i] || 0) < (b[i] || 0)) { cmp = -1; break; }
  }
  const relation = cmp === 0 ? `${versionA} === ${versionB}` : (cmp > 0 ? `${versionA} > ${versionB}` : `${versionA} < ${versionB}`);
  return { outputText: `${relation}\nNext Patch (A): ${a[0] || 0}.${a[1] || 0}.${(a[2] || 0) + 1}`, metrics: [{ label: 'Comparison', value: cmp === 0 ? 'Equal' : (cmp > 0 ? 'A Newer' : 'B Newer') }] };
}

export function convertNumberRadix({ valueText = '255', fromBase = 10 }) {
  const b = Number(fromBase) || 10;
  const num = parseInt(String(valueText || '').trim(), b);
  if (!Number.isFinite(num)) throw new Error(`Invalid base-${b} integer.`);
  const out = { decimal: num.toString(10), binary: num.toString(2), octal: num.toString(8), hex: num.toString(16).toUpperCase() };
  return { outputText: JSON.stringify(out, null, 2), metrics: [{ label: 'Decimal', value: out.decimal }, { label: 'Hex', value: `0x${out.hex}` }] };
}

// File Mgmt text helpers (4)
export function generateFolderTreeDiagram({ pathsText }) {
  const lines = String(pathsText || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean).sort();
  const root = {};
  for (const p of lines) {
    let cur = root;
    for (const seg of p.split('/').filter(Boolean)) {
      if (!cur[seg]) cur[seg] = {};
      cur = cur[seg];
    }
  }
  const render = (node, prefix = '') => {
    const keys = Object.keys(node);
    return keys.flatMap((k, idx) => {
      const last = idx === keys.length - 1;
      const line = `${prefix}${last ? '└── ' : '├── '}${k}`;
      return [line, ...render(node[k], prefix + (last ? '    ' : '│   '))];
    });
  };
  return { outputText: render(root).join('\n'), downloadFilename: 'tree.txt' };
}

export function sanitizeFilenamesList({ filenamesText }) {
  const out = String(filenamesText || '').split(/\r?\n/).map((s) => s.trim()).filter(Boolean)
    .map((f) => f.toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, ''));
  return { outputText: out.join('\n'), metrics: [{ label: 'Sanitized', value: out.length }] };
}

export function lookupMimeType({ query = 'pdf' }) {
  const TABLE = { pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', svg: 'image/svg+xml', csv: 'text/csv', json: 'application/json', zip: 'application/zip', mp3: 'audio/mpeg', wav: 'audio/wav', mp4: 'video/mp4', webm: 'video/webm', html: 'text/html' };
  const q = String(query || '').toLowerCase().replace(/^\./, '');
  const matches = Object.entries(TABLE).filter(([k, v]) => !q || k.includes(q) || v.includes(q));
  return { outputText: JSON.stringify(Object.fromEntries(matches), null, 2) };
}

export function estimateStorageOverhead({ sizeMb = 10 }) {
  const mb = Math.max(0, Number(sizeMb) || 0);
  const bytesDecimal = mb * 1e6;
  const gib = bytesDecimal / (1024 ** 3);
  const base64Mb = mb * 1.3333;
  return {
    outputText: `Decimal MB: ${mb} MB\nBinary MiB: ${(bytesDecimal / (1024 ** 2)).toFixed(2)} MiB\nBinary GiB: ${gib.toFixed(4)} GiB\nBase64 Overhead (~33%): ${base64Mb.toFixed(2)} MB`,
    metrics: [{ label: 'Binary MiB', value: (bytesDecimal / (1024 ** 2)).toFixed(2) }, { label: 'Base64 Size', value: `${base64Mb.toFixed(2)} MB` }]
  };
}

// Web & Internet (14)
export function generateMetaOpenGraph({ title, description, url, imageUrl }) {
  const t = title || 'EverydayKit';
  const d = description || 'Free browser-based utilities';
  const tags = [
    `<title>${t}</title>`,
    `<meta name="description" content="${d}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:title" content="${t}">`,
    `<meta property="og:description" content="${d}">`,
    url ? `<meta property="og:url" content="${url}">` : '',
    imageUrl ? `<meta property="og:image" content="${imageUrl}">` : ''
  ].filter(Boolean).join('\n');
  return { outputText: tags, downloadFilename: 'meta-tags.html' };
}

export function buildJsonLdSchema({ type = 'WebApplication', name, url, description }) {
  const payload = { '@context': 'https://schema.org', '@type': type, name: name || 'EverydayKit', url: url || 'https://everydaykit.example/', description: description || '' };
  const out = `<script type="application/ld+json">\n${JSON.stringify(payload, null, 2)}\n</script>`;
  return { outputText: out, downloadFilename: 'schema-jsonld.html' };
}

export function buildUtmUrl({ baseUrl = 'https://everydaykit.example/', source = 'newsletter', medium = 'email', campaign = 'launch' }) {
  const u = new URL(baseUrl.trim());
  if (source) u.searchParams.set('utm_source', source.trim());
  if (medium) u.searchParams.set('utm_medium', medium.trim());
  if (campaign) u.searchParams.set('utm_campaign', campaign.trim());
  return { outputText: u.toString() };
}

export function parseUserAgentString({ uaString }) {
  const ua = String(uaString || '');
  const browser = /Edg\//.test(ua) ? 'Edge' : (/Chrome\//.test(ua) ? 'Chrome' : (/Firefox\//.test(ua) ? 'Firefox' : (/Safari\//.test(ua) ? 'Safari' : 'Unknown')));
  const os = /Windows/.test(ua) ? 'Windows' : (/Mac OS/.test(ua) ? 'macOS' : (/Android/.test(ua) ? 'Android' : (/iPhone|iPad/.test(ua) ? 'iOS' : (/Linux/.test(ua) ? 'Linux' : 'Unknown'))));
  const isMobile = /Mobile|Android|iPhone/i.test(ua);
  return { outputText: JSON.stringify({ browser, os, formFactor: isMobile ? 'Mobile' : 'Desktop' }, null, 2), metrics: [{ label: 'Browser', value: browser }, { label: 'OS', value: os }] };
}

export function buildCookieHeader({ name = 'pref', value = '1', maxAge = 86400, sameSite = 'Lax', httpOnly = true, secure = true }) {
  const parts = [`${name}=${value}`, `Path=/`, `Max-Age=${Number(maxAge) || 0}`, `SameSite=${sameSite}`];
  if (secure) parts.push('Secure');
  if (httpOnly) parts.push('HttpOnly');
  return { outputText: `Set-Cookie: ${parts.join('; ')}` };
}

export function buildCacheControlHeader({ visibility = 'public', maxAge = 3600, sMaxAge = 86400, immutable = false }) {
  const parts = [visibility, `max-age=${Number(maxAge) || 0}`];
  if (Number(sMaxAge) > 0) parts.push(`s-maxage=${Number(sMaxAge)}`);
  if (immutable) parts.push('immutable');
  return { outputText: `Cache-Control: ${parts.join(', ')}` };
}

export async function signWebhookPayload({ payloadJson, secret = 'whsec_test' }) {
  const parsed = JSON.parse(String(payloadJson || '{}'));
  const compact = JSON.stringify(parsed);
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(compact));
  const hex = [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
  return { outputText: `X-Signature-256: sha256=${hex}\n\n${JSON.stringify(parsed, null, 2)}`, metrics: [{ label: 'Body Bytes', value: compact.length }] };
}

export function buildAccessibleHtmlTable({ csvText }) {
  const rows = String(csvText || 'Name,Role\nAlex,Admin').trim().split(/\r?\n/).map((l) => l.split(','));
  const head = rows[0].map((c) => `      <th scope="col">${c.trim()}</th>`).join('\n');
  const body = rows.slice(1).map((r) => `    <tr>\n${r.map((c) => `      <td>${c.trim()}</td>`).join('\n')}\n    </tr>`).join('\n');
  const html = `<table>\n  <thead>\n    <tr>\n${head}\n    </tr>\n  </thead>\n  <tbody>\n${body}\n  </tbody>\n</table>`;
  return { outputText: html, downloadFilename: 'table.html' };
}

export function buildActionDeepLink({ kind = 'wa', target = '+919845011223', message = 'Hello!' }) {
  const cleanPhone = String(target || '').replace(/[^+\d]/g, '');
  let url = '';
  if (kind === 'tel') url = `tel:${cleanPhone}`;
  else if (kind === 'sms') url = `sms:${cleanPhone}?body=${encodeURIComponent(message || '')}`;
  else url = `https://wa.me/${cleanPhone.replace(/^\+/, '')}?text=${encodeURIComponent(message || '')}`;
  return { outputText: url };
}

export function encodeSvgToCssDataUri({ svgMarkup }) {
  const encoded = encodeURIComponent(String(svgMarkup || '').trim()).replace(/'/g, '%27').replace(/"/g, '%22');
  return { outputText: `background-image: url("data:image/svg+xml,${encoded}");` };
}

export function buildHreflangTags({ entriesText, canonicalUrl }) {
  const rows = String(entriesText || 'en https://example.com/\nhi https://example.com/hi/').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const tags = [
    canonicalUrl ? `<link rel="canonical" href="${canonicalUrl.trim()}">` : '',
    ...rows.map((r) => {
      const [lang, url] = r.split(/\s+/);
      return `<link rel="alternate" hreflang="${lang || 'en'}" href="${url || 'https://example.com/'}">`;
    })
  ].filter(Boolean).join('\n');
  return { outputText: tags, downloadFilename: 'hreflang.html' };
}

export function buildPwaManifest({ name = 'EverydayKit', shortName = 'EverydayKit', themeColor = '#8B72F8', bgColor = '#111318' }) {
  const manifest = { name, short_name: shortName, start_url: './index.html', display: 'standalone', background_color: bgColor, theme_color: themeColor, icons: [{ src: 'assets/favicon.svg', sizes: 'any', type: 'image/svg+xml' }] };
  return { outputText: JSON.stringify(manifest, null, 2), downloadFilename: 'manifest.webmanifest' };
}

export function auditHtmlHeadingsAlt({ htmlText }) {
  const headings = [...String(htmlText || '').matchAll(/<(h[1-6])\b[^>]*>([\s\S]*?)<\/\1>/gi)].map((m) => `${m[1].toUpperCase()}: ${m[2].replace(/<[^>]+>/g, '').trim()}`);
  const imgsMissingAlt = ([...String(htmlText || '').matchAll(/<img\b[^>]*>/gi)].filter((m) => !/\balt\s*=/i.test(m[0]))).length;
  return { outputText: JSON.stringify({ headings, imagesMissingAlt: imgsMissingAlt }, null, 2), metrics: [{ label: 'Headings', value: headings.length }, { label: 'Imgs Missing Alt', value: imgsMissingAlt }] };
}

export function extractUrlComponentsBulk({ urlsText }) {
  const rows = ['url,protocol,hostname,pathname'];
  for (const line of String(urlsText || '').split(/\r?\n/).map((s) => s.trim()).filter(Boolean)) {
    const u = new URL(line);
    rows.push(`${line},${u.protocol.replace(':', '')},${u.hostname},${u.pathname}`);
  }
  return { outputText: rows.join('\n'), metrics: [{ label: 'URLs Parsed', value: rows.length - 1 }], downloadFilename: 'parsed-urls.csv' };
}
