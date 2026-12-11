/**
 * Pure logic for Category 5: Developer Tools (Zero DOM dependencies).
 */

function sortJsonDeep(val) {
  if (Array.isArray(val)) return val.map(sortJsonDeep);
  if (val && typeof val === 'object') {
    const sorted = {};
    for (const key of Object.keys(val).sort()) {
      sorted[key] = sortJsonDeep(val[key]);
    }
    return sorted;
  }
  return val;
}

export function jsonStats(input) {
  const raw = String(input || '').trim();
  if (!raw) return null;
  const parsed = JSON.parse(raw);
  let keys = 0;
  let maxDepth = 0;
  function walk(node, depth) {
    if (depth > maxDepth) maxDepth = depth;
    if (Array.isArray(node)) {
      for (const item of node) walk(item, depth + 1);
    } else if (node && typeof node === 'object') {
      const k = Object.keys(node);
      keys += k.length;
      for (const key of k) walk(node[key], depth + 1);
    }
  }
  walk(parsed, 1);
  return {
    keys,
    maxDepth,
    bytes: new TextEncoder().encode(raw).length
  };
}

export function processJson(input, mode = 'format', indent = 2) {
  const raw = String(input || '').trim();
  if (!raw) throw new Error('Enter JSON input to process.');
  if (mode === 'unescape') {
    let unescaped = raw;
    if (raw.startsWith('"') && raw.endsWith('"')) {
      unescaped = JSON.parse(raw);
    } else {
      unescaped = JSON.parse(`"${raw}"`);
    }
    if (typeof unescaped === 'string') {
      try {
        return JSON.stringify(JSON.parse(unescaped), null, indent);
      } catch {
        return unescaped;
      }
    }
    return JSON.stringify(unescaped, null, indent);
  }
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    throw new Error(`Invalid JSON: ${err.message}`);
  }
  if (mode === 'minify') return JSON.stringify(parsed);
  if (mode === 'sortKeys') return JSON.stringify(sortJsonDeep(parsed), null, indent);
  if (mode === 'escape') return JSON.stringify(JSON.stringify(parsed));
  if (mode === 'validate') return { valid: true, formatted: JSON.stringify(parsed, null, indent) };
  return JSON.stringify(parsed, null, indent);
}

export function encodeBase64Utf8(text) {
  const str = String(text ?? '');
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function decodeBase64Utf8(base64Str) {
  const cleaned = String(base64Str || '').trim().replace(/\s+/g, '');
  if (!cleaned) throw new Error('Enter a Base64 string to decode.');
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(cleaned) || cleaned.length % 4 !== 0) {
    throw new Error('Invalid Base64 format.');
  }
  let binary;
  try {
    binary = atob(cleaned);
  } catch {
    throw new Error('Invalid Base64 characters.');
  }
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    throw new Error('Decoded bytes do not form valid UTF-8 text.');
  }
}

export function encodeUrlSafe(text) {
  return encodeURIComponent(String(text ?? ''));
}

export function decodeUrlSafe(text) {
  const raw = String(text ?? '');
  try {
    return decodeURIComponent(raw);
  } catch {
    throw new Error('Invalid percent-encoded URL component.');
  }
}

export function unixToDate(value, unit = 'seconds') {
  const num = Number(value);
  if (!Number.isFinite(num)) throw new Error('Enter a valid numeric Unix timestamp.');
  const ms = unit === 'ms' ? num : num * 1000;
  const date = new Date(ms);
  if (Number.isNaN(date.getTime())) throw new Error('Timestamp is out of valid date range.');
  return {
    seconds: Math.floor(ms / 1000),
    milliseconds: Math.round(ms),
    isoUtc: date.toISOString(),
    utcString: date.toUTCString(),
    localString: date.toString()
  };
}

export function dateToUnix(dateInput) {
  const raw = String(dateInput || '').trim();
  if (!raw) throw new Error('Enter or pick a date/time value.');
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) throw new Error('Invalid date/time format.');
  const ms = date.getTime();
  return {
    seconds: Math.floor(ms / 1000),
    milliseconds: ms,
    isoUtc: date.toISOString(),
    utcString: date.toUTCString(),
    localString: date.toString()
  };
}

const MAX_REGEX_INPUT = 50000;
const MAX_REGEX_MATCHES = 500;

/**
 * Heuristic check for nested quantifiers that commonly cause catastrophic backtracking (ReDoS).
 */
export function hasSuspiciousBacktracking(pattern) {
  return /\((?:[^()\\]|\\.)*[+*](?:[^()\\]|\\.)*\)[+*{]/.test(pattern);
}

export function runRegexTest({ pattern, flags = 'g', text = '' }) {
  if (!pattern) throw new Error('Enter a regular expression pattern.');
  if (pattern.length > 500) throw new Error('Pattern length cannot exceed 500 characters.');

  const inputText = String(text || '');
  if (inputText.length > MAX_REGEX_INPUT) {
    throw new Error(`Test text exceeds ${MAX_REGEX_INPUT.toLocaleString()} characters safety limit.`);
  }

  const warning = hasSuspiciousBacktracking(pattern)
    ? 'Warning: Pattern contains nested quantifiers which can cause slow backtracking on long inputs.'
    : null;

  const allowedFlags = Array.from(new Set(String(flags || '').replace(/[^gimsuy]/g, ''))).join('');
  let regex;
  try {
    regex = new RegExp(pattern, allowedFlags);
  } catch (err) {
    throw new Error(`Invalid regex: ${err.message}`);
  }

  const matches = [];
  if (regex.global || regex.sticky) {
    let m;
    while ((m = regex.exec(inputText)) !== null) {
      matches.push({ index: m.index, value: m[0], groups: m.slice(1) });
      if (m[0].length === 0) regex.lastIndex += 1;
      if (matches.length >= MAX_REGEX_MATCHES) break;
    }
  } else {
    const m = regex.exec(inputText);
    if (m) {
      matches.push({ index: m.index, value: m[0], groups: m.slice(1) });
    }
  }

  return {
    matches,
    truncated: matches.length >= MAX_REGEX_MATCHES,
    warning,
    flagsUsed: allowedFlags
  };
}
