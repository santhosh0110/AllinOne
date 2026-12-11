/**
 * Pure Client-Side Logic for Batch 7 Interactive Web, Dev, Writing & Design Tools.
 * Zero DOM dependencies — 100% unit testable and offline-safe.
 */

function cryptoRandomInt(maxExclusive) {
  const cryptoObj = globalThis.crypto;
  if (!cryptoObj || typeof cryptoObj.getRandomValues !== 'function') {
    throw new Error('Web Crypto API is required.');
  }
  const buf = new Uint32Array(1);
  const limit = Math.floor(0x100000000 / maxExclusive) * maxExclusive;
  while (true) {
    cryptoObj.getRandomValues(buf);
    if (buf[0] < limit) return buf[0] % maxExclusive;
  }
}

export function convertCurlToCode(curlCommand) {
  const raw = String(curlCommand || '').replace(/\\\r?\n/g, ' ').trim();
  if (!raw || !/\bcurl\b/i.test(raw)) {
    throw new Error('Paste a valid curl command (starting with "curl ...").');
  }

  // Tokenize respecting single and double quotes
  const tokens = [];
  const re = /'([^']*)'|"((?:\\.|[^"\\])*)"|(\S+)/g;
  let m;
  while ((m = re.exec(raw)) !== null) {
    tokens.push(m[1] ?? (m[2] !== undefined ? m[2].replace(/\\"/g, '"') : m[3]));
  }

  let method = '';
  let url = '';
  const headers = {};
  let body = '';

  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (i === 0 && t.toLowerCase() === 'curl') continue;
    if (t === '-X' || t === '--request') {
      method = String(tokens[++i] || '').toUpperCase();
    } else if (t === '-H' || t === '--header') {
      const hdr = String(tokens[++i] || '');
      const colon = hdr.indexOf(':');
      if (colon > 0) {
        headers[hdr.slice(0, colon).trim()] = hdr.slice(colon + 1).trim();
      }
    } else if (t === '-d' || t === '--data' || t === '--data-raw' || t === '--data-binary') {
      body = String(tokens[++i] || '');
      if (!method) method = 'POST';
    } else if (/^https?:\/\//i.test(t) && !url) {
      url = t;
    } else if (!t.startsWith('-') && !url && t.includes('.')) {
      url = `https://${t}`;
    }
  }

  if (!url) throw new Error('Could not detect a target http/https URL in the curl command.');
  if (!method) method = body ? 'POST' : 'GET';

  const fetchOpts = { method };
  if (Object.keys(headers).length > 0) fetchOpts.headers = headers;
  let bodyLine = '';
  if (body) {
    try {
      const parsed = JSON.parse(body);
      bodyLine = `,\n  body: JSON.stringify(${JSON.stringify(parsed, null, 2).replace(/\n/g, '\n  ')})`;
    } catch {
      bodyLine = `,\n  body: ${JSON.stringify(body)}`;
    }
  }

  const hdrJson = Object.keys(headers).length > 0 ? `,\n  headers: ${JSON.stringify(headers, null, 2).replace(/\n/g, '\n  ')}` : '';
  const fetchCode = `const response = await fetch(${JSON.stringify(url)}, {\n  method: ${JSON.stringify(method)}${hdrJson}${bodyLine}\n});\nconst data = await response.json();\nconsole.log(data);`;

  const pyHeaders = Object.keys(headers).length > 0 ? `headers = ${JSON.stringify(headers, null, 2)}\n` : '';
  const pyDataArg = body ? `, data=${JSON.stringify(body)}` : '';
  const pyHdrArg = Object.keys(headers).length > 0 ? ', headers=headers' : '';
  const pythonCode = `import requests\n\nurl = ${JSON.stringify(url)}\n${pyHeaders}res = requests.${method.toLowerCase()}(url${pyHdrArg}${pyDataArg})\nprint(res.status_code, res.text)`;

  return { method, url, headers, body, fetchCode, pythonCode };
}

const SAMPLE_FIRST = ['Aarav', 'Maya', 'Liam', 'Nora', 'Rohan', 'Elena', 'Kenji', 'Zara', 'Owen', 'Priya'];
const SAMPLE_LAST = ['Sharma', 'Lin', 'Patel', 'Kovacs', 'Silva', 'Nair', 'Rossi', 'Kim', 'Bennett', 'Iyer'];
const SAMPLE_CITIES = ['Bengaluru', 'Austin', 'London', 'Singapore', 'Toronto', 'Berlin', 'Tokyo', 'Sydney'];
const SAMPLE_STATUS = ['active', 'pending', 'verified', 'archived'];

export function generateSqlSeedData({
  tableName = 'users',
  columnsText = 'id:uuid\nfull_name:name\nemail:email\ncity:city\nstatus:status\nscore:int\ncreated_at:date',
  rowCount = 5
} = {}) {
  const cleanTable = String(tableName || 'users').replace(/[^a-zA-Z0-9_]/g, '') || 'users';
  const count = Math.max(1, Math.min(50, Math.floor(Number(rowCount) || 5)));
  const colDefs = String(columnsText || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [name, kind = 'text'] = line.split(':').map((s) => s.trim());
      return { name: name.replace(/[^a-zA-Z0-9_]/g, '') || 'col', kind: kind.toLowerCase() };
    });

  if (colDefs.length === 0) throw new Error('Define at least one column (name:type).');

  const jsonRows = [];
  const valueTuples = [];

  for (let i = 0; i < count; i++) {
    const first = SAMPLE_FIRST[cryptoRandomInt(SAMPLE_FIRST.length)];
    const last = SAMPLE_LAST[cryptoRandomInt(SAMPLE_LAST.length)];
    const rowObj = {};
    const sqlVals = [];

    for (const col of colDefs) {
      let val;
      if (col.kind === 'uuid') {
        const hex = Array.from({ length: 8 }, () => cryptoRandomInt(65536).toString(16).padStart(4, '0')).join('');
        val = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-8${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
      } else if (col.kind === 'name') {
        val = `${first} ${last}`;
      } else if (col.kind === 'email') {
        val = `${first.toLowerCase()}.${last.toLowerCase()}${10 + i}@example.com`;
      } else if (col.kind === 'city') {
        val = SAMPLE_CITIES[cryptoRandomInt(SAMPLE_CITIES.length)];
      } else if (col.kind === 'status') {
        val = SAMPLE_STATUS[cryptoRandomInt(SAMPLE_STATUS.length)];
      } else if (col.kind === 'int' || col.kind === 'number') {
        val = 10 + cryptoRandomInt(990);
      } else if (col.kind === 'bool' || col.kind === 'boolean') {
        val = cryptoRandomInt(2) === 1;
      } else if (col.kind === 'date') {
        const day = String(1 + cryptoRandomInt(28)).padStart(2, '0');
        val = `2026-12-${day}`;
      } else {
        val = `${col.name}_${i + 1}`;
      }

      rowObj[col.name] = val;
      if (typeof val === 'number' || typeof val === 'boolean') {
        sqlVals.push(String(val));
      } else {
        sqlVals.push(`'${String(val).replace(/'/g, "''")}'`);
      }
    }
    jsonRows.push(rowObj);
    valueTuples.push(`  (${sqlVals.join(', ')})`);
  }

  const colsSql = colDefs.map((c) => c.name).join(', ');
  const sql = `INSERT INTO ${cleanTable} (${colsSql})\nVALUES\n${valueTuples.join(',\n')};`;
  return { tableName: cleanTable, rowCount: count, columns: colDefs, jsonRows, sql };
}

export function computeCssFluidClamp({
  minPx = 16,
  maxPx = 36,
  minVw = 360,
  maxVw = 1280,
  rootFontPx = 16
} = {}) {
  const y1 = Number(minPx);
  const y2 = Number(maxPx);
  const x1 = Number(minVw);
  const x2 = Number(maxVw);
  const rootPx = Math.max(8, Number(rootFontPx) || 16);

  if (![y1, y2, x1, x2].every(Number.isFinite) || x2 <= x1 || y1 <= 0 || y2 < y1) {
    throw new Error('Ensure maxVw > minVw, minPx > 0, and maxPx >= minPx.');
  }

  const slope = (y2 - y1) / (x2 - x1);
  const interceptPx = y1 - slope * x1;
  const minRem = Number((y1 / rootPx).toFixed(4));
  const maxRem = Number((y2 / rootPx).toFixed(4));
  const slopeVw = Number((slope * 100).toFixed(4));
  const interceptRem = Number((interceptPx / rootPx).toFixed(4));
  const sign = interceptRem >= 0 ? '+' : '-';
  const preferred = `${Math.abs(interceptRem)}rem ${sign} ${slopeVw}vw`;
  const clampCss = `clamp(${minRem}rem, ${interceptRem >= 0 ? preferred : `${slopeVw}vw - ${Math.abs(interceptRem)}rem`}, ${maxRem}rem)`;

  const viewports = [320, 375, 768, 1024, 1280, 1440];
  const previewSamples = viewports.map((vw) => {
    const raw = interceptPx + slope * vw;
    const clamped = Math.max(y1, Math.min(y2, raw));
    return { vw, px: Number(clamped.toFixed(2)) };
  });

  return { clampCss, minRem, maxRem, slopeVw, interceptRem, previewSamples };
}

function parseHexToRgbObj(hex) {
  const clean = String(hex || '').trim().replace(/^#/, '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) {
    throw new Error(`Invalid hex color "${hex}". Use #RRGGBB format.`);
  }
  const n = parseInt(full, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, hex: `#${full.toUpperCase()}` };
}

function rgbObjToHex({ r, g, b }) {
  return `#${[r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}

function applyCvdMatrix(rgb, m) {
  return rgbObjToHex({
    r: rgb.r * m[0] + rgb.g * m[1] + rgb.b * m[2],
    g: rgb.r * m[3] + rgb.g * m[4] + rgb.b * m[5],
    b: rgb.r * m[6] + rgb.g * m[7] + rgb.b * m[8]
  });
}

// Color vision deficiency simulation matrices
const CVD_MATRICES = {
  deuteranopia: [0.625, 0.375, 0, 0.7, 0.3, 0, 0, 0.3, 0.7],
  protanopia: [0.567, 0.433, 0, 0.558, 0.442, 0, 0, 0.242, 0.758],
  tritanopia: [0.95, 0.05, 0, 0, 0.433, 0.567, 0, 0.475, 0.525],
  achromatopsia: [0.299, 0.587, 0.114, 0.299, 0.587, 0.114, 0.299, 0.587, 0.114]
};

export function simulateColorBlindnessPalette(hexListInput) {
  const list = Array.isArray(hexListInput)
    ? hexListInput
    : String(hexListInput || '').split(/[\s,;]+/).map((s) => s.trim()).filter(Boolean);
  if (list.length === 0) throw new Error('Enter at least one hex color (e.g. #4F46E5, #10B981, #EF4444).');
  return list.slice(0, 8).map((raw) => {
    const rgb = parseHexToRgbObj(raw);
    return {
      hex: rgb.hex,
      deuteranopia: applyCvdMatrix(rgb, CVD_MATRICES.deuteranopia),
      protanopia: applyCvdMatrix(rgb, CVD_MATRICES.protanopia),
      tritanopia: applyCvdMatrix(rgb, CVD_MATRICES.tritanopia),
      achromatopsia: applyCvdMatrix(rgb, CVD_MATRICES.achromatopsia)
    };
  });
}

export function buildMermaidFlowchart({
  direction = 'TD',
  edgesText = 'User Visits -> Pick Tool\nPick Tool -> Run Locally\nRun Locally -> Export Clean PDF\nPick Tool -> Save Favorite'
} = {}) {
  const dir = ['TD', 'LR', 'BT', 'RL'].includes(direction) ? direction : 'TD';
  const lines = String(edgesText || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) throw new Error('Add at least one flow connection (e.g. Start -> Finish).');

  const nodes = new Map();
  let nextId = 1;
  const getId = (label) => {
    const clean = label.trim();
    if (!nodes.has(clean)) nodes.set(clean, `N${nextId++}`);
    return nodes.get(clean);
  };

  const edgeLines = [];
  for (const line of lines) {
    const match = /^(.+?)\s*-+>?\s*(?:\|([^|]+)\|\s*)?(.+)$/.exec(line);
    if (!match) {
      const nid = getId(line);
      edgeLines.push(`  ${nid}["${line.replace(/"/g, "'")}"]`);
      continue;
    }
    const fromLabel = match[1].trim();
    const edgeLabel = (match[2] || '').trim();
    const toLabel = match[3].trim();
    const fromId = getId(fromLabel);
    const toId = getId(toLabel);
    const fromNode = `${fromId}["${fromLabel.replace(/"/g, "'")}"]`;
    const toNode = `${toId}["${toLabel.replace(/"/g, "'")}"]`;
    if (edgeLabel) {
      edgeLines.push(`  ${fromNode} -->|${edgeLabel}| ${toNode}`);
    } else {
      edgeLines.push(`  ${fromNode} --> ${toNode}`);
    }
  }

  const mermaid = `flowchart ${dir}\n${edgeLines.join('\n')}`;
  return { direction: dir, nodeCount: nodes.size, edgeCount: edgeLines.length, mermaid };
}

function countWordSyllables(word) {
  const clean = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!clean) return 0;
  if (clean.length <= 3) return 1;
  const trimmed = clean.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  const groups = trimmed.match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups ? groups.length : 1);
}

export function analyzeReadabilityScores(text) {
  const raw = String(text || '').trim();
  if (!raw) throw new Error('Enter prose text to analyze readability.');

  const words = raw.split(/\s+/).filter(Boolean);
  const sentences = raw.split(/[.!?]+(?:\s|$)/).map((s) => s.trim()).filter(Boolean);
  const sCount = Math.max(1, sentences.length);
  const wCount = Math.max(1, words.length);
  const syllables = words.reduce((acc, w) => acc + countWordSyllables(w), 0);

  const avgSentenceLen = wCount / sCount;
  const avgSyllablesPerWord = syllables / wCount;
  const fleschReadingEase = Number((206.835 - 1.015 * avgSentenceLen - 84.6 * avgSyllablesPerWord).toFixed(1));
  const fkGradeLevel = Number(Math.max(0, 0.39 * avgSentenceLen + 11.8 * avgSyllablesPerWord - 15.59).toFixed(1));

  let readingLevelBand = 'Standard Plain English';
  if (fleschReadingEase >= 80) readingLevelBand = 'Very Easy (Conversational)';
  else if (fleschReadingEase >= 65) readingLevelBand = 'Plain & Clear';
  else if (fleschReadingEase >= 50) readingLevelBand = 'Fairly Difficult (Technical)';
  else readingLevelBand = 'Academic / Dense';

  const longSentences = sentences.filter((s) => s.split(/\s+/).filter(Boolean).length >= 22);

  return {
    words: words.length,
    sentences: sentences.length,
    syllables,
    avgSentenceLen: Number(avgSentenceLen.toFixed(1)),
    fleschReadingEase,
    fkGradeLevel,
    readingLevelBand,
    longSentenceCount: longSentences.length
  };
}

function inferJsonSchemaNode(val) {
  if (val === null) return { type: 'null' };
  if (Array.isArray(val)) {
    if (val.length === 0) return { type: 'array', items: {} };
    return { type: 'array', items: inferJsonSchemaNode(val[0]) };
  }
  const t = typeof val;
  if (t === 'number') return { type: Number.isInteger(val) ? 'integer' : 'number' };
  if (t === 'boolean') return { type: 'boolean' };
  if (t === 'string') {
    if (/^\d{4}-\d{2}-\d{2}T/.test(val)) return { type: 'string', format: 'date-time' };
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) return { type: 'string', format: 'email' };
    if (/^https?:\/\//.test(val)) return { type: 'string', format: 'uri' };
    return { type: 'string' };
  }
  if (t === 'object') {
    const properties = {};
    const required = Object.keys(val);
    for (const key of required) {
      properties[key] = inferJsonSchemaNode(val[key]);
    }
    return { type: 'object', properties, required };
  }
  return {};
}

export function generateJsonSchemaDraft(jsonText, title = 'GeneratedPayload') {
  let parsed;
  try {
    parsed = JSON.parse(String(jsonText || ''));
  } catch (err) {
    throw new Error(`Invalid JSON payload: ${err.message}`);
  }
  const rootSchema = {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    title: String(title || 'GeneratedPayload').trim() || 'GeneratedPayload',
    ...inferJsonSchemaNode(parsed)
  };
  return JSON.stringify(rootSchema, null, 2);
}

export function buildOpenApiEndpointYaml({
  path = '/v1/invoices',
  method = 'POST',
  summary = 'Create billing invoice',
  tag = 'Billing',
  queryParamsText = 'currency:string:Optional ISO currency code',
  sampleBodyJson = '{"customerName":"Apex Ltd","total":4900}'
} = {}) {
  const cleanPath = String(path || '/').startsWith('/') ? String(path).trim() : `/${String(path).trim()}`;
  const cleanMethod = ['get', 'post', 'put', 'patch', 'delete'].includes(String(method).toLowerCase())
    ? String(method).toLowerCase()
    : 'get';

  const paramLines = String(queryParamsText || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const [name, pType = 'string', desc = 'Query parameter'] = l.split(':').map((s) => s.trim());
      return `        - name: ${name}\n          in: query\n          required: false\n          description: ${desc}\n          schema:\n            type: ${pType}`;
    });

  let propsBlock = '';
  if (sampleBodyJson && String(sampleBodyJson).trim() && ['post', 'put', 'patch'].includes(cleanMethod)) {
    try {
      const bodyObj = JSON.parse(sampleBodyJson);
      if (bodyObj && typeof bodyObj === 'object' && !Array.isArray(bodyObj)) {
        const props = Object.entries(bodyObj).map(([k, v]) => {
          const jt = typeof v === 'number' ? (Number.isInteger(v) ? 'integer' : 'number') : typeof v === 'boolean' ? 'boolean' : Array.isArray(v) ? 'array' : 'string';
          return `                ${k}:\n                  type: ${jt}`;
        });
        propsBlock = `\n      requestBody:\n        required: true\n        content:\n          application/json:\n            schema:\n              type: object\n              properties:\n${props.join('\n')}`;
      }
    } catch {
      throw new Error('Sample Request Body must be valid JSON when provided.');
    }
  }

  const paramsBlock = paramLines.length > 0 ? `\n      parameters:\n${paramLines.join('\n')}` : '';
  return `openapi: 3.1.0\ninfo:\n  title: API Specification\n  version: 1.0.0\npaths:\n  ${cleanPath}:\n    ${cleanMethod}:\n      tags:\n        - ${tag || 'Default'}\n      summary: ${summary || 'Endpoint operation'}${paramsBlock}${propsBlock}\n      responses:\n        '200':\n          description: Successful response`;
}
