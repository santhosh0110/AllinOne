/**
 * Pure Logic: Spreadsheet & Office (12), Email & Communication (12), Design & Branding (12) = 36 tools.
 */
import { parseCsvRows, serializeCsvRows } from '../../../shared/file-engine/conversion-engine.js';
import { hexToRgb, rgbToHex } from '../../../shared/image-engine/image-engine.js';

export function dedupeCsvRows({ csvText, keyColIndex = -1 }) {
  const rows = parseCsvRows(csvText);
  if (!rows.length) throw new Error('Enter CSV rows.');
  const seen = new Set();
  const out = [rows[0]];
  for (const r of rows.slice(1)) {
    const key = keyColIndex >= 0 ? String(r[keyColIndex] || '') : JSON.stringify(r);
    if (!seen.has(key)) {
      seen.add(key);
      out.push(r);
    }
  }
  return { outputText: serializeCsvRows(out), metrics: [{ label: 'Kept Rows', value: out.length - 1 }, { label: 'Removed', value: rows.length - out.length }], downloadFilename: 'deduped.csv' };
}

export function reorganizeCsvColumns({ csvText, keepColumnsText = '0, 1' }) {
  const rows = parseCsvRows(csvText);
  if (!rows.length) throw new Error('Enter CSV rows.');
  const idxs = String(keepColumnsText || '').split(',').map((s) => Number(s.trim())).filter((n) => Number.isInteger(n) && n >= 0);
  if (!idxs.length) throw new Error('Specify valid 0-based column indices (e.g. 0, 2).');
  const out = rows.map((r) => idxs.map((i) => r[i] ?? ''));
  return { outputText: serializeCsvRows(out), downloadFilename: 'reorganized.csv' };
}

export function pivotGroupCsv({ csvText, groupCol = 0, valueCol = 1 }) {
  const rows = parseCsvRows(csvText);
  if (rows.length < 2) throw new Error('CSV needs header and at least one data row.');
  const groups = new Map();
  for (const r of rows.slice(1)) {
    const k = String(r[Number(groupCol) || 0] || 'Unknown');
    const v = Number(r[Number(valueCol) || 1]) || 0;
    const prev = groups.get(k) || { count: 0, sum: 0 };
    prev.count += 1;
    prev.sum += v;
    groups.set(k, prev);
  }
  const outRows = [['Group', 'Count', 'Sum', 'Average']];
  for (const [k, s] of groups.entries()) {
    outRows.push([k, s.count, s.sum.toFixed(2), (s.sum / s.count).toFixed(2)]);
  }
  return { outputText: serializeCsvRows(outRows), metrics: [{ label: 'Groups', value: groups.size }], downloadFilename: 'pivot-summary.csv' };
}

export function renderMailMerge({ csvText, template = 'Hi {{name}}, your order #{{id}} is ready.' }) {
  const rows = parseCsvRows(csvText);
  if (rows.length < 2) throw new Error('Provide CSV header and rows.');
  const headers = rows[0].map((h) => h.trim());
  const msgs = rows.slice(1).map((r) => {
    let out = template;
    headers.forEach((h, i) => { out = out.replaceAll(`{{${h}}}`, r[i] ?? ''); });
    return out;
  });
  return { outputText: msgs.join('\n---\n'), metrics: [{ label: 'Messages', value: msgs.length }], downloadFilename: 'mail-merge.txt' };
}

export function summarizeNumericColumn({ numbersText }) {
  const nums = String(numbersText || '').split(/[\s,;]+/).map(Number).filter((n) => Number.isFinite(n));
  if (!nums.length) throw new Error('Enter numeric values.');
  const sorted = [...nums].sort((a, b) => a - b);
  const sum = nums.reduce((a, b) => a + b, 0);
  const mean = sum / nums.length;
  const mid = Math.floor(sorted.length / 2);
  const median = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  const stats = { count: nums.length, sum, min: sorted[0], max: sorted[sorted.length - 1], mean: Number(mean.toFixed(4)), median };
  return { outputText: JSON.stringify(stats, null, 2), metrics: [{ label: 'Sum', value: sum }, { label: 'Mean', value: stats.mean }] };
}

export function autoNormalizeDelimiter({ rawText }) {
  const sample = String(rawText || '').split(/\r?\n/)[0] || '';
  const cand = [';', '\t', '|', ','].sort((a, b) => sample.split(b).length - sample.split(a).length)[0];
  const rows = parseCsvRows(rawText, cand);
  return { outputText: serializeCsvRows(rows), metrics: [{ label: 'Detected Delimiter', value: cand === '\t' ? 'TAB' : cand }], downloadFilename: 'normalized.csv' };
}

export function fixedWidthToCsv({ rawText, widthsCsv = '6,12,8' }) {
  const widths = String(widthsCsv || '').split(',').map((n) => Number(n.trim())).filter((n) => n > 0);
  const rows = String(rawText || '').split(/\r?\n/).filter(Boolean).map((line) => {
    const cols = [];
    let pos = 0;
    for (const w of widths) {
      cols.push(line.slice(pos, pos + w).trim());
      pos += w;
    }
    return cols;
  });
  return { outputText: serializeCsvRows(rows), downloadFilename: 'parsed-fixed.csv' };
}

export function validateInventoryCsv({ csvText }) {
  const rows = parseCsvRows(csvText);
  const issues = [];
  rows.slice(1).forEach((r, idx) => {
    if (!String(r[0] || '').trim()) issues.push(`Row ${idx + 2}: Missing SKU`);
    if (Number(r[1]) < 0 || Number.isNaN(Number(r[1]))) issues.push(`Row ${idx + 2}: Invalid stock quantity "${r[1]}"`);
  });
  return { outputText: issues.length ? issues.join('\n') : 'All inventory rows look valid.', metrics: [{ label: 'Rows Checked', value: Math.max(0, rows.length - 1) }, { label: 'Issues', value: issues.length }] };
}

export function buildAttendanceSheetCsv({ namesText, days = 5 }) {
  const names = String(namesText || 'Aarav\nDiya').split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  const d = Math.max(1, Math.min(31, Number(days) || 5));
  const header = ['Name', ...Array.from({ length: d }, (_, i) => `Day ${i + 1}`)];
  const rows = [header, ...names.map((n) => [n, ...Array(d).fill('')])];
  return { outputText: serializeCsvRows(rows), downloadFilename: 'attendance-sheet.csv' };
}

export function summarizeExpenseCsv({ csvText }) {
  return pivotGroupCsv({ csvText, groupCol: 1, valueCol: 2 });
}

export function vlookupMatchCsv({ primaryCsv, lookupCsv }) {
  const left = parseCsvRows(primaryCsv);
  const right = parseCsvRows(lookupCsv);
  if (!left.length || !right.length) throw new Error('Provide both primary and lookup CSVs.');
  const map = new Map(right.slice(1).map((r) => [String(r[0] || '').trim(), r.slice(1)]));
  const header = [...left[0], ...right[0].slice(1)];
  const out = [header, ...left.slice(1).map((r) => [...r, ...(map.get(String(r[0] || '').trim()) || Array(right[0].length - 1).fill('N/A'))])];
  return { outputText: serializeCsvRows(out), downloadFilename: 'joined.csv' };
}

export function jsonArrayToSpreadsheet({ jsonText }) {
  const arr = JSON.parse(String(jsonText || '[]'));
  const list = Array.isArray(arr) ? arr : [arr];
  const keys = [...new Set(list.flatMap((o) => Object.keys(o || {})))];
  const rows = [keys, ...list.map((o) => keys.map((k) => o[k] ?? ''))];
  return { outputText: serializeCsvRows(rows), downloadFilename: 'export.csv' };
}

// Email & Communication (12)
export function buildEmailSignature({ fullName, role, company, email, phone, website }) {
  const safeHtml = `<table><tr><td><strong>${fullName || 'Name'}</strong><br>${role || ''} · ${company || ''}<br>${email || ''} | ${phone || ''}<br>${website || ''}</td></tr></table>`;
  return { outputText: safeHtml, downloadFilename: 'signature.html' };
}

export function analyzeEmailHeaders({ rawHeaders }) {
  const h = String(rawHeaders || '');
  const spf = /spf=(pass|fail|softfail|neutral)/i.exec(h)?.[1] || 'not found';
  const dkim = /dkim=(pass|fail|none)/i.exec(h)?.[1] || 'not found';
  const dmarc = /dmarc=(pass|fail|bestguesspass)/i.exec(h)?.[1] || 'not found';
  const hops = (h.match(/^Received:/gim) || []).length;
  return { outputText: JSON.stringify({ spf, dkim, dmarc, receivedHops: hops }, null, 2), metrics: [{ label: 'SPF', value: spf.toUpperCase() }, { label: 'DKIM', value: dkim.toUpperCase() }] };
}

export function buildOutreachTemplate({ recipient, company, valueProp, sender }) {
  const txt = `Subject: Quick idea for ${company || 'your team'}\n\nHi ${recipient || 'there'},\n\nI noticed ${company || 'your company'} is scaling fast. ${valueProp || 'We help teams ship browser-local workflows without backend overhead.'}\n\nOpen to a quick 10-minute chat this week?\n\nBest,\n${sender || 'Your Name'}`;
  return { outputText: txt };
}

export function buildMailtoLink({ to, cc, subject, body }) {
  const params = new URLSearchParams();
  if (cc) params.set('cc', cc);
  if (subject) params.set('subject', subject);
  if (body) params.set('body', body);
  const qs = params.toString();
  return { outputText: `mailto:${encodeURIComponent(to || '')}${qs ? `?${qs}` : ''}` };
}

export function checkEmailSpamTriggers({ text }) {
  const triggers = ['act now', '100% free', 'guaranteed', 'urgent', 'winner', 'click here', 'buy now', 'no obligation', 'risk free', '$$$'];
  const low = String(text || '').toLowerCase();
  const hits = triggers.filter((t) => low.includes(t));
  return { outputText: JSON.stringify({ matchedTriggers: hits, riskLevel: hits.length > 2 ? 'High' : (hits.length ? 'Moderate' : 'Low') }, null, 2), metrics: [{ label: 'Triggers Found', value: hits.length }] };
}

export function buildNewsletterCtaSnippet({ heading, ctaLabel = 'Explore Now', ctaUrl = 'https://everydaykit.example/' }) {
  const html = `<table width="100%" role="presentation"><tr><td align="center"><h2>${heading || 'Featured Update'}</h2><p><a href="${ctaUrl}">${ctaLabel}</a></p></td></tr></table>`;
  return { outputText: html, downloadFilename: 'cta-block.html' };
}

export function calcEmailCampaignMetrics({ sent = 1000, delivered = 980, opens = 340, clicks = 68, replies = 14 }) {
  const delRate = sent > 0 ? (delivered / sent) * 100 : 0;
  const openRate = delivered > 0 ? (opens / delivered) * 100 : 0;
  const ctr = delivered > 0 ? (clicks / delivered) * 100 : 0;
  const ctor = opens > 0 ? (clicks / opens) * 100 : 0;
  const replyRate = delivered > 0 ? (replies / delivered) * 100 : 0;
  const out = `Delivery Rate: ${delRate.toFixed(1)}%\nOpen Rate: ${openRate.toFixed(1)}%\nCTR: ${ctr.toFixed(2)}%\nCTOR: ${ctor.toFixed(2)}%\nReply Rate: ${replyRate.toFixed(2)}%`;
  return { outputText: out, metrics: [{ label: 'Open Rate', value: `${openRate.toFixed(1)}%` }, { label: 'CTOR', value: `${ctor.toFixed(1)}%` }] };
}

export function draftAnnouncementMemo({ headline, tldr, effectiveDate, details }) {
  return { outputText: `# Announcement: ${headline || 'Update'}\n**Effective:** ${effectiveDate || 'Immediately'}\n\n**TL;DR:** ${tldr || ''}\n\n${details || ''}`, downloadFilename: 'memo.md' };
}

export function wrapEmail72Chars({ text }) {
  const wrapped = String(text || '').split(/\r?\n/).map((line) => {
    const words = line.split(/\s+/);
    const out = [];
    let cur = '';
    for (const w of words) {
      if ((cur + ' ' + w).trim().length > 72) {
        if (cur) out.push(cur);
        cur = w;
      } else {
        cur = (cur + ' ' + w).trim();
      }
    }
    if (cur) out.push(cur);
    return out.join('\n');
  }).join('\n');
  return { outputText: wrapped };
}

export function formatStandupUpdate({ yesterday, today, blockers }) {
  return { outputText: `*Yesterday:*\n- ${yesterday || 'None'}\n\n*Today:*\n- ${today || 'None'}\n\n*Blockers:*\n- ${blockers || 'None'}` };
}

export function planFollowUpCadence({ startDate = '2026-12-04', offsets = '2, 5, 10, 21' }) {
  const base = new Date(`${startDate}T00:00:00Z`);
  if (Number.isNaN(base.getTime())) throw new Error('Enter a valid YYYY-MM-DD start date.');
  const daysList = String(offsets).split(',').map((s) => Number(s.trim())).filter((n) => n > 0);
  const lines = daysList.map((d) => {
    const dt = new Date(base);
    dt.setUTCDate(dt.getUTCDate() + d);
    while (dt.getUTCDay() === 0 || dt.getUTCDay() === 6) dt.setUTCDate(dt.getUTCDate() + 1);
    return `Day +${d}: ${dt.toISOString().slice(0, 10)}`;
  });
  return { outputText: lines.join('\n') };
}

export function buildComplianceFooter({ companyName, address, unsubscribeUrl }) {
  return { outputText: `© 2026 ${companyName || 'EverydayKit'} · ${address || 'Mailing Address'}\nUnsubscribe or manage preferences: ${unsubscribeUrl || 'https://example.com/unsubscribe'}` };
}

// Design & Branding (12)
export function generateBrandColorScale({ baseHex = '#8B72F8' }) {
  const { r, g, b } = hexToRgb(baseHex);
  const stops = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900];
  const vars = stops.map((s) => {
    const t = (500 - s) / 500;
    const nr = t > 0 ? r + (255 - r) * t * 0.9 : r * (1 + t * 0.85);
    const ng = t > 0 ? g + (255 - g) * t * 0.9 : g * (1 + t * 0.85);
    const nb = t > 0 ? b + (255 - b) * t * 0.9 : b * (1 + t * 0.85);
    return `  --brand-${s}: ${rgbToHex(nr, ng, nb)};`;
  });
  return { outputText: `:root {\n${vars.join('\n')}\n}`, downloadFilename: 'brand-palette.css' };
}

export function buildFluidTypeScale({ minRoot = 15, maxRoot = 18, ratio = 1.25 }) {
  const r = Math.max(1.05, Number(ratio) || 1.25);
  const steps = ['sm', 'base', 'lg', 'xl', '2xl', '3xl'];
  const lines = steps.map((name, i) => {
    const p = i - 1;
    const minPx = (Number(minRoot) * (r ** p)).toFixed(1);
    const maxPx = (Number(maxRoot) * (r ** p)).toFixed(1);
    return `  --text-${name}: clamp(${minPx}px, 1vw + 12px, ${maxPx}px);`;
  });
  return { outputText: `:root {\n${lines.join('\n')}\n}`, downloadFilename: 'typography-scale.css' };
}

export function buildSpacingRadiusTokens({ baseUnit = 8, cardRadius = 16 }) {
  const u = Math.max(4, Number(baseUnit) || 8);
  const tokens = [1, 2, 3, 4, 6, 8].map((m) => `  --space-${m}: ${u * m}px;`);
  tokens.push(`  --radius-card: ${Number(cardRadius) || 16}px;`);
  return { outputText: `:root {\n${tokens.join('\n')}\n}`, downloadFilename: 'spacing-tokens.css' };
}

export function buildBorderShadowCss({ borderColor = 'rgba(255,255,255,0.08)', radiusPx = 16 }) {
  return { outputText: `.surface-card {\n  border: 1px solid ${borderColor};\n  border-radius: ${radiusPx}px;\n  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.24);\n}` };
}

function relLum(hex) {
  const { r, g, b } = hexToRgb(hex);
  const ch = [r, g, b].map((c) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}

export function checkWcagContrastMatrix({ fgHex = '#F5F5F7', bgHex = '#111318' }) {
  const l1 = relLum(fgHex);
  const l2 = relLum(bgHex);
  const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  return {
    outputText: JSON.stringify({ ratio: Number(ratio.toFixed(2)), aaNormal: ratio >= 4.5, aaLarge: ratio >= 3, aaaNormal: ratio >= 7 }, null, 2),
    metrics: [{ label: 'Contrast Ratio', value: `${ratio.toFixed(2)}:1` }, { label: 'WCAG AA', value: ratio >= 4.5 ? 'PASS' : 'FAIL' }]
  };
}

export function buildCssGradient({ angle = 135, colorA = '#8B72F8', colorB = '#53D6C5' }) {
  return { outputText: `background: linear-gradient(${Number(angle) || 135}deg, ${colorA} 0%, ${colorB} 100%);` };
}

export function calcGoldenRatioColumns({ totalWidth = 1200, gutter = 24 }) {
  const w = Math.max(100, Number(totalWidth) || 1200);
  const major = (w - Number(gutter || 0)) / 1.618;
  const minor = w - Number(gutter || 0) - major;
  return { outputText: `Primary Column: ${major.toFixed(1)}px\nSidebar / Secondary: ${minor.toFixed(1)}px`, metrics: [{ label: 'Major Width', value: `${major.toFixed(0)}px` }, { label: 'Minor Width', value: `${minor.toFixed(0)}px` }] };
}

export function buildSvgWaveDivider({ fillHex = '#242731', height = 80 }) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 ${height}" preserveAspectRatio="none"><path d="M0,0 C300,${height} 900,0 1200,${height} L1200,${height} L0,${height} Z" fill="${fillHex}"/></svg>`;
  return { outputText: svg, downloadFilename: 'divider.svg' };
}

export function buildBrandStyleGuide({ brandName, primaryHex = '#8B72F8', headingFont = 'Plus Jakarta Sans', bodyFont = 'Inter', voiceNote }) {
  const md = `# ${brandName || 'Brand'} Style Guide\n\n- **Primary Color:** \`${primaryHex}\`\n- **Headings:** ${headingFont}\n- **Body:** ${bodyFont}\n\n## Voice & Tone\n${voiceNote || 'Clear, concise, human-friendly.'}`;
  return { outputText: md, downloadFilename: 'brand-guide.md' };
}

export function convertPxToRemBatch({ pxListText = '12, 14, 16, 20, 24, 32', rootPx = 16 }) {
  const root = Math.max(1, Number(rootPx) || 16);
  const out = String(pxListText || '').split(/[\s,]+/).map(Number).filter((n) => Number.isFinite(n))
    .map((px) => `${px}px = ${(px / root).toFixed(4).replace(/\.?0+$/, '')}rem`).join('\n');
  return { outputText: out };
}

export function planSocialOgDimensions({ width = 1200, height = 630 }) {
  const safeW = Math.round(Number(width) * 0.85);
  const safeH = Math.round(Number(height) * 0.8);
  return { outputText: `Canvas: ${width}×${height}px\nRecommended Title Safe Zone: ${safeW}×${safeH}px centered` };
}

export function generateDarkLightTokenPair({ darkBg = '#111318', darkSurface = '#242731', lightBg = '#F7F8FA', lightSurface = '#FFFFFF' }) {
  const css = `[data-theme="dark"] {\n  --bg-page: ${darkBg};\n  --bg-surface: ${darkSurface};\n}\n[data-theme="light"] {\n  --bg-page: ${lightBg};\n  --bg-surface: ${lightSurface};\n}`;
  return { outputText: css, downloadFilename: 'theme-tokens.css' };
}
