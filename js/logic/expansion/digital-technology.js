/**
 * Pure logic for Subcategory 15: Digital & Technology (10 tools).
 */

function reqNum(val, label, { min = -Infinity, max = Infinity } = {}) {
  const n = Number(val);
  if (val === '' || val === null || val === undefined || !Number.isFinite(n)) {
    throw new Error(`${label} must be a valid number.`);
  }
  if (n < min || n > max) throw new Error(`${label} must be between ${min} and ${max}.`);
  return n;
}

export function calcDownloadTime({ fileSizeValue = 2, fileSizeUnit = 'GB', speedMbps = 100 }) {
  const size = reqNum(fileSizeValue, 'File size', { min: 0.001, max: 1e6 });
  const mbps = reqNum(speedMbps, 'Connection speed (Mbps)', { min: 0.1, max: 100000 });
  const multBits = { MB: 8e6, GB: 8e9, MiB: 8 * 1024 ** 2, GiB: 8 * 1024 ** 3 }[fileSizeUnit] || 8e9;
  const totalBits = size * multBits;
  const seconds = Math.max(0.1, totalBits / (mbps * 1e6));
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.round(seconds % 60);
  return { seconds: Number(seconds.toFixed(1)), formatted: `${h}h ${m}m ${s}s` };
}

export function convertDataStorage({ value = 1, unit = 'GB' }) {
  const v = reqNum(value, 'Storage value', { min: 0, max: 1e12 });
  const bytesMap = {
    B: 1, KB: 1e3, MB: 1e6, GB: 1e9, TB: 1e12,
    KiB: 1024, MiB: 1024 ** 2, GiB: 1024 ** 3
  };
  const bytes = v * (bytesMap[unit] || 1e9);
  return {
    bytes: Math.round(bytes),
    mb: Number((bytes / 1e6).toPrecision(7)),
    gb: Number((bytes / 1e9).toPrecision(7)),
    gib: Number((bytes / 1024 ** 3).toPrecision(7)),
    tb: Number((bytes / 1e12).toPrecision(7))
  };
}

export function solveAspectRatio({ width = 1920, height = 1080, targetWidth = 1280 }) {
  const w = Math.round(reqNum(width, 'Original width', { min: 1, max: 50000 }));
  const h = Math.round(reqNum(height, 'Original height', { min: 1, max: 50000 }));
  const tw = Math.round(reqNum(targetWidth, 'Target width', { min: 1, max: 50000 }));
  const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
  const g = gcd(w, h);
  return {
    aspectRatio: `${w / g}:${h / g}`,
    scaledHeight: Math.round((tw * h) / w)
  };
}

export function calcDisplayPpi({ widthPx = 2560, heightPx = 1440, diagonalInches = 27 }) {
  const w = reqNum(widthPx, 'Horizontal pixels', { min: 100, max: 20000 });
  const h = reqNum(heightPx, 'Vertical pixels', { min: 100, max: 20000 });
  const diagIn = reqNum(diagonalInches, 'Diagonal size (inches)', { min: 1, max: 200 });
  const diagPx = Math.hypot(w, h);
  const ppi = Number((diagPx / diagIn).toFixed(1));
  const megapixels = Number(((w * h) / 1e6).toFixed(2));
  return { ppi, megapixels, dotPitchMm: Number((25.4 / ppi).toFixed(3)) };
}

export function convertColorAndContrast({ hex = '#4F46E5', compareHex = '#FFFFFF' }) {
  const parseHex = (h) => {
    const clean = String(h || '').trim().replace(/^#/, '');
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) throw new Error('Enter a valid 6-digit HEX color (e.g. #4F46E5).');
    return {
      hex: `#${clean.toUpperCase()}`,
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16)
    };
  };
  const c1 = parseHex(hex);
  const c2 = parseHex(compareHex);
  const toHsl = ({ r, g, b }) => {
    const rn = r / 255, gn = g / 255, bn = b / 255;
    const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
    let h = 0, s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
      else if (max === gn) h = (bn - rn) / d + 2;
      else h = (rn - gn) / d + 4;
      h /= 6;
    }
    return `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
  };
  const lum = ({ r, g, b }) => {
    const lin = [r, g, b].map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
  };
  const l1 = lum(c1), l2 = lum(c2);
  const contrastRatio = Number(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2));
  return {
    hex: c1.hex,
    rgb: `rgb(${c1.r}, ${c1.g}, ${c1.b})`,
    hsl: toHsl(c1),
    contrastRatio,
    wcagAaNormal: contrastRatio >= 4.5 ? 'Pass (AA)' : 'Fail (<4.5:1)'
  };
}

export function calcIpv4Subnet({ ip = '192.168.1.10', cidr = 24 }) {
  const parts = String(ip || '').trim().split('.');
  if (parts.length !== 4 || parts.some((p) => !/^\d+$/.test(p) || Number(p) > 255)) {
    throw new Error('Enter a valid IPv4 address (e.g. 192.168.1.10).');
  }
  const prefix = Math.round(reqNum(cidr, 'CIDR prefix', { min: 0, max: 32 }));
  const ipNum = ((Number(parts[0]) << 24) | (Number(parts[1]) << 16) | (Number(parts[2]) << 8) | Number(parts[3])) >>> 0;
  const mask = prefix === 0 ? 0 : (~0 << (32 - prefix)) >>> 0;
  const network = (ipNum & mask) >>> 0;
  const broadcast = (network | (~mask >>> 0)) >>> 0;
  const toIp = (n) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
  const usableHosts = prefix >= 31 ? (prefix === 32 ? 1 : 2) : Math.pow(2, 32 - prefix) - 2;
  return {
    network: toIp(network),
    broadcast: toIp(broadcast),
    subnetMask: toIp(mask),
    usableHosts
  };
}

export function calcChmodPermissions({ ownerR = true, ownerW = true, ownerX = true, groupR = true, groupW = false, groupX = true, publicR = true, publicW = false, publicX = true }) {
  const bit = (r, w, x) => (r ? 4 : 0) + (w ? 2 : 0) + (x ? 1 : 0);
  const sym = (r, w, x) => `${r ? 'r' : '-'}${w ? 'w' : '-'}${x ? 'x' : '-'}`;
  const octal = `${bit(ownerR, ownerW, ownerX)}${bit(groupR, groupW, groupX)}${bit(publicR, publicW, publicX)}`;
  const symbolic = `-${sym(ownerR, ownerW, ownerX)}${sym(groupR, groupW, groupX)}${sym(publicR, publicW, publicX)}`;
  return { octal, symbolic, command: `chmod ${octal} file` };
}

export function explainCronExpression({ expression = '0 9 * * 1-5' }) {
  const parts = String(expression || '').trim().split(/\s+/);
  if (parts.length !== 5) throw new Error('Enter a standard 5-field cron expression (min hour dom mon dow).');
  const [min, hr, dom, mon, dow] = parts;
  const validField = /^(\*|\d+|\*\/\d+|\d+-\d+|\d+(,\d+)*)$/;
  if (parts.some((p) => !validField.test(p))) {
    throw new Error('Cron field contains unsupported syntax.');
  }
  return {
    minute: min === '*' ? 'Every minute' : min,
    hour: hr === '*' ? 'Every hour' : hr,
    dayOfMonth: dom === '*' ? 'Every day of month' : dom,
    month: mon === '*' ? 'Every month' : mon,
    dayOfWeek: dow === '*' ? 'Every day of week' : dow,
    summary: `Runs at minute "${min}", hour "${hr}", day-of-month "${dom}", month "${mon}", day-of-week "${dow}".`
  };
}

export function stripMarkdownToPlain({ markdown }) {
  const src = String(markdown ?? '');
  if (!src.trim()) throw new Error('Paste Markdown text to clean.');
  const links = [];
  const plain = src
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '$1')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => {
      links.push(`${label}: ${url}`);
      return label;
    })
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/(\*\*|__|\*|_|~~|`)/g, '')
    .replace(/^>\s?/gm, '');
  return { plain: plain.trim(), links };
}

export function convertCsvToJson({ csv }) {
  const raw = String(csv || '').trim();
  if (!raw) throw new Error('Paste CSV rows with a header row.');
  const parseLine = (line) => {
    const out = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === ',' && !inQuotes) {
        out.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    out.push(cur.trim());
    return out;
  };
  const lines = raw.split(/\r?\n/).filter((l) => l.trim() !== '');
  if (lines.length < 2) throw new Error('Provide a header row and at least one data row.');
  const headers = parseLine(lines[0]);
  const rows = lines.slice(1).map((l) => {
    const vals = parseLine(l);
    const obj = {};
    headers.forEach((h, idx) => { obj[h || `col_${idx + 1}`] = vals[idx] ?? ''; });
    return obj;
  });
  return { count: rows.length, json: JSON.stringify(rows, null, 2) };
}
