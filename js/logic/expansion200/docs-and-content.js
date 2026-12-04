/**
 * Pure Logic: Documentation & Writing (9), Text & Content (14),
 * Business Documentation (10), Subtitle Helpers (2) = 35 tools.
 */
import { srtToVtt, vttToSrt, shiftSubtitleTimestamps } from '../../../shared/media-engine/media-engine.js';
import { markdownToSafeHtml, parseCsvRows } from '../../../shared/file-engine/conversion-engine.js';

function num(v, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

export function buildReadmeMarkdown({ projectName, tagline, installCmd, usageCmd, license = 'MIT' }) {
  if (!String(projectName || '').trim()) throw new Error('Enter a project name.');
  const md = [
    `# ${projectName.trim()}`,
    '',
    tagline ? `${tagline.trim()}\n` : '',
    '## Installation',
    '```bash',
    installCmd || 'npm install',
    '```',
    '',
    '## Usage',
    '```bash',
    usageCmd || 'npm start',
    '```',
    '',
    `## License`,
    `Distributed under the ${license || 'MIT'} License.`
  ].join('\n');
  return { outputText: md, downloadFilename: 'README.md', metrics: [{ label: 'Lines', value: md.split('\n').length }] };
}

export function buildChangelogEntry({ version, date, added, changed, fixed }) {
  if (!String(version || '').trim()) throw new Error('Enter a release version (e.g. 2.1.0).');
  const sec = (title, raw) => {
    const lines = String(raw || '').split('\n').map((s) => s.trim()).filter(Boolean);
    return lines.length ? [`### ${title}`, ...lines.map((l) => `- ${l}`), ''] : [];
  };
  const md = [
    `## [${version.trim()}] - ${date || '2026-12-04'}`,
    '',
    ...sec('Added', added),
    ...sec('Changed', changed),
    ...sec('Fixed', fixed)
  ].join('\n').trim();
  return { outputText: md, downloadFilename: 'CHANGELOG.md' };
}

export function buildApiEndpointDoc({ method = 'GET', path = '/api/v1/items', summary = '', paramsText = '', sampleJson = '{}' }) {
  const params = String(paramsText || '').split('\n').map((l) => l.trim()).filter(Boolean);
  const md = [
    `## \`${String(method).toUpperCase()} ${path}\``,
    '',
    summary || 'Endpoint description.',
    '',
    params.length ? '### Parameters\n' + params.map((p) => `- \`${p}\``).join('\n') : '',
    '',
    '### Response Example',
    '```json',
    sampleJson || '{}',
    '```'
  ].filter((x) => x !== '').join('\n');
  return { outputText: md, downloadFilename: 'api-endpoint.md' };
}

export function buildAdrNote({ id = 'ADR-001', title, status = 'Accepted', context, decision, consequences }) {
  if (!String(title || '').trim()) throw new Error('Enter an ADR title.');
  const md = `# ${id}: ${title.trim()}\n\n- **Status:** ${status}\n\n## Context\n${context || ''}\n\n## Decision\n${decision || ''}\n\n## Consequences\n${consequences || ''}`;
  return { outputText: md, downloadFilename: `${id.toLowerCase()}.md` };
}

export function formatPressRelease({ headline, dateline, summary, body, quote, mediaContact }) {
  if (!String(headline || '').trim()) throw new Error('Enter a press release headline.');
  const out = [
    'FOR IMMEDIATE RELEASE',
    '',
    headline.trim().toUpperCase(),
    dateline ? `${dateline.trim()} — ${summary || ''}` : (summary || ''),
    '',
    body || '',
    quote ? `\n"${quote.trim()}"` : '',
    mediaContact ? `\nMedia Contact:\n${mediaContact.trim()}` : '',
    '\n###'
  ].filter(Boolean).join('\n');
  return { outputText: out, downloadFilename: 'press-release.txt' };
}

export function buildGlossary({ entriesText, format = 'markdown' }) {
  const pairs = String(entriesText || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const idx = l.indexOf(':');
      return idx > 0 ? [l.slice(0, idx).trim(), l.slice(idx + 1).trim()] : [l, 'Definition pending.'];
    })
    .sort((a, b) => a[0].localeCompare(b[0]));
  if (!pairs.length) throw new Error('Enter lines in "Term: Definition" format.');
  const out = format === 'html'
    ? `<dl>\n${pairs.map(([t, d]) => `  <dt>${t}</dt><dd>${d}</dd>`).join('\n')}\n</dl>`
    : pairs.map(([t, d]) => `- **${t}**: ${d}`).join('\n');
  return { outputText: out, metrics: [{ label: 'Terms Sorted', value: pairs.length }], downloadFilename: format === 'html' ? 'glossary.html' : 'glossary.md' };
}

export function buildTeamHandbookSection({ teamName, toolsList, normsText, linksText }) {
  const out = [
    `# Welcome to ${teamName || 'Our Team'}`,
    '',
    '## Core Workspace Tools',
    ...String(toolsList || '').split(',').map((s) => `- ${s.trim()}`).filter((s) => s !== '- '),
    '',
    '## Working Norms',
    normsText || 'Default to async clarity and documented decisions.',
    '',
    linksText ? `## Key Links\n${linksText}` : ''
  ].filter(Boolean).join('\n');
  return { outputText: out, downloadFilename: 'onboarding-guide.md' };
}

export function buildKnowledgeBaseArticle({ title, audience, prereqs, stepsText, troubleshooting }) {
  if (!String(title || '').trim()) throw new Error('Enter an article title.');
  const steps = String(stepsText || '').split('\n').map((s) => s.trim()).filter(Boolean);
  const md = [
    `# ${title.trim()}`,
    audience ? `> Audience: ${audience.trim()}` : '',
    '',
    prereqs ? `## Prerequisites\n${prereqs.trim()}\n` : '',
    '## Steps',
    ...steps.map((s, i) => `${i + 1}. ${s}`),
    troubleshooting ? `\n## Troubleshooting\n${troubleshooting.trim()}` : ''
  ].filter(Boolean).join('\n');
  return { outputText: md, downloadFilename: 'kb-article.md' };
}

export function buildBugReportMarkdown({ title, env, stepsText, expected, actual }) {
  const steps = String(stepsText || '').split('\n').map((s) => s.trim()).filter(Boolean);
  const md = [
    `### Bug: ${title || 'Unexpected issue'}`,
    '',
    `**Environment:** ${env || 'Browser / OS'}`,
    '',
    '**Steps to Reproduce:**',
    ...steps.map((s, i) => `${i + 1}. ${s}`),
    '',
    `**Expected Behavior:** ${expected || ''}`,
    `**Actual Behavior:** ${actual || ''}`
  ].join('\n');
  return { outputText: md, downloadFilename: 'bug-report.md' };
}

export function convertSubtitleFormat({ content, direction = 'srt2vtt' }) {
  if (!String(content || '').trim()) throw new Error('Paste SRT or WebVTT subtitles.');
  const out = direction === 'vtt2srt' ? vttToSrt(content) : srtToVtt(content);
  return { outputText: out, downloadFilename: direction === 'vtt2srt' ? 'subtitles.srt' : 'subtitles.vtt' };
}

export function shiftSubtitlesOffset({ content, offsetMs = 0 }) {
  if (!String(content || '').trim()) throw new Error('Paste subtitle cues.');
  const out = shiftSubtitleTimestamps(content, num(offsetMs, 0));
  return { outputText: out, downloadFilename: 'shifted-subtitles.srt' };
}

export function diffTextLines({ originalText, modifiedText }) {
  const a = String(originalText || '').split(/\r?\n/);
  const b = String(modifiedText || '').split(/\r?\n/);
  const max = Math.max(a.length, b.length);
  let same = 0;
  let changed = 0;
  const lines = [];
  for (let i = 0; i < max; i++) {
    const la = a[i];
    const lb = b[i];
    if (la === lb) {
      same++;
      lines.push(`  ${la ?? ''}`);
    } else {
      changed++;
      if (la !== undefined) lines.push(`- ${la}`);
      if (lb !== undefined) lines.push(`+ ${lb}`);
    }
  }
  return {
    outputText: lines.join('\n'),
    metrics: [{ label: 'Matching Lines', value: same }, { label: 'Modified Positions', value: changed }],
    downloadFilename: 'diff.patch'
  };
}

export function countWordFrequency({ text, topN = 15 }) {
  const tokens = String(text || '').toLowerCase().match(/[a-z0-9']+/g) || [];
  if (!tokens.length) throw new Error('Enter text to analyze word frequency.');
  const freq = new Map();
  for (const w of tokens) freq.set(w, (freq.get(w) || 0) + 1);
  const top = [...freq.entries()].sort((a, b) => b[1] - a[1]).slice(0, Math.max(1, num(topN, 15)));
  const out = ['Word,Count', ...top.map(([w, c]) => `${w},${c}`)].join('\n');
  return { outputText: out, metrics: [{ label: 'Total Words', value: tokens.length }, { label: 'Unique Words', value: freq.size }], downloadFilename: 'word-frequency.csv' };
}

export function sortLinesNatural({ text, mode = 'az' }) {
  const lines = String(text || '').split(/\r?\n/).filter((l) => l.length > 0);
  if (mode === 'za') lines.sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));
  else if (mode === 'len') lines.sort((a, b) => a.length - b.length);
  else lines.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  return { outputText: lines.join('\n'), metrics: [{ label: 'Sorted Lines', value: lines.length }], downloadFilename: 'sorted-lines.txt' };
}

export function wrapLinesPrefixSuffix({ text, prefix = '- ', suffix = '' }) {
  const lines = String(text || '').split(/\r?\n/).map((l) => `${prefix || ''}${l}${suffix || ''}`);
  return { outputText: lines.join('\n'), metrics: [{ label: 'Wrapped Lines', value: lines.length }], downloadFilename: 'wrapped-lines.txt' };
}

export function cleanSmartQuotesWhitespace({ text }) {
  const cleaned = String(text || '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2014/g, '--')
    .replace(/\u00A0/g, ' ')
    .replace(/[ \t]+$/gm, '');
  return { outputText: cleaned, downloadFilename: 'cleaned-text.txt' };
}

export function detectZeroWidthChars({ text, strip = true }) {
  const re = /[\u200B-\u200D\uFEFF\u2060]/g;
  const matches = String(text || '').match(re) || [];
  const out = strip ? String(text || '').replace(re, '') : String(text || '');
  return {
    outputText: out,
    metrics: [{ label: 'Hidden Chars Found', value: matches.length }],
    downloadFilename: 'clean-unicode.txt'
  };
}

export function formatAsciiMarkdownTable({ inputText, style = 'markdown' }) {
  const rows = parseCsvRows(inputText || 'Tool,Status\nPDF Merge,Tested\nCompressor,Tested');
  if (!rows.length) throw new Error('Provide CSV or delimited table rows.');
  const widths = rows[0].map((_, c) => Math.max(...rows.map((r) => String(r[c] || '').length), 3));
  const fmtRow = (r) => `| ${r.map((cell, i) => String(cell || '').padEnd(widths[i], ' ')).join(' | ')} |`;
  const sep = `| ${widths.map((w) => '-'.repeat(w)).join(' | ')} |`;
  const lines = style === 'ascii'
    ? [`+${widths.map((w) => '-'.repeat(w + 2)).join('+')}+`, ...rows.map(fmtRow), `+${widths.map((w) => '-'.repeat(w + 2)).join('+')}+`]
    : [fmtRow(rows[0]), sep, ...rows.slice(1).map(fmtRow)];
  return { outputText: lines.join('\n'), downloadFilename: 'table.md' };
}

export function renderMarkdownPreviewText({ markdown }) {
  const html = markdownToSafeHtml(markdown || '');
  return { outputText: html, downloadFilename: 'rendered.html', metrics: [{ label: 'HTML Chars', value: html.length }] };
}

export function escapeOrStripHtml({ inputText, mode = 'escape' }) {
  const s = String(inputText || '');
  let out;
  if (mode === 'strip') out = s.replace(/<[^>]+>/g, '');
  else if (mode === 'unescape') out = s.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&amp;', '&');
  else out = s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
  return { outputText: out, downloadFilename: mode === 'strip' ? 'plain.txt' : 'escaped.html' };
}

export function inspectUnicodeCodepoints({ text }) {
  const chars = [...String(text || '').slice(0, 120)];
  const rows = chars.map((ch) => ({
    char: ch,
    codePoint: `U+${ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}`,
    utf8Bytes: new TextEncoder().encode(ch).length
  }));
  return { outputText: JSON.stringify(rows, null, 2), metrics: [{ label: 'Characters', value: chars.length }] };
}

export function pickRandomFromList({ itemsText, pickCount = 1 }) {
  const list = String(itemsText || '').split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  if (!list.length) throw new Error('Enter at least one item per line.');
  const arr = [...list];
  const randBuf = new Uint32Array(arr.length);
  crypto.getRandomValues(randBuf);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = randBuf[i] % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  const n = Math.max(1, Math.min(arr.length, Math.floor(num(pickCount, 1))));
  return { outputText: arr.slice(0, n).join('\n'), metrics: [{ label: 'Picked', value: n }] };
}

export function bulkExtractPattern({ text, patternType = 'emails' }) {
  const patterns = {
    emails: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
    urls: /https?:\/\/[^\s"'<>)]+/g,
    ips: /\b(?:\d{1,3}\.){3}\d{1,3}\b/g,
    hashtags: /#[a-zA-Z0-9_]+/g
  };
  const re = patterns[patternType] || patterns.emails;
  const unique = [...new Set(String(text || '').match(re) || [])];
  return { outputText: unique.join('\n'), metrics: [{ label: 'Unique Matches', value: unique.length }], downloadFilename: `${patternType}.txt` };
}

export function caesarCipherTransform({ text, shift = 13 }) {
  const k = ((Math.floor(num(shift, 13)) % 26) + 26) % 26;
  const out = String(text || '').replace(/[a-zA-Z]/g, (c) => {
    const base = c <= 'Z' ? 65 : 97;
    return String.fromCharCode(((c.charCodeAt(0) - base + k) % 26) + base);
  });
  return { outputText: out };
}

export function numberToEnglishWords({ numberInput, system = 'intl' }) {
  const n = Math.floor(Math.abs(num(numberInput, NaN)));
  if (!Number.isFinite(n)) throw new Error('Enter a valid whole number.');
  const ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const below1000 = (x) => {
    const h = Math.floor(x / 100);
    const rem = x % 100;
    const t = rem < 20 ? ONES[rem] : `${TENS[Math.floor(rem / 10)]}${rem % 10 ? ' ' + ONES[rem % 10] : ''}`;
    return `${h ? ONES[h] + ' Hundred' + (t ? ' ' : '') : ''}${t}`;
  };
  const indian = (x) => {
    if (x === 0) return 'Zero';
    const parts = [];
    const cr = Math.floor(x / 10000000);
    const lk = Math.floor((x % 10000000) / 100000);
    const th = Math.floor((x % 100000) / 1000);
    const hd = x % 1000;
    if (cr) parts.push(`${indian(cr)} Crore`);
    if (lk) parts.push(`${below1000(lk)} Lakh`);
    if (th) parts.push(`${below1000(th)} Thousand`);
    if (hd) parts.push(below1000(hd));
    return parts.join(' ');
  };
  const intl = (x) => {
    if (x === 0) return 'Zero';
    const scales = ['', 'Thousand', 'Million', 'Billion', 'Trillion'];
    const parts = [];
    let cur = x;
    let idx = 0;
    while (cur > 0 && idx < scales.length) {
      const c = cur % 1000;
      if (c) parts.unshift(`${below1000(c)}${scales[idx] ? ' ' + scales[idx] : ''}`);
      cur = Math.floor(cur / 1000);
      idx++;
    }
    return parts.join(' ');
  };
  const words = system === 'indian' ? indian(n) : intl(n);
  return { outputText: words, metrics: [{ label: 'Input Value', value: n.toLocaleString() }] };
}

export function buildStatementOfWork({ clientName, projectScope, deliverablesText, outOfScope }) {
  const delivs = String(deliverablesText || '').split('\n').map((s) => s.trim()).filter(Boolean);
  const md = `# Statement of Work — ${clientName || 'Client'}\n\n## Scope\n${projectScope || ''}\n\n## Deliverables\n${delivs.map((d) => `- ${d}`).join('\n')}\n\n## Out of Scope\n${outOfScope || 'Any items not explicitly listed above.'}`;
  return { outputText: md, downloadFilename: 'statement-of-work.md' };
}

export function buildProjectCharter({ title, sponsor, goalsText, risksText, budget }) {
  const md = `# Project Charter: ${title || 'New Initiative'}\n\n- **Sponsor:** ${sponsor || 'TBD'}\n- **Estimated Budget:** ${budget || 'TBD'}\n\n## Objectives\n${goalsText || ''}\n\n## Top Risks & Mitigations\n${risksText || ''}`;
  return { outputText: md, downloadFilename: 'project-charter.md' };
}

export function buildNdaOutline({ partyA, partyB, termYears = 2, governingLaw = 'India' }) {
  const txt = `MUTUAL NON-DISCLOSURE OUTLINE (DRAFT FOR LEGAL REVIEW)\n\nParties: ${partyA || 'Party A'} & ${partyB || 'Party B'}\nTerm: ${termYears} year(s)\nGoverning Law: ${governingLaw}\n\n1. Confidential Information Definition\n2. Non-Use & Standard of Care\n3. Standard Exclusions (Public Domain / Independent Development)\n4. Return or Destruction of Materials`;
  return { outputText: txt, downloadFilename: 'nda-outline.txt' };
}

export function buildIncidentPostmortem({ incidentId, severity = 'SEV-2', timelineText, rootCause, actionsText }) {
  const md = `# Incident Postmortem (${incidentId || 'INC-001'} · ${severity})\n\n## Timeline\n${timelineText || ''}\n\n## Root Cause\n${rootCause || ''}\n\n## Preventative Actions\n${actionsText || ''}`;
  return { outputText: md, downloadFilename: 'postmortem.md' };
}

export function buildVendorOnboardingChecklist({ vendorName, category, taxId, contactEmail }) {
  const md = `# Vendor Onboarding Checklist — ${vendorName || 'Supplier'}\n- Category: ${category || 'Services'}\n- Tax/GST ID: ${taxId || 'Pending'}\n- Contact: ${contactEmail || 'Pending'}\n\n- [ ] Signed MSA / Terms\n- [ ] Tax Registration Verified\n- [ ] Bank Details Confirmed`;
  return { outputText: md, downloadFilename: 'vendor-onboarding.md' };
}

export function buildSlaPolicyDraft({ serviceName, uptimePct = '99.9%', p1Response = '15 mins', supportHours = '24x7' }) {
  const md = `# Service Level Agreement — ${serviceName || 'Platform'}\n\n- **Monthly Uptime Target:** ${uptimePct}\n- **P1 Critical Response:** ${p1Response}\n- **Support Coverage:** ${supportHours}`;
  return { outputText: md, downloadFilename: 'sla-policy.md' };
}

export function buildOkrSheet({ quarter = 'Q4 2026', objective, keyResultsText }) {
  const krs = String(keyResultsText || '').split('\n').map((s) => s.trim()).filter(Boolean);
  const md = `# OKR Sheet (${quarter})\n\n## Objective\n${objective || ''}\n\n## Key Results\n${krs.map((k, i) => `- KR${i + 1}: ${k}`).join('\n')}`;
  return { outputText: md, downloadFilename: 'okrs.md' };
}

export function buildPrdOutline({ featureName, problemStatement, storiesText, acceptanceCriteria }) {
  const md = `# PRD: ${featureName || 'Feature'}\n\n## Problem Statement\n${problemStatement || ''}\n\n## User Stories\n${storiesText || ''}\n\n## Acceptance Criteria\n${acceptanceCriteria || ''}`;
  return { outputText: md, downloadFilename: 'prd.md' };
}

export function buildClientKickoffBrief({ clientName, launchDate, commsChannel, milestoneOne }) {
  const md = `# Client Kickoff Welcome Pack — ${clientName || 'Partner'}\n\n- **Target Launch:** ${launchDate || 'TBD'}\n- **Primary Comms Channel:** ${commsChannel || 'Email + Weekly Sync'}\n- **First Milestone:** ${milestoneOne || 'Discovery Complete'}`;
  return { outputText: md, downloadFilename: 'kickoff-brief.md' };
}

export function buildTimeboxedAgenda({ startTime = '10:00', topicsText }) {
  const lines = String(topicsText || '').split('\n').map((l) => l.trim()).filter(Boolean);
  const [hh, mm] = String(startTime).split(':').map((n) => Number(n) || 0);
  let mins = hh * 60 + mm;
  const rows = lines.map((l) => {
    const m = /^(.*?):(\d+)$/.exec(l);
    const title = m ? m[1].trim() : l;
    const dur = m ? Number(m[2]) : 15;
    const startStr = `${String(Math.floor(mins / 60) % 24).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;
    mins += dur;
    return `- ${startStr} (${dur}m) — ${title}`;
  });
  const endStr = `${String(Math.floor(mins / 60) % 24).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;
  return { outputText: `${rows.join('\n')}\n\nEnds at ${endStr}`, metrics: [{ label: 'Agenda End Time', value: endStr }], downloadFilename: 'meeting-agenda.md' };
}
