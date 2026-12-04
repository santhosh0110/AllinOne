/**
 * Pure logic for Subcategory 16: Security & Privacy (10 tools).
 * Uses Web Crypto APIs locally; never logs or transmits secrets.
 */

function reqNum(val, label, { min = -Infinity, max = Infinity } = {}) {
  const n = Number(val);
  if (val === '' || val === null || val === undefined || !Number.isFinite(n)) {
    throw new Error(`${label} must be a valid number.`);
  }
  if (n < min || n > max) throw new Error(`${label} must be between ${min} and ${max}.`);
  return n;
}

function getCrypto() {
  const c = globalThis.crypto;
  if (!c || !c.getRandomValues) throw new Error('Web Crypto API is unavailable.');
  return c;
}

export async function generateCryptoHash({ text, algorithm = 'SHA-256' }) {
  const raw = String(text ?? '');
  const algo = ['SHA-256', 'SHA-384', 'SHA-512'].includes(algorithm) ? algorithm : 'SHA-256';
  const c = getCrypto();
  if (!c.subtle) throw new Error('SubtleCrypto requires a secure context (HTTPS or localhost).');
  const bytes = new TextEncoder().encode(raw);
  const buf = await c.subtle.digest(algo, bytes);
  const hex = Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
  return { algorithm: algo, hex };
}

const WORD_LIST = [
  'amber', 'anchor', 'apricot', 'atlas', 'autumn', 'bamboo', 'beacon', 'breeze', 'canyon', 'cedar',
  'cipher', 'cloud', 'cobalt', 'comet', 'copper', 'coral', 'cosmos', 'crystal', 'cypress', 'dawn',
  'delta', 'dolphin', 'ember', 'emerald', 'falcon', 'fern', 'fjord', 'flint', 'forest', 'fossil',
  'frost', 'galaxy', 'garden', 'glacier', 'granite', 'harbor', 'horizon', 'indigo', 'island', 'ivory',
  'jasper', 'juniper', 'kestrel', 'lagoon', 'lantern', 'laurel', 'lemon', 'linen', 'lotus', 'lunar',
  'maple', 'marble', 'meadow', 'mercury', 'mineral', 'mirage', 'monarch', 'nectar', 'nebula', 'north',
  'oak', 'oasis', 'obsidian', 'olive', 'onyx', 'opal', 'orbit', 'orchid', 'osprey', 'pebble',
  'pepper', 'phoenix', 'pine', 'planet', 'plume', 'polar', 'prairie', 'quartz', 'quiver', 'raven',
  'redwood', 'reef', 'ridge', 'ripple', 'river', 'saffron', 'sage', 'sapphire', 'sequoia', 'shadow',
  'sierra', 'silver', 'solstice', 'sparrow', 'spire', 'spruce', 'summit', 'timber', 'topaz', 'valley'
];

export function generateDicewarePassphrase({ wordCount = 5, separator = '-', capitalize = false }) {
  const count = Math.round(reqNum(wordCount, 'Word count', { min: 3, max: 12 }));
  const c = getCrypto();
  const words = [];
  const limit = Math.floor(0x100000000 / WORD_LIST.length) * WORD_LIST.length;
  for (let i = 0; i < count; i++) {
    let pick;
    while (true) {
      const buf = new Uint32Array(1);
      c.getRandomValues(buf);
      if (buf[0] < limit) {
        pick = buf[0] % WORD_LIST.length;
        break;
      }
    }
    let w = WORD_LIST[pick];
    if (capitalize) w = w.charAt(0).toUpperCase() + w.slice(1);
    words.push(w);
  }
  const entropyBits = Math.round(count * Math.log2(WORD_LIST.length));
  return { passphrase: words.join(String(separator ?? '-')), entropyBits };
}

export function estimatePasswordCrackTime({ password }) {
  const pw = String(password || '');
  if (!pw) throw new Error('Enter a sample password to estimate entropy.');
  let pool = 0;
  if (/[a-z]/.test(pw)) pool += 26;
  if (/[A-Z]/.test(pw)) pool += 26;
  if (/[0-9]/.test(pw)) pool += 10;
  if (/[^A-Za-z0-9]/.test(pw)) pool += 32;
  const entropyBits = Math.round(pw.length * Math.log2(Math.max(1, pool)));
  // Assume 1e10 guesses/sec offline GPU cluster
  const seconds = Math.pow(2, entropyBits - 1) / 1e10;
  let duration = 'Instant (< 1 second)';
  if (seconds >= 3.15e7 * 1e6) duration = 'Millions+ years';
  else if (seconds >= 3.15e7) duration = `${Math.round(seconds / 3.15e7).toLocaleString()} years`;
  else if (seconds >= 86400) duration = `${Math.round(seconds / 86400)} days`;
  else if (seconds >= 3600) duration = `${Math.round(seconds / 3600)} hours`;
  else if (seconds >= 1) duration = `${Math.round(seconds)} seconds`;
  return { length: pw.length, poolSize: pool, entropyBits, offlineCrackEstimate: duration };
}

const TRACKING_PARAMS = new Set([
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'utm_id',
  'fbclid', 'gclid', 'dclid', 'msclkid', 'mc_cid', 'mc_eid', 'igshid', 'ref_src'
]);

export function stripUrlTrackingParams({ url }) {
  const raw = String(url || '').trim();
  if (!raw) throw new Error('Enter a URL to clean.');
  let parsed;
  try {
    parsed = new URL(raw);
  } catch {
    throw new Error('Enter a valid URL starting with https:// or http://.');
  }
  let removedCount = 0;
  for (const key of [...parsed.searchParams.keys()]) {
    if (TRACKING_PARAMS.has(key.toLowerCase()) || key.toLowerCase().startsWith('utm_')) {
      parsed.searchParams.delete(key);
      removedCount++;
    }
  }
  return { cleanUrl: parsed.toString(), removedCount };
}

export function inspectJwtLocally({ token }) {
  const parts = String(token || '').trim().split('.');
  if (parts.length < 2 || parts.length > 3) {
    throw new Error('Enter a valid JWT containing header.payload[.signature].');
  }
  const decodeB64Url = (seg) => {
    const pad = seg.replace(/-/g, '+').replace(/_/g, '/');
    const padded = pad + '='.repeat((4 - (pad.length % 4)) % 4);
    const bin = atob(padded);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return JSON.parse(new TextDecoder().decode(bytes));
  };
  let header, payload;
  try {
    header = decodeB64Url(parts[0]);
    payload = decodeB64Url(parts[1]);
  } catch {
    throw new Error('Unable to decode JWT Base64URL JSON segments.');
  }
  const expIso = typeof payload.exp === 'number' ? new Date(payload.exp * 1000).toISOString() : 'Not present';
  return { header, payload, expIso };
}

export async function generateSriHash({ content, algorithm = 'SHA-384' }) {
  const raw = String(content ?? '');
  if (!raw) throw new Error('Paste file content to generate an SRI hash.');
  const algo = ['SHA-256', 'SHA-384', 'SHA-512'].includes(algorithm) ? algorithm : 'SHA-384';
  const c = getCrypto();
  if (!c.subtle) throw new Error('SubtleCrypto requires HTTPS or localhost.');
  const buf = await c.subtle.digest(algo, new TextEncoder().encode(raw));
  const bytes = new Uint8Array(buf);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  const b64 = btoa(bin);
  const prefix = algo.toLowerCase().replace('-', '');
  return { integrity: `${prefix}-${b64}` };
}

export async function generateHmacSha256({ message, secretKey }) {
  const msg = String(message ?? '');
  const keyStr = String(secretKey ?? '');
  if (!keyStr) throw new Error('Enter a secret key for HMAC signing.');
  const c = getCrypto();
  if (!c.subtle) throw new Error('SubtleCrypto requires HTTPS or localhost.');
  const enc = new TextEncoder();
  const key = await c.subtle.importKey('raw', enc.encode(keyStr), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await c.subtle.sign('HMAC', key, enc.encode(msg));
  const hex = Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, '0')).join('');
  return { hmacHex: hex };
}

export function redactPiiText({ text }) {
  const raw = String(text ?? '');
  if (!raw.trim()) throw new Error('Paste text or logs to redact.');
  let redactions = 0;
  const countReplace = (str, rx, tag) => str.replace(rx, () => { redactions++; return tag; });
  let out = countReplace(raw, /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, '[REDACTED_EMAIL]');
  out = countReplace(out, /\b(?:\d{1,3}\.){3}\d{1,3}\b/g, '[REDACTED_IP]');
  out = countReplace(out, /\b(?:\+?\d[\d\s\-()]{7,16}\d)\b/g, '[REDACTED_PHONE_OR_ID]');
  return { redactedText: out, redactions };
}

export function buildCspHeader({ scriptSrc = "'self'", styleSrc = "'self'", imgSrc = "'self' data:", connectSrc = "'self'", frameAncestors = "'none'" }) {
  const clean = (v, fallback) => String(v || fallback).replace(/[;\r\n]/g, '').trim() || fallback;
  const header = [
    `default-src 'self'`,
    `script-src ${clean(scriptSrc, "'self'")}`,
    `style-src ${clean(styleSrc, "'self'")}`,
    `img-src ${clean(imgSrc, "'self' data:")}`,
    `connect-src ${clean(connectSrc, "'self'")}`,
    `object-src 'none'`,
    `base-uri 'self'`,
    `frame-ancestors ${clean(frameAncestors, "'none'")}`
  ].join('; ') + ';';
  return { header };
}

export function generateBackupCodes({ count = 8, groupLength = 4 }) {
  const n = Math.round(reqNum(count, 'Code count', { min: 1, max: 20 }));
  const gLen = Math.round(reqNum(groupLength, 'Group length', { min: 4, max: 6 }));
  const c = getCrypto();
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const codes = [];
  const randomChar = () => {
    const buf = new Uint32Array(1);
    c.getRandomValues(buf);
    return alphabet[buf[0] % alphabet.length];
  };
  for (let i = 0; i < n; i++) {
    let p1 = '', p2 = '';
    for (let j = 0; j < gLen; j++) {
      p1 += randomChar();
      p2 += randomChar();
    }
    codes.push(`${p1}-${p2}`);
  }
  return { codes };
}
