/**
 * Pure logic for Category 4: QR & Generators (Zero DOM dependencies).
 * Uses Web Crypto APIs (crypto.getRandomValues) for secure random generation.
 */

function defaultGetRandomBytes(len) {
  const cryptoObj = globalThis.crypto;
  if (!cryptoObj || typeof cryptoObj.getRandomValues !== 'function') {
    throw new Error('Web Crypto API is unavailable in this environment.');
  }
  const buf = new Uint8Array(len);
  cryptoObj.getRandomValues(buf);
  return buf;
}

function randomIntBelow(maxExclusive, getBytes = defaultGetRandomBytes) {
  if (maxExclusive <= 0 || maxExclusive > 0xffffffff) {
    throw new Error('Range bound out of supported limits.');
  }
  if (maxExclusive === 1) return 0;
  const limit = Math.floor(0x100000000 / maxExclusive) * maxExclusive;
  while (true) {
    const b = getBytes(4);
    const val = ((b[0] << 24) | (b[1] << 16) | (b[2] << 8) | b[3]) >>> 0;
    if (val < limit) return val % maxExclusive;
  }
}

function escapeWifiField(val) {
  return String(val || '').replace(/([\\;,:"])/g, '\\$1');
}

export function buildQrPayload(type, fields = {}) {
  switch (type) {
    case 'url': {
      const url = String(fields.url || '').trim();
      if (!url) throw new Error('Enter a website URL.');
      return url;
    }
    case 'text': {
      const text = String(fields.text || '');
      if (!text.trim()) throw new Error('Enter text to encode.');
      return text;
    }
    case 'email': {
      const email = String(fields.email || '').trim();
      if (!email || !email.includes('@')) throw new Error('Enter a valid email address.');
      const params = new URLSearchParams();
      if (fields.subject) params.set('subject', String(fields.subject));
      if (fields.body) params.set('body', String(fields.body));
      const qs = params.toString();
      return `mailto:${email}${qs ? `?${qs}` : ''}`;
    }
    case 'phone': {
      const phone = String(fields.phone || '').trim();
      if (!phone) throw new Error('Enter a phone number.');
      return `tel:${phone.replace(/\s+/g, '')}`;
    }
    case 'wifi': {
      const ssid = String(fields.ssid || '').trim();
      if (!ssid) throw new Error('Enter a Wi-Fi network name (SSID).');
      const auth = ['WPA', 'WEP', 'nopass'].includes(fields.encryption) ? fields.encryption : 'WPA';
      const pass = auth === 'nopass' ? '' : String(fields.password || '');
      const hidden = fields.hidden ? 'true' : 'false';
      return `WIFI:T:${auth};S:${escapeWifiField(ssid)};P:${escapeWifiField(pass)};H:${hidden};;`;
    }
    case 'upi': {
      const vpa = String(fields.vpa || '').trim();
      if (!vpa || !vpa.includes('@')) throw new Error('Enter a valid UPI ID (e.g. name@bank).');
      const params = new URLSearchParams({ pa: vpa, cu: 'INR' });
      if (fields.payeeName) params.set('pn', String(fields.payeeName).trim());
      if (Number(fields.amount) > 0) params.set('am', Number(fields.amount).toFixed(2));
      if (fields.note) params.set('tn', String(fields.note).trim());
      return `upi://pay?${params.toString()}`;
    }
    case 'vcard': {
      const fullName = String(fields.fullName || '').trim();
      if (!fullName) throw new Error('Enter contact full name.');
      const lines = ['BEGIN:VCARD', 'VERSION:3.0', `FN:${fullName}`];
      if (fields.org) lines.push(`ORG:${String(fields.org).trim()}`);
      if (fields.phone) lines.push(`TEL:${String(fields.phone).trim()}`);
      if (fields.email) lines.push(`EMAIL:${String(fields.email).trim()}`);
      if (fields.url) lines.push(`URL:${String(fields.url).trim()}`);
      lines.push('END:VCARD');
      return lines.join('\n');
    }
    case 'sms': {
      const phone = String(fields.phone || '').trim();
      if (!phone) throw new Error('Enter recipient phone number.');
      const msg = String(fields.message || '').trim();
      return `SMSTO:${phone.replace(/\s+/g, '')}:${msg}`;
    }
    default:
      throw new Error('Unsupported QR payload type.');
  }
}

const CHARSET = {
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lower: 'abcdefghijklmnopqrstuvwxyz',
  numbers: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{}|;:,.<>?'
};

export function evaluatePasswordStrength(password) {
  const len = password.length;
  let pool = 0;
  if (/[a-z]/.test(password)) pool += 26;
  if (/[A-Z]/.test(password)) pool += 26;
  if (/[0-9]/.test(password)) pool += 10;
  if (/[^A-Za-z0-9]/.test(password)) pool += 28;
  const entropyBits = pool > 0 ? Math.round(len * Math.log2(pool)) : 0;

  let label = 'Weak';
  if (entropyBits >= 80) label = 'Very Strong';
  else if (entropyBits >= 60) label = 'Strong';
  else if (entropyBits >= 40) label = 'Moderate';

  return { entropyBits, label };
}

export function generatePassword({
  length = 16,
  upper = true,
  lower = true,
  numbers = true,
  symbols = true
} = {}, getBytes = defaultGetRandomBytes) {
  const len = Math.floor(Number(length));
  if (!Number.isFinite(len) || len < 4 || len > 128) {
    throw new Error('Password length must be between 4 and 128 characters.');
  }

  const activeSets = [];
  if (upper) activeSets.push(CHARSET.upper);
  if (lower) activeSets.push(CHARSET.lower);
  if (numbers) activeSets.push(CHARSET.numbers);
  if (symbols) activeSets.push(CHARSET.symbols);

  if (activeSets.length === 0) {
    throw new Error('Select at least one character type.');
  }

  const combined = activeSets.join('');
  const chars = [];

  // Guarantee at least one character from each selected category
  for (const set of activeSets) {
    if (chars.length < len) {
      chars.push(set[randomIntBelow(set.length, getBytes)]);
    }
  }
  while (chars.length < len) {
    chars.push(combined[randomIntBelow(combined.length, getBytes)]);
  }

  // Fisher-Yates shuffle using crypto randomness
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomIntBelow(i + 1, getBytes);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  const password = chars.join('');
  return { password, strength: evaluatePasswordStrength(password) };
}

export function generateUuidV4(getBytes = defaultGetRandomBytes) {
  const bytes = getBytes(16);
  bytes[6] = (bytes[6] & 0x0f) | 0x40; // version 4
  bytes[8] = (bytes[8] & 0x3f) | 0x80; // variant 10
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function generateUuids(count = 1, { uppercase = false, braces = false } = {}, getBytes = defaultGetRandomBytes) {
  const n = Math.floor(Number(count));
  if (!Number.isFinite(n) || n < 1 || n > 100) {
    throw new Error('UUID count must be between 1 and 100.');
  }
  const results = [];
  for (let i = 0; i < n; i++) {
    let id = generateUuidV4(getBytes);
    if (uppercase) id = id.toUpperCase();
    if (braces) id = `{${id}}`;
    results.push(id);
  }
  return results;
}

export function generateRandomNumbers({
  min = 1,
  max = 100,
  count = 1,
  decimal = false,
  precision = 2
} = {}, getBytes = defaultGetRandomBytes) {
  const lo = Number(min);
  const hi = Number(max);
  const n = Math.floor(Number(count));
  const decPlaces = Math.floor(Number(precision));

  if (!Number.isFinite(lo) || !Number.isFinite(hi)) {
    throw new Error('Minimum and maximum must be valid numbers.');
  }
  if (lo > hi) {
    throw new Error('Minimum value cannot be greater than maximum value.');
  }
  if (!Number.isFinite(n) || n < 1 || n > 200) {
    throw new Error('Count must be between 1 and 200.');
  }

  const results = [];
  if (!decimal) {
    const intLo = Math.ceil(lo);
    const intHi = Math.floor(hi);
    if (intLo > intHi) {
      throw new Error('No integer exists in the specified range.');
    }
    const span = intHi - intLo + 1;
    if (span > 0xffffffff) {
      throw new Error('Integer range is too large.');
    }
    for (let i = 0; i < n; i++) {
      results.push(intLo + randomIntBelow(span, getBytes));
    }
  } else {
    const p = Math.min(8, Math.max(1, Number.isFinite(decPlaces) ? decPlaces : 2));
    for (let i = 0; i < n; i++) {
      const b = getBytes(4);
      const u32 = ((b[0] << 24) | (b[1] << 16) | (b[2] << 8) | b[3]) >>> 0;
      const frac = u32 / 0x100000000;
      const val = lo + frac * (hi - lo);
      results.push(Number(val.toFixed(p)));
    }
  }
  return results;
}
