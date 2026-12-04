/**
 * Pure Data & File Conversion Engine (Zero DOM dependencies, Worker & Unit-Test Safe).
 */
import { load as yamlLoad, dump as yamlDump } from '../../assets/vendor/js-yaml.esm.js';

const UNSUPPORTED_PROPRIETARY = new Set(['doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx']);

export function parseFileFormatCapability(fromExt, toExt) {
  const from = String(fromExt || '').toLowerCase().replace(/^\./, '');
  const to = String(toExt || '').toLowerCase().replace(/^\./, '');
  if (UNSUPPORTED_PROPRIETARY.has(from) || UNSUPPORTED_PROPRIETARY.has(to)) {
    return {
      supported: false,
      reason: `Lossless offline conversion involving legacy/binary Microsoft Office formats (.${from || to}) is not supported safely inside client-side browser JS without external server conversion. Export your sheet or document as CSV, JSON, HTML, Markdown, or PDF first.`
    };
  }
  return { supported: true, reason: '' };
}

export function parseCsvRows(text, delimiter = ',') {
  const src = String(text || '').replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    const next = src[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field);
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((cell) => cell !== ''));
}

export function serializeCsvRows(rows, delimiter = ',') {
  return rows
    .map((row) =>
      row
        .map((cell) => {
          const s = cell === null || cell === undefined ? '' : String(cell);
          if (s.includes(delimiter) || s.includes('"') || s.includes('\n') || s.includes('\r')) {
            return `"${s.replaceAll('"', '""')}"`;
          }
          return s;
        })
        .join(delimiter)
    )
    .join('\n');
}

export function jsonToCsv(jsonText) {
  const parsed = JSON.parse(String(jsonText || ''));
  const arr = Array.isArray(parsed) ? parsed : [parsed];
  if (arr.length === 0) return '';
  const headers = [...new Set(arr.flatMap((obj) => (obj && typeof obj === 'object' ? Object.keys(obj) : ['value'])))];
  const rows = [
    headers,
    ...arr.map((obj) =>
      headers.map((h) => {
        if (!obj || typeof obj !== 'object') return obj ?? '';
        const v = obj[h];
        return v && typeof v === 'object' ? JSON.stringify(v) : (v ?? '');
      })
    )
  ];
  return serializeCsvRows(rows, ',');
}

export function csvToJson(csvText, delimiter = ',') {
  const rows = parseCsvRows(csvText, delimiter);
  if (rows.length < 2) return JSON.stringify(rows, null, 2);
  const headers = rows[0].map((h, i) => (h.trim() || `col_${i + 1}`));
  const records = rows.slice(1).map((r) => {
    const obj = {};
    headers.forEach((h, i) => {
      obj[h] = r[i] !== undefined ? r[i] : '';
    });
    return obj;
  });
  return JSON.stringify(records, null, 2);
}

export function tsvToCsv(text) {
  return serializeCsvRows(parseCsvRows(text, '\t'), ',');
}

export function csvToTsv(text) {
  return serializeCsvRows(parseCsvRows(text, ','), '\t');
}

export function yamlToJson(text) {
  const obj = yamlLoad(String(text || ''));
  return JSON.stringify(obj ?? null, null, 2);
}

export function jsonToYaml(text) {
  const obj = JSON.parse(String(text || ''));
  return yamlDump(obj, { indent: 2, lineWidth: 100 });
}

function escapeXml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export function jsonToXml(jsonText, rootName = 'root') {
  const data = JSON.parse(String(jsonText || ''));
  function toNode(key, val, depth) {
    const pad = '  '.repeat(depth);
    const tag = String(key).replace(/[^a-zA-Z0-9_-]/g, '_') || 'item';
    if (Array.isArray(val)) {
      return val.map((item) => toNode(tag, item, depth)).join('\n');
    }
    if (val && typeof val === 'object') {
      const children = Object.entries(val).map(([k, v]) => toNode(k, v, depth + 1)).join('\n');
      return `${pad}<${tag}>\n${children}\n${pad}</${tag}>`;
    }
    return `${pad}<${tag}>${escapeXml(val ?? '')}</${tag}>`;
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n${toNode(rootName, data, 0)}`;
}

export function xmlToJson(xmlText) {
  const src = String(xmlText || '').replace(/<\?[\s\S]*?\?>/g, '').replace(/<!--[\s\S]*?-->/g, '').trim();
  const tokens = [];
  const tagRe = /<(\/?)([a-zA-Z_][\w:.-]*)([^>]*)>|([^<]+)/g;
  let m;
  while ((m = tagRe.exec(src)) !== null) {
    if (m[4]) {
      const text = m[4].trim();
      if (text) tokens.push({ type: 'text', text });
    } else {
      const selfClose = m[3].trim().endsWith('/');
      tokens.push({ type: m[1] ? 'close' : 'open', name: m[2], selfClose });
    }
  }
  const root = { _children: {} };
  const stack = [{ node: root, texts: [] }];

  for (const tok of tokens) {
    if (tok.type === 'open') {
      const child = { _children: {} };
      stack.push({ name: tok.name, node: child, texts: [] });
      if (tok.selfClose) {
        const done = stack.pop();
        const parent = stack[stack.length - 1].node;
        const val = '';
        if (done.name in parent._children) {
          parent._children[done.name] = [].concat(parent._children[done.name], val);
        } else {
          parent._children[done.name] = val;
        }
      }
    } else if (tok.type === 'text') {
      stack[stack.length - 1].texts.push(tok.text);
    } else if (tok.type === 'close') {
      const done = stack.pop();
      if (!done || done.name !== tok.name) throw new Error(`Mismatched XML closing tag </${tok.name}>`);
      const parent = stack[stack.length - 1].node;
      const hasChildren = Object.keys(done.node._children).length > 0;
      const val = hasChildren ? done.node._children : done.texts.join(' ');
      if (done.name in parent._children) {
        parent._children[done.name] = [].concat(parent._children[done.name], val);
      } else {
        parent._children[done.name] = val;
      }
    }
  }
  if (stack.length !== 1) throw new Error('Unclosed XML tag detected.');
  return JSON.stringify(root._children, null, 2);
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function markdownToSafeHtml(mdText) {
  const lines = String(mdText || '').split(/\r?\n/);
  const out = [];
  let inList = false;
  let inCode = false;

  const formatInline = (txt) => {
    let s = escapeHtml(txt);
    s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" rel="noopener noreferrer">$1</a>');
    s = s.replace(/\[([^\]]+)\]\(\s*(?:javascript|vbscript|data):[^)]+\)/gi, '$1');
    return s;
  };

  for (const rawLine of lines) {
    if (rawLine.trim().startsWith('```')) {
      if (!inCode) {
        if (inList) { out.push('</ul>'); inList = false; }
        inCode = true;
        out.push('<pre><code>');
      } else {
        inCode = false;
        out.push('</code></pre>');
      }
      continue;
    }
    if (inCode) {
      out.push(escapeHtml(rawLine));
      continue;
    }

    const line = rawLine.trim();
    if (!line) {
      if (inList) { out.push('</ul>'); inList = false; }
      continue;
    }

    const hMatch = /^(#{1,6})\s+(.+)$/.exec(line);
    if (hMatch) {
      if (inList) { out.push('</ul>'); inList = false; }
      const lvl = hMatch[1].length;
      out.push(`<h${lvl}>${formatInline(hMatch[2])}</h${lvl}>`);
      continue;
    }

    const liMatch = /^[-*]\s+(.+)$/.exec(line);
    if (liMatch) {
      if (!inList) { out.push('<ul>'); inList = true; }
      out.push(`<li>${formatInline(liMatch[1])}</li>`);
      continue;
    }

    if (inList) { out.push('</ul>'); inList = false; }
    out.push(`<p>${formatInline(line)}</p>`);
  }
  if (inList) out.push('</ul>');
  if (inCode) out.push('</code></pre>');
  return out.join('\n');
}

export function htmlToMarkdown(htmlText) {
  let s = String(htmlText || '');
  s = s.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '');
  s = s.replace(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi, (_, n, t) => `\n${'#'.repeat(Number(n))} ${t.trim()}\n`);
  s = s.replace(/<strong[^>]*>([\s\S]*?)<\/strong>/gi, '**$1**');
  s = s.replace(/<b[^>]*>([\s\S]*?)<\/b>/gi, '**$1**');
  s = s.replace(/<em[^>]*>([\s\S]*?)<\/em>/gi, '*$1*');
  s = s.replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, '`$1`');
  s = s.replace(/<a[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, '[$2]($1)');
  s = s.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, '- $1\n');
  s = s.replace(/<p[^>]*>([\s\S]*?)<\/p>/gi, '$1\n\n');
  s = s.replace(/<br\s*\/?>/gi, '\n');
  s = s.replace(/<[^>]+>/g, '');
  return s.replace(/\n{3,}/g, '\n\n').trim();
}

export function jsonlToJson(text) {
  const lines = String(text || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  return JSON.stringify(lines.map((l) => JSON.parse(l)), null, 2);
}

export function jsonToJsonl(text) {
  const parsed = JSON.parse(String(text || ''));
  const arr = Array.isArray(parsed) ? parsed : [parsed];
  return arr.map((row) => JSON.stringify(row)).join('\n');
}

export function rowsToSqlInsert({ tableName = 'records', input, inputType = 'csv' }) {
  const safeTable = String(tableName || 'records').replace(/[^a-zA-Z0-9_]/g, '_') || 'records';
  const records = inputType === 'json'
    ? [].concat(JSON.parse(String(input || '[]')))
    : JSON.parse(csvToJson(String(input || '')));
  if (!records.length) return '';
  const cols = Object.keys(records[0]);
  const colList = cols.map((c) => c.replace(/[^a-zA-Z0-9_]/g, '_')).join(', ');
  return records
    .map((r) => {
      const vals = cols.map((c) => {
        const v = r[c];
        if (v === null || v === undefined || v === '') return 'NULL';
        if (typeof v === 'number' && Number.isFinite(v)) return String(v);
        return `'${String(v).replaceAll("'", "''")}'`;
      });
      return `INSERT INTO ${safeTable} (${colList}) VALUES (${vals.join(', ')});`;
    })
    .join('\n');
}

export function buildIcsEvent({ summary, startIso, endIso, location = '', description = '' }) {
  const fmt = (iso) => String(iso || '').replace(/[-:]/g, '').replace(/\.\d+/, '') + (String(iso).includes('Z') ? '' : '00Z').slice(0, 0);
  const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  const clean = (iso) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) throw new Error('Invalid start/end date.');
    return d.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  };
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//EverydayKit//EN',
    'BEGIN:VEVENT',
    `UID:${stamp}@everydaykit.local`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${clean(startIso)}`,
    `DTEND:${clean(endIso || startIso)}`,
    `SUMMARY:${String(summary || 'Event').replace(/\r?\n/g, ' ')}`,
    location ? `LOCATION:${String(location).replace(/\r?\n/g, ' ')}` : null,
    description ? `DESCRIPTION:${String(description).replace(/\r?\n/g, '\\n')}` : null,
    'END:VEVENT',
    'END:VCALENDAR'
  ].filter(Boolean).join('\r\n');
}

export function buildVcard({ fullName, org = '', title = '', phone = '', email = '', website = '' }) {
  return [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${String(fullName || 'Contact').trim()}`,
    org ? `ORG:${org.trim()}` : null,
    title ? `TITLE:${title.trim()}` : null,
    phone ? `TEL;TYPE=WORK,VOICE:${phone.trim()}` : null,
    email ? `EMAIL;TYPE=PREF,INTERNET:${email.trim()}` : null,
    website ? `URL:${website.trim()}` : null,
    'END:VCARD'
  ].filter(Boolean).join('\r\n');
}

export function normalizeLineEndings(text, target = 'lf') {
  const lf = String(text || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  return target === 'crlf' ? lf.replace(/\n/g, '\r\n') : lf;
}

export function manageUtf8Bom(text, mode = 'strip') {
  const clean = String(text || '').replace(/^\uFEFF/, '');
  return mode === 'add' ? `\uFEFF${clean}` : clean;
}

export function splitTextByLines(text, linesPerChunk = 1000) {
  const n = Math.max(1, Math.floor(Number(linesPerChunk) || 1000));
  const lines = String(text || '').split(/\r?\n/);
  const chunks = [];
  for (let i = 0; i < lines.length; i += n) {
    chunks.push(lines.slice(i, i + n).join('\n'));
  }
  return chunks;
}
