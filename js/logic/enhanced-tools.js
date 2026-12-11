/**
 * Pure client-side logic for EverydayKit Enhanced Tools (Zero DOM dependencies).
 */

function toPascalIdentifier(raw, fallback = 'Item') {
  const cleaned = String(raw || '')
    .replace(/[^a-zA-Z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join('');
  if (!cleaned) return fallback;
  return /^[0-9]/.test(cleaned) ? `_${cleaned}` : cleaned;
}

/**
 * Generates clean TypeScript interfaces from any valid JSON sample.
 */
export function jsonToTypeScript(jsonText, rootName = 'Root') {
  const raw = String(jsonText || '').trim();
  if (!raw) throw new Error('Enter JSON input to convert.');
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    throw new Error(`Invalid JSON: ${err.message}`);
  }

  const interfaces = new Map();
  const rootId = toPascalIdentifier(rootName, 'Root');

  function inferType(val, nameHint) {
    if (val === null) return 'null';
    if (Array.isArray(val)) {
      if (val.length === 0) return 'unknown[]';
      const subTypes = new Set();
      let mergedObj = null;
      for (const item of val) {
        if (item && typeof item === 'object' && !Array.isArray(item)) {
          mergedObj = mergedObj || {};
          for (const [k, v] of Object.entries(item)) {
            if (!(k in mergedObj) || mergedObj[k] === null) mergedObj[k] = v;
          }
        } else {
          subTypes.add(inferType(item, `${nameHint}Item`));
        }
      }
      if (mergedObj) {
        subTypes.add(buildObjectInterface(mergedObj, `${nameHint}Item`));
      }
      const joined = [...subTypes].join(' | ');
      return subTypes.size > 1 ? `(${joined})[]` : `${joined}[]`;
    }
    if (typeof val === 'object') {
      return buildObjectInterface(val, nameHint);
    }
    return typeof val;
  }

  function buildObjectInterface(obj, ifaceName) {
    let uniqueName = toPascalIdentifier(ifaceName, 'Item');
    const lines = [];
    for (const [k, v] of Object.entries(obj)) {
      const safeKey = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k) ? k : JSON.stringify(k);
      const t = inferType(v, `${uniqueName}${toPascalIdentifier(k, 'Prop')}`);
      lines.push(`  ${safeKey}: ${t};`);
    }
    const body = `export interface ${uniqueName} {\n${lines.join('\n')}\n}`;
    if (!interfaces.has(uniqueName)) {
      interfaces.set(uniqueName, body);
    } else if (interfaces.get(uniqueName) !== body) {
      let n = 2;
      while (interfaces.has(`${uniqueName}${n}`)) n++;
      uniqueName = `${uniqueName}${n}`;
      interfaces.set(uniqueName, `export interface ${uniqueName} {\n${lines.join('\n')}\n}`);
    }
    return uniqueName;
  }

  const topType = inferType(parsed, rootId);
  const defs = [...interfaces.values()];
  if (Array.isArray(parsed) || typeof parsed !== 'object' || parsed === null) {
    defs.push(`export type ${rootId} = ${topType};`);
  }
  return defs.join('\n\n');
}

function decodeBase64UrlUtf8(seg) {
  const padded = String(seg || '').replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(String(seg || '').length / 4) * 4, '=');
  const bin = atob(padded);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder('utf-8').decode(bytes);
}

/**
 * Decodes JWT Header/Payload cleanly in-browser and inspects expiration timestamps.
 */
export function decodeJwtToken(token, nowDate = new Date()) {
  const raw = String(token || '').trim().replace(/^Bearer\s+/i, '');
  const parts = raw.split('.');
  if (parts.length < 2 || !parts[0] || !parts[1]) {
    throw new Error('Enter a valid JWT containing header.payload[.signature] segments.');
  }
  let header;
  let payload;
  try {
    header = JSON.parse(decodeBase64UrlUtf8(parts[0]));
    payload = JSON.parse(decodeBase64UrlUtf8(parts[1]));
  } catch {
    throw new Error('Could not decode Base64URL JSON segments in JWT.');
  }
  const nowSec = Math.floor(nowDate.getTime() / 1000);
  const expSec = typeof payload.exp === 'number' ? payload.exp : null;
  const iatSec = typeof payload.iat === 'number' ? payload.iat : null;
  const isExpired = expSec !== null ? expSec <= nowSec : false;

  return {
    header,
    payload,
    hasSignature: Boolean(parts[2] && parts[2].length > 0),
    algorithm: header.alg || 'none',
    issuedAtIso: iatSec !== null ? new Date(iatSec * 1000).toISOString() : null,
    expiresAtIso: expSec !== null ? new Date(expSec * 1000).toISOString() : null,
    isExpired,
    secondsRemaining: expSec !== null ? expSec - nowSec : null
  };
}

function parseCronField(field, min, max) {
  const allowed = new Set();
  for (const part of String(field).split(',')) {
    const token = part.trim();
    if (!token) throw new Error(`Invalid cron token "${field}".`);
    const [rangePart, stepPart] = token.split('/');
    const step = stepPart !== undefined ? Number(stepPart) : 1;
    if (!Number.isInteger(step) || step < 1) throw new Error(`Invalid step "${token}".`);

    let start = min;
    let end = max;
    if (rangePart !== '*') {
      if (rangePart.includes('-')) {
        const [a, b] = rangePart.split('-').map(Number);
        if (!Number.isInteger(a) || !Number.isInteger(b) || a < min || b > max || a > b) {
          throw new Error(`Cron range "${token}" out of bounds (${min}-${max}).`);
        }
        start = a;
        end = b;
      } else {
        const val = Number(rangePart);
        if (!Number.isInteger(val) || val < min || val > max) {
          throw new Error(`Cron value "${token}" out of bounds (${min}-${max}).`);
        }
        start = val;
        end = stepPart !== undefined ? max : val;
      }
    }
    for (let v = start; v <= end; v += step) allowed.add(v);
  }
  return allowed;
}

/**
 * Parses a standard 5-field cron expression and computes upcoming run timestamps locally.
 */
export function explainCronAndNextRuns(expr, count = 8, fromDate = new Date()) {
  const parts = String(expr || '').trim().split(/\s+/);
  if (parts.length !== 5) {
    throw new Error('Enter a 5-field cron expression (minute hour day-of-month month day-of-week).');
  }
  const [fMin, fHour, fDom, fMonth, fDow] = parts;
  const mins = parseCronField(fMin, 0, 59);
  const hours = parseCronField(fHour, 0, 23);
  const doms = parseCronField(fDom, 1, 31);
  const months = parseCronField(fMonth, 1, 12);
  const dows = parseCronField(fDow.replaceAll('7', '0'), 0, 6);

  const summaryBits = [
    fMin === '*' ? 'every minute' : `at minute ${fMin}`,
    fHour === '*' ? 'of every hour' : `past hour ${fHour}`,
    fDom === '*' ? '' : `on day ${fDom} of month`,
    fMonth === '*' ? '' : `in month ${fMonth}`,
    fDow === '*' ? '' : `on weekday ${fDow}`
  ].filter(Boolean);

  const nextRuns = [];
  const cursor = new Date(fromDate.getTime());
  cursor.setUTCSeconds(0, 0);
  cursor.setUTCMinutes(cursor.getUTCMinutes() + 1);

  const maxIterations = 60 * 24 * 366;
  const target = Math.max(1, Math.min(20, Number(count) || 8));
  for (let i = 0; i < maxIterations && nextRuns.length < target; i++) {
    const m = cursor.getUTCMonth() + 1;
    const dom = cursor.getUTCDate();
    const dow = cursor.getUTCDay();
    const hr = cursor.getUTCHours();
    const mn = cursor.getUTCMinutes();
    if (months.has(m) && doms.has(dom) && dows.has(dow) && hours.has(hr) && mins.has(mn)) {
      nextRuns.push(cursor.toISOString().replace('.000Z', 'Z'));
    }
    cursor.setUTCMinutes(cursor.getUTCMinutes() + 1);
  }

  return {
    expression: parts.join(' '),
    summary: `Runs ${summaryBits.join(', ')} (UTC)`,
    nextRuns
  };
}

/**
 * Converts .env / INI key-value configs to JSON objects and vice versa cleanly.
 */
export function envIniToJson(input) {
  const lines = String(input || '').split(/\r?\n/);
  const root = {};
  let section = null;
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#') || line.startsWith(';')) continue;
    const secMatch = /^\[([^\]]+)\]$/.exec(line);
    if (secMatch) {
      section = secMatch[1].trim();
      if (!root[section]) root[section] = {};
      continue;
    }
    const cleanLine = line.startsWith('export ') ? line.slice(7).trim() : line;
    const eqIdx = cleanLine.indexOf('=');
    if (eqIdx < 1) continue;
    const k = cleanLine.slice(0, eqIdx).trim();
    let v = cleanLine.slice(eqIdx + 1).trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
      v = v.slice(1, -1);
    }
    if (section) root[section][k] = v;
    else root[k] = v;
  }
  return JSON.stringify(root, null, 2);
}

export function jsonToEnvIni(jsonText) {
  const parsed = JSON.parse(String(jsonText || '').trim());
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('JSON must be a key-value object.');
  }
  const lines = [];
  for (const [k, v] of Object.entries(parsed)) {
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      lines.push(`\n[${k}]`);
      for (const [sk, sv] of Object.entries(v)) {
        const sVal = String(sv ?? '');
        lines.push(`${sk}=${/\s/.test(sVal) ? JSON.stringify(sVal) : sVal}`);
      }
    } else {
      const sVal = String(v ?? '');
      lines.push(`${k}=${/\s/.test(sVal) ? JSON.stringify(sVal) : sVal}`);
    }
  }
  return lines.join('\n').trim();
}

/**
 * Computes line-by-line LCS diff between two multi-line text strings.
 */
export function computeLineDiff(textA, textB) {
  const a = String(textA ?? '').split(/\r?\n/);
  const b = String(textB ?? '').split(/\r?\n/);
  const n = a.length;
  const m = b.length;
  if (n * m > 250000) {
    throw new Error('Inputs exceed 500x500 line LCS comparison limit.');
  }
  const dp = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] = a[i] === b[j] ? 1 + dp[i + 1][j + 1] : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const diffLines = [];
  let i = 0;
  let j = 0;
  let added = 0;
  let removed = 0;
  let unchanged = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      diffLines.push({ type: 'equal', text: a[i] });
      unchanged++;
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      diffLines.push({ type: 'remove', text: a[i] });
      removed++;
      i++;
    } else {
      diffLines.push({ type: 'add', text: b[j] });
      added++;
      j++;
    }
  }
  while (i < n) {
    diffLines.push({ type: 'remove', text: a[i++] });
    removed++;
  }
  while (j < m) {
    diffLines.push({ type: 'add', text: b[j++] });
    added++;
  }
  const totalUnique = added + removed + unchanged;
  const matchPct = totalUnique > 0 ? Math.round((unchanged / totalUnique) * 100) : 100;
  return { added, removed, unchanged, matchPct, lines: diffLines };
}

/**
 * Evaluates SEO Title/Description pixel widths and produces clean Meta + OpenGraph tags.
 */
export function evaluateSerpMeta({ title = '', description = '', url = 'https://everydaykit.com', siteName = 'EverydayKit', imageUrl = '' } = {}) {
  const t = String(title || '').trim();
  const d = String(description || '').trim();
  const u = String(url || '').trim();
  const titlePx = Math.round(t.length * 8.9);
  const descPx = Math.round(d.length * 6.0);
  const titleStatus = t.length < 25 ? 'Too Short (< 25 chars)' : (t.length > 60 ? 'May Truncate (> 60 chars)' : 'Optimal Length');
  const descStatus = d.length < 70 ? 'Too Short (< 70 chars)' : (d.length > 160 ? 'May Truncate (> 160 chars)' : 'Optimal Length');
  const esc = (s) => String(s).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const metaHtml = [
    `<title>${esc(t)}</title>`,
    `<meta name="description" content="${esc(d)}">`,
    `<link rel="canonical" href="${esc(u)}">`,
    `<meta property="og:type" content="website">`,
    siteName ? `<meta property="og:site_name" content="${esc(siteName)}">` : '',
    `<meta property="og:title" content="${esc(t)}">`,
    `<meta property="og:description" content="${esc(d)}">`,
    `<meta property="og:url" content="${esc(u)}">`,
    imageUrl ? `<meta property="og:image" content="${esc(imageUrl)}">` : ''
  ].filter(Boolean).join('\n');

  return {
    titleLength: t.length,
    titlePx,
    titleStatus,
    descLength: d.length,
    descPx,
    descStatus,
    metaHtml
  };
}

function erfApprox(x) {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-ax * ax);
  return sign * y;
}

/**
 * Computes two-proportion z-test significance, p-value, and relative lift for A/B experiments.
 */
export function calculateAbTestSignificance({ visitorsA, conversionsA, visitorsB, conversionsB }) {
  const nA = Number(visitorsA);
  const cA = Number(conversionsA);
  const nB = Number(visitorsB);
  const cB = Number(conversionsB);
  if (!(nA > 0 && nB > 0 && cA >= 0 && cB >= 0 && cA <= nA && cB <= nB)) {
    throw new Error('Enter valid visitor counts (> 0) and non-negative conversions <= visitors.');
  }
  const pA = cA / nA;
  const pB = cB / nB;
  const pPool = (cA + cB) / (nA + nB);
  const se = Math.sqrt(pPool * (1 - pPool) * (1 / nA + 1 / nB));
  const zScore = se > 0 ? (pB - pA) / se : 0;
  const pValue = Math.max(0, Math.min(1, 1 - erfApprox(Math.abs(zScore) / Math.SQRT2)));
  const confidencePct = Number(((1 - pValue) * 100).toFixed(2));
  const relativeLiftPct = pA > 0 ? Number((((pB - pA) / pA) * 100).toFixed(2)) : 0;

  let verdict = 'Not Statistically Significant (< 95%)';
  if (confidencePct >= 99) verdict = pB > pA ? 'Variant B Wins (99%+ Confidence)' : 'Control A Wins (99%+ Confidence)';
  else if (confidencePct >= 95) verdict = pB > pA ? 'Variant B Wins (95%+ Confidence)' : 'Control A Wins (95%+ Confidence)';

  return {
    rateAPct: Number((pA * 100).toFixed(2)),
    rateBPct: Number((pB * 100).toFixed(2)),
    relativeLiftPct,
    zScore: Number(zScore.toFixed(3)),
    pValue: Number(pValue.toFixed(4)),
    confidencePct,
    verdict
  };
}

function parseHexRgb(hex) {
  let clean = String(hex || '').trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    clean = clean.split('').map((c) => c + c).join('');
  }
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) {
    throw new Error(`Invalid HEX color "${hex}". Use #RRGGBB or #RGB.`);
  }
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16)
  ];
}

function relativeLuminance([r, g, b]) {
  const lin = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

/**
 * Evaluates WCAG 2.2 contrast ratio & AA/AAA conformance between foreground and background HEX colors.
 */
export function calculateWcagContrast(fgHex, bgHex) {
  const lFg = relativeLuminance(parseHexRgb(fgHex));
  const lBg = relativeLuminance(parseHexRgb(bgHex));
  const lighter = Math.max(lFg, lBg);
  const darker = Math.min(lFg, lBg);
  const ratio = Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
  return {
    ratio,
    aaNormal: ratio >= 4.5,
    aaaNormal: ratio >= 7.0,
    aaLarge: ratio >= 3.0,
    aaaLarge: ratio >= 4.5
  };
}

/**
 * Projects multi-year SIP + lump sum compound growth with annual step-up and inflation adjustment.
 */
export function calculateCompoundStepUpWealth({
  lumpSum = 0,
  monthlySip = 10000,
  annualRatePct = 12,
  years = 15,
  stepUpPct = 10,
  inflationPct = 5
} = {}) {
  const init = Math.max(0, Number(lumpSum) || 0);
  let sip = Math.max(0, Number(monthlySip) || 0);
  const rateMonthly = Math.max(0, Number(annualRatePct) || 0) / 100 / 12;
  const yrs = Math.max(1, Math.min(50, Math.round(Number(years) || 15)));
  const step = Math.max(0, Number(stepUpPct) || 0) / 100;
  const inf = Math.max(0, Number(inflationPct) || 0) / 100;

  let balance = init;
  let invested = init;
  const schedule = [];

  for (let y = 1; y <= yrs; y++) {
    for (let m = 0; m < 12; m++) {
      balance = (balance + sip) * (1 + rateMonthly);
      invested += sip;
    }
    const realValue = balance / Math.pow(1 + inf, y);
    schedule.push({
      year: y,
      monthlySip: Math.round(sip),
      invested: Math.round(invested),
      projectedValue: Math.round(balance),
      realPurchasingPower: Math.round(realValue)
    });
    sip = sip * (1 + step);
  }

  return {
    totalInvested: Math.round(invested),
    projectedValue: Math.round(balance),
    wealthGained: Math.round(balance - invested),
    inflationAdjustedValue: Math.round(balance / Math.pow(1 + inf, yrs)),
    schedule
  };
}
