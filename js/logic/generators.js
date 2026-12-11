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
    case 'geo': {
      const lat = Number(fields.latitude);
      const lng = Number(fields.longitude);
      if (!Number.isFinite(lat) || lat < -90 || lat > 90) throw new Error('Enter a valid latitude (-90 to 90).');
      if (!Number.isFinite(lng) || lng < -180 || lng > 180) throw new Error('Enter a valid longitude (-180 to 180).');
      const query = String(fields.label || '').trim();
      return query ? `geo:${lat},${lng}?q=${encodeURIComponent(query)}` : `geo:${lat},${lng}`;
    }
    case 'event': {
      const summary = String(fields.summary || '').trim();
      if (!summary) throw new Error('Enter an event title.');
      const formatDt = (v) => String(v || '').replace(/[-:]/g, '').replace('T', 'T') + (String(v || '').length === 16 ? '00' : '');
      const start = formatDt(fields.start || '2026-12-15T10:00');
      const end = formatDt(fields.end || '2026-12-15T11:00');
      const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'BEGIN:VEVENT', `SUMMARY:${summary}`, `DTSTART:${start}`, `DTEND:${end}`];
      if (fields.location) lines.push(`LOCATION:${String(fields.location).trim()}`);
      lines.push('END:VEVENT', 'END:VCALENDAR');
      return lines.join('\n');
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

const AMBIGUOUS_RE = /[0O1lI]/g;

const PASSPHRASE_WORDS = [
  'amber', 'anchor', 'apricot', 'atlas', 'aurora', 'bamboo', 'beacon', 'breeze', 'canyon', 'cedar',
  'citadel', 'cobalt', 'comet', 'compass', 'coral', 'cosmos', 'crystal', 'cypress', 'delta', 'dolphin',
  'eclipse', 'emerald', 'falcon', 'feather', 'fjord', 'forest', 'fossil', 'galaxy', 'glacier', 'granite',
  'harbor', 'hazel', 'horizon', 'indigo', 'island', 'jasper', 'juniper', 'kestrel', 'lagoon', 'lantern',
  'laurel', 'legend', 'lichen', 'linden', 'lotus', 'magnet', 'maple', 'marble', 'meadow', 'mercury',
  'monarch', 'mosaic', 'nebula', 'nectar', 'nimbus', 'oasis', 'obsidian', 'olive', 'onyx', 'orbit',
  'orchid', 'osprey', 'papaya', 'pebble', 'pelican', 'pepper', 'phoenix', 'pine', 'planet', 'prism',
  'quartz', 'quiver', 'raven', 'redwood', 'ripple', 'river', 'saffron', 'sapphire', 'sequoia', 'shadow',
  'sierra', 'silver', 'solstice', 'sparrow', 'spruce', 'starlight', 'summit', 'sunrise', 'temple', 'thistle',
  'thunder', 'timber', 'topaz', 'tundra', 'valley', 'velvet', 'verbena', 'vertex', 'voyage', 'walnut',
  'whisper', 'willow', 'winter', 'zephyr'
];

export function estimateCrackTime(entropyBits) {
  const bits = Number(entropyBits) || 0;
  if (bits <= 0) return 'Instant';
  // Assumes 10^10 offline guesses/second benchmark
  const guessesPerSec = 1e10;
  const seconds = Math.pow(2, bits - 1) / guessesPerSec;
  if (seconds < 1) return 'Under 1 second';
  if (seconds < 60) return `${Math.round(seconds)} seconds`;
  const mins = seconds / 60;
  if (mins < 60) return `${Math.round(mins)} minutes`;
  const hours = mins / 60;
  if (hours < 24) return `${Math.round(hours)} hours`;
  const days = hours / 24;
  if (days < 365) return `${Math.round(days)} days`;
  const years = days / 365.25;
  if (years < 1e3) return `${Math.round(years)} years`;
  if (years < 1e6) return `${Math.round(years / 1e3)}K years`;
  if (years < 1e9) return `${Math.round(years / 1e6)}M years`;
  return 'Centuries+';
}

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

  return { entropyBits, label, crackTime: estimateCrackTime(entropyBits) };
}

export function generatePassword({
  length = 16,
  upper = true,
  lower = true,
  numbers = true,
  symbols = true,
  excludeAmbiguous = false
} = {}, getBytes = defaultGetRandomBytes) {
  const len = Math.floor(Number(length));
  if (!Number.isFinite(len) || len < 4 || len > 128) {
    throw new Error('Password length must be between 4 and 128 characters.');
  }

  const filterSet = (s) => (excludeAmbiguous ? s.replace(AMBIGUOUS_RE, '') : s);
  const activeSets = [];
  if (upper) activeSets.push(filterSet(CHARSET.upper));
  if (lower) activeSets.push(filterSet(CHARSET.lower));
  if (numbers) activeSets.push(filterSet(CHARSET.numbers));
  if (symbols) activeSets.push(filterSet(CHARSET.symbols));

  const nonEmpty = activeSets.filter((s) => s.length > 0);
  if (nonEmpty.length === 0) {
    throw new Error('Select at least one character type.');
  }

  const combined = nonEmpty.join('');
  const chars = [];

  for (const set of nonEmpty) {
    if (chars.length < len) {
      chars.push(set[randomIntBelow(set.length, getBytes)]);
    }
  }
  while (chars.length < len) {
    chars.push(combined[randomIntBelow(combined.length, getBytes)]);
  }

  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomIntBelow(i + 1, getBytes);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  const password = chars.join('');
  return { password, strength: evaluatePasswordStrength(password) };
}

export function generatePassphrase({
  wordCount = 5,
  separator = '-',
  capitalize = true,
  includeNumber = true
} = {}, getBytes = defaultGetRandomBytes) {
  const count = Math.floor(Number(wordCount));
  if (!Number.isFinite(count) || count < 3 || count > 10) {
    throw new Error('Passphrase word count must be between 3 and 10 words.');
  }
  const sep = typeof separator === 'string' && separator.length <= 3 ? separator : '-';
  const chosen = [];
  for (let i = 0; i < count; i++) {
    let w = PASSPHRASE_WORDS[randomIntBelow(PASSPHRASE_WORDS.length, getBytes)];
    if (capitalize) w = w.charAt(0).toUpperCase() + w.slice(1);
    chosen.push(w);
  }
  if (includeNumber) {
    const num = randomIntBelow(90, getBytes) + 10;
    const idx = randomIntBelow(chosen.length, getBytes);
    chosen[idx] = `${chosen[idx]}${num}`;
  }
  const password = chosen.join(sep);
  const entropyBits = Math.round(count * Math.log2(PASSPHRASE_WORDS.length) + (includeNumber ? Math.log2(90) : 0));
  const label = entropyBits >= 75 ? 'Very Strong' : entropyBits >= 50 ? 'Strong' : 'Moderate';
  return {
    password,
    strength: { entropyBits, label, crackTime: estimateCrackTime(entropyBits) }
  };
}

export function generateUuidV4(getBytes = defaultGetRandomBytes) {
  const bytes = getBytes(16);
  bytes[6] = (bytes[6] & 0x0f) | 0x40; // version 4
  bytes[8] = (bytes[8] & 0x3f) | 0x80; // variant 10
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function generateUuids(count = 1, { uppercase = false, braces = false, format = 'standard' } = {}, getBytes = defaultGetRandomBytes) {
  const n = Math.floor(Number(count));
  if (!Number.isFinite(n) || n < 1 || n > 100) {
    throw new Error('UUID count must be between 1 and 100.');
  }
  const results = [];
  for (let i = 0; i < n; i++) {
    let id = generateUuidV4(getBytes);
    if (format === 'compact') id = id.replace(/-/g, '');
    if (uppercase) id = id.toUpperCase();
    if (format === 'urn') id = `urn:uuid:${id}`;
    else if (braces) id = `{${id}}`;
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
