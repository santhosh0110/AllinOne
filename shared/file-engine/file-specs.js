import JSZip from '../../assets/vendor/jszip.esm.js';
import { mountFileWorkspace } from './file-workspace.js';
import { formatFileSize } from './file-engine.js';
import {
  parseFileFormatCapability,
  jsonToCsv,
  csvToJson,
  tsvToCsv,
  csvToTsv,
  yamlToJson,
  jsonToYaml,
  jsonToXml,
  xmlToJson,
  markdownToSafeHtml,
  htmlToMarkdown,
  jsonlToJson,
  jsonToJsonl,
  rowsToSqlInsert,
  buildIcsEvent,
  buildVcard,
  normalizeLineEndings,
  manageUtf8Bom,
  splitTextByLines,
  parseCsvRows,
  serializeCsvRows
} from './conversion-engine.js';

async function shaHex(bytes, algo = 'SHA-256') {
  const hash = await crypto.subtle.digest(algo, bytes);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function textBlob(txt, mime = 'text/plain;charset=utf-8') {
  return new Blob([txt], { type: mime });
}

function getSourceText(items, opts, field = 'textInput') {
  if (items && items.length > 0) {
    return new TextDecoder('utf-8').decode(items[0].bytes);
  }
  return String(opts[field] || '');
}

export const FILE_TOOL_SPECS = {
  // File Conversion (14)
  'json-to-csv-converter': {
    accept: '.json,application/json',
    allowedTypes: ['json', 'text'],
    autoFillTextField: 'textInput',
    outputExt: 'csv',
    fields: [{ name: 'textInput', label: 'JSON Array Input (or upload .json)', type: 'textarea', fullWidth: true, defaultValue: '[{"id":1,"name":"Laptop","price":899},{"id":2,"name":"Monitor","price":249}]' }],
    execute: async ({ items, options, runWorker }) => {
      const txt = getSourceText(items, options);
      const out = typeof Worker !== 'undefined' ? await runWorker('jsonToCsv', { text: txt }) : jsonToCsv(txt);
      return { blob: textBlob(out, 'text/csv;charset=utf-8'), filename: 'converted.csv', previewText: out, summaryStats: [{ label: 'Output Size', value: formatFileSize(out.length) }] };
    }
  },
  'yaml-to-json-file-converter': {
    accept: '.yml,.yaml,.json,text/yaml,application/json',
    allowedTypes: ['text', 'json'],
    autoFillTextField: 'textInput',
    outputExt: 'json',
    fields: [
      { name: 'direction', label: 'Direction', type: 'select', defaultValue: 'yaml2json', options: [{ value: 'yaml2json', label: 'YAML -> JSON' }, { value: 'json2yaml', label: 'JSON -> YAML' }] },
      { name: 'textInput', label: 'YAML / JSON Content', type: 'textarea', fullWidth: true, defaultValue: 'name: EverydayKit\nversion: 2.0\nfree: true' }
    ],
    execute: async ({ items, options, runWorker }) => {
      const txt = getSourceText(items, options);
      const op = options.direction === 'json2yaml' ? 'jsonToYaml' : 'yamlToJson';
      const out = typeof Worker !== 'undefined' ? await runWorker(op, { text: txt }) : (op === 'jsonToYaml' ? jsonToYaml(txt) : yamlToJson(txt));
      const ext = op === 'json2yaml' ? 'yaml' : 'json';
      return { blob: textBlob(out), filename: `converted.${ext}`, previewText: out };
    }
  },
  'xml-to-json-converter': {
    accept: '.xml,text/xml,application/xml',
    allowedTypes: ['xml', 'text'],
    autoFillTextField: 'textInput',
    outputExt: 'json',
    fields: [{ name: 'textInput', label: 'XML Input', type: 'textarea', fullWidth: true, defaultValue: '<catalog><item><id>101</id><title>Notebook</title></item></catalog>' }],
    execute: async ({ items, options, runWorker }) => {
      const txt = getSourceText(items, options);
      const out = typeof Worker !== 'undefined' ? await runWorker('xmlToJson', { text: txt }) : xmlToJson(txt);
      return { blob: textBlob(out, 'application/json;charset=utf-8'), filename: 'converted.json', previewText: out };
    }
  },
  'json-to-xml-converter': {
    accept: '.json,application/json',
    allowedTypes: ['json', 'text'],
    autoFillTextField: 'textInput',
    outputExt: 'xml',
    fields: [
      { name: 'rootName', label: 'Root XML Tag', type: 'text', defaultValue: 'root' },
      { name: 'textInput', label: 'JSON Input', type: 'textarea', fullWidth: true, defaultValue: '{"project":{"name":"EverydayKit","tools":1400}}' }
    ],
    execute: async ({ items, options, runWorker }) => {
      const txt = getSourceText(items, options);
      const out = typeof Worker !== 'undefined' ? await runWorker('jsonToXml', { text: txt, rootName: options.rootName }) : jsonToXml(txt, options.rootName);
      return { blob: textBlob(out, 'application/xml;charset=utf-8'), filename: 'converted.xml', previewText: out };
    }
  },
  'tsv-csv-converter': {
    accept: '.tsv,.csv,.txt',
    allowedTypes: ['text'],
    autoFillTextField: 'textInput',
    outputExt: 'csv',
    fields: [
      { name: 'direction', label: 'Conversion Mode', type: 'select', defaultValue: 'tsv2csv', options: [{ value: 'tsv2csv', label: 'TSV (Tab) -> CSV (Comma)' }, { value: 'csv2tsv', label: 'CSV (Comma) -> TSV (Tab)' }] },
      { name: 'textInput', label: 'Spreadsheet Text', type: 'textarea', fullWidth: true, defaultValue: 'Name\tCity\tRole\nAsha\tPune\tDesigner' }
    ],
    execute: async ({ items, options, runWorker }) => {
      const txt = getSourceText(items, options);
      const op = options.direction === 'csv2tsv' ? 'csvToTsv' : 'tsvToCsv';
      const out = typeof Worker !== 'undefined' ? await runWorker(op, { text: txt }) : (op === 'csvToTsv' ? csvToTsv(txt) : tsvToCsv(txt));
      return { blob: textBlob(out), filename: op === 'csvToTsv' ? 'converted.tsv' : 'converted.csv', previewText: out };
    }
  },
  'markdown-to-html-converter': {
    accept: '.md,.markdown,.txt',
    allowedTypes: ['text'],
    autoFillTextField: 'textInput',
    outputExt: 'html',
    fields: [{ name: 'textInput', label: 'Markdown Input', type: 'textarea', fullWidth: true, defaultValue: '# Project Notes\n\n- Zero server uploads\n- **Fast** conversion' }],
    execute: async ({ items, options, runWorker }) => {
      const txt = getSourceText(items, options);
      const out = typeof Worker !== 'undefined' ? await runWorker('markdownToHtml', { text: txt }) : markdownToSafeHtml(txt);
      return { blob: textBlob(out, 'text/html;charset=utf-8'), filename: 'document.html', previewText: out };
    }
  },
  'html-to-markdown-converter': {
    accept: '.html,.htm',
    allowedTypes: ['html', 'xml', 'text'],
    autoFillTextField: 'textInput',
    outputExt: 'md',
    fields: [{ name: 'textInput', label: 'HTML Input', type: 'textarea', fullWidth: true, defaultValue: '<h1>Guide</h1><p>This runs <strong>100% locally</strong>.</p>' }],
    execute: async ({ items, options, runWorker }) => {
      const txt = getSourceText(items, options);
      const out = typeof Worker !== 'undefined' ? await runWorker('htmlToMarkdown', { text: txt }) : htmlToMarkdown(txt);
      return { blob: textBlob(out, 'text/markdown;charset=utf-8'), filename: 'document.md', previewText: out };
    }
  },
  'jsonl-ndjson-converter': {
    accept: '.jsonl,.ndjson,.json',
    allowedTypes: ['jsonl', 'json', 'text'],
    autoFillTextField: 'textInput',
    outputExt: 'json',
    fields: [
      { name: 'direction', label: 'Direction', type: 'select', defaultValue: 'jsonl2json', options: [{ value: 'jsonl2json', label: 'JSONL / NDJSON -> JSON Array' }, { value: 'json2jsonl', label: 'JSON Array -> JSONL / NDJSON' }] },
      { name: 'textInput', label: 'Records Input', type: 'textarea', fullWidth: true, defaultValue: '{"event":"open"}\n{"event":"convert"}' }
    ],
    execute: async ({ items, options, runWorker }) => {
      const txt = getSourceText(items, options);
      const op = options.direction === 'json2jsonl' ? 'jsonToJsonl' : 'jsonlToJson';
      const out = typeof Worker !== 'undefined' ? await runWorker(op, { text: txt }) : (op === 'jsonToJsonl' ? jsonToJsonl(txt) : jsonlToJson(txt));
      return { blob: textBlob(out), filename: op === 'jsonToJsonl' ? 'records.jsonl' : 'records.json', previewText: out };
    }
  },
  'sql-insert-converter': {
    accept: '.csv,.json',
    allowedTypes: ['json', 'text'],
    autoFillTextField: 'textInput',
    outputExt: 'sql',
    fields: [
      { name: 'tableName', label: 'SQL Table Name', type: 'text', defaultValue: 'products' },
      { name: 'inputType', label: 'Input Format', type: 'select', defaultValue: 'csv', options: [{ value: 'csv', label: 'CSV' }, { value: 'json', label: 'JSON Array' }] },
      { name: 'textInput', label: 'Input Rows', type: 'textarea', fullWidth: true, defaultValue: 'id,name,price\n1,Keyboard,49\n2,Mouse,29' }
    ],
    execute: async ({ items, options, runWorker }) => {
      const txt = getSourceText(items, options);
      const payload = { tableName: options.tableName, input: txt, inputType: options.inputType };
      const out = typeof Worker !== 'undefined' ? await runWorker('rowsToSql', payload) : rowsToSqlInsert(payload);
      return { blob: textBlob(out), filename: `${options.tableName || 'export'}.sql`, previewText: out };
    }
  },
  'ics-calendar-event-converter': {
    hideUpload: true,
    outputExt: 'ics',
    fields: [
      { name: 'summary', label: 'Event Title', type: 'text', defaultValue: 'EverydayKit Sprint Review' },
      { name: 'startIso', label: 'Start Date & Time (ISO)', type: 'text', defaultValue: '2026-12-15T10:00:00Z' },
      { name: 'endIso', label: 'End Date & Time (ISO)', type: 'text', defaultValue: '2026-12-15T11:00:00Z' },
      { name: 'location', label: 'Location / Video Link', type: 'text', defaultValue: 'Remote' },
      { name: 'description', label: 'Notes', type: 'textarea', fullWidth: true, defaultValue: 'Quarterly review agenda' }
    ],
    execute: async ({ options }) => {
      const ics = buildIcsEvent(options);
      return { blob: textBlob(ics, 'text/calendar;charset=utf-8'), filename: 'event.ics', previewText: ics };
    }
  },
  'vcf-vcard-contact-converter': {
    hideUpload: true,
    outputExt: 'vcf',
    fields: [
      { name: 'fullName', label: 'Full Name', type: 'text', defaultValue: 'Ananya Krishnan' },
      { name: 'org', label: 'Organization', type: 'text', defaultValue: 'Apex Studio' },
      { name: 'title', label: 'Job Title', type: 'text', defaultValue: 'Product Lead' },
      { name: 'phone', label: 'Phone', type: 'text', defaultValue: '+91 98450 11223' },
      { name: 'email', label: 'Email', type: 'text', defaultValue: 'ananya@apex.example' },
      { name: 'website', label: 'Website', type: 'text', defaultValue: 'https://apex.example' }
    ],
    execute: async ({ options }) => {
      const vcf = buildVcard(options);
      return { blob: textBlob(vcf, 'text/vcard;charset=utf-8'), filename: 'contact.vcf', previewText: vcf };
    }
  },
  'zip-archive-creator': {
    multiple: true,
    requireUpload: true,
    outputExt: 'zip',
    processLabel: 'Create ZIP Archive',
    execute: async ({ items }) => {
      const zip = new JSZip();
      let totalIn = 0;
      for (const it of items) {
        totalIn += it.bytes.byteLength;
        zip.file(it.file.name, it.bytes);
      }
      const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
      return {
        blob,
        filename: 'everydaykit-bundle.zip',
        summaryStats: [
          { label: 'Files Packaged', value: items.length },
          { label: 'Original Total', value: formatFileSize(totalIn) },
          { label: 'ZIP Size', value: formatFileSize(blob.size) }
        ]
      };
    }
  },
  'zip-archive-extractor': {
    accept: '.zip,application/zip',
    allowedTypes: ['zip'],
    requireUpload: true,
    outputExt: 'any',
    processLabel: 'Inspect & Extract ZIP',
    execute: async ({ items }) => {
      const zip = await JSZip.loadAsync(items[0].bytes);
      const entries = [];
      for (const [name, obj] of Object.entries(zip.files)) {
        if (obj.dir) continue;
        const u8 = await obj.async('uint8array');
        entries.push({ name: name.split('/').pop() || name, path: name, blob: new Blob([u8]), size: u8.byteLength });
      }
      return {
        downloadList: entries.slice(0, 50),
        previewText: entries.map((e) => `${e.path} (${formatFileSize(e.size)})`).join('\n'),
        summaryStats: [{ label: 'Archived Files', value: entries.length }]
      };
    }
  },
  'base64-file-data-uri-converter': {
    accept: '*/*',
    outputExt: 'txt',
    fields: [
      { name: 'mode', label: 'Mode', type: 'select', defaultValue: 'encode', options: [{ value: 'encode', label: 'File -> Base64 Data URI' }, { value: 'decode', label: 'Base64 / Data URI -> File Download' }] },
      { name: 'textInput', label: 'Base64 String or Data URI (for Decode)', type: 'textarea', fullWidth: true, defaultValue: '' },
      { name: 'decodeFilename', label: 'Download Filename (when decoding)', type: 'text', defaultValue: 'decoded-file.bin' }
    ],
    execute: async ({ items, options }) => {
      if (options.mode === 'decode') {
        const raw = String(options.textInput || '').trim();
        if (!raw) throw new Error('Paste a Base64 string or Data URI to decode.');
        let mime = 'application/octet-stream';
        let b64 = raw;
        const m = /^data:([^;]+);base64,(.*)$/s.exec(raw);
        if (m) {
          mime = m[1];
          b64 = m[2];
        }
        const bin = atob(b64.replace(/\s+/g, ''));
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return {
          blob: new Blob([bytes], { type: mime }),
          filename: options.decodeFilename || 'decoded.bin',
          summaryStats: [{ label: 'Decoded Size', value: formatFileSize(bytes.byteLength) }, { label: 'MIME', value: mime }]
        };
      }
      if (!items || items.length === 0) throw new Error('Upload a file to encode to Base64.');
      const bytes = items[0].bytes;
      let binary = '';
      for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
      const dataUri = `data:${items[0].file.type || 'application/octet-stream'};base64,${btoa(binary)}`;
      return {
        blob: textBlob(dataUri),
        filename: `${items[0].file.name}.b64.txt`,
        previewText: dataUri,
        summaryStats: [{ label: 'Original Size', value: formatFileSize(bytes.byteLength) }, { label: 'Encoded Length', value: `${dataUri.length} chars` }]
      };
    }
  },

  // File Management & Spreadsheet Upload Tools
  'batch-file-renamer-planner': {
    multiple: true,
    requireUpload: true,
    outputExt: 'txt',
    fields: [
      { name: 'prefix', label: 'Prefix', type: 'text', defaultValue: 'asset-' },
      { name: 'find', label: 'Replace Text', type: 'text', defaultValue: ' ' },
      { name: 'replaceWith', label: 'With', type: 'text', defaultValue: '-' },
      { name: 'lowercase', label: 'Force Lowercase', type: 'checkbox', defaultValue: true }
    ],
    execute: async ({ items, options }) => {
      const plan = items.map((it, i) => {
        let next = it.file.name;
        if (options.find) next = next.replaceAll(options.find, options.replaceWith || '');
        if (options.lowercase) next = next.toLowerCase();
        next = `${options.prefix || ''}${String(i + 1).padStart(2, '0')}-${next}`;
        return { oldName: it.file.name, newName: next };
      });
      const psScript = plan.map((p) => `Rename-Item -LiteralPath "${p.oldName}" -NewName "${p.newName}"`).join('\n');
      return {
        blob: textBlob(psScript),
        filename: 'rename-plan.ps1',
        previewText: plan.map((p) => `${p.oldName}  ->  ${p.newName}`).join('\n'),
        summaryStats: [{ label: 'Files Planned', value: plan.length }]
      };
    }
  },
  'file-checksum-verifier': {
    multiple: true,
    requireUpload: true,
    fields: [{ name: 'expected', label: 'Expected Hash (optional compare)', type: 'text', fullWidth: true, defaultValue: '' }],
    execute: async ({ items, options }) => {
      const results = [];
      for (const it of items) {
        const s256 = await shaHex(it.bytes, 'SHA-256');
        const s512 = await shaHex(it.bytes, 'SHA-512');
        const match = options.expected.trim() ? options.expected.trim().toLowerCase() === s256 : null;
        results.push({ file: it.file.name, size: formatFileSize(it.bytes.byteLength), sha256: s256, sha512: s512, matchesExpected: match });
      }
      return {
        previewText: JSON.stringify(results, null, 2),
        summaryStats: [
          { label: 'Files Hashed', value: results.length },
          { label: 'Checksum Match', value: results[0].matchesExpected === null ? 'Not Checked' : (results[0].matchesExpected ? 'MATCH' : 'MISMATCH') }
        ]
      };
    }
  },
  'file-signature-magic-inspector': {
    multiple: true,
    requireUpload: true,
    execute: async ({ items }) => {
      const capCheck = parseFileFormatCapability(items[0].signature.extension, 'txt');
      const report = items.map((it) => {
        const hexHead = [...it.bytes.slice(0, 12)].map((b) => b.toString(16).padStart(2, '0')).join(' ');
        return {
          name: it.file.name,
          size: formatFileSize(it.bytes.byteLength),
          declaredExt: it.signature.extension || 'none',
          detectedSignature: it.signature.detectedType,
          mime: it.signature.mime,
          leadingHex: hexHead,
          proprietaryNote: !capCheck.supported ? capCheck.reason : undefined
        };
      });
      return {
        previewText: JSON.stringify(report, null, 2),
        summaryStats: [{ label: 'Detected Type', value: report[0].detectedSignature.toUpperCase() }, { label: 'Files Checked', value: report.length }]
      };
    }
  },
  'line-ending-lf-crlf-converter': {
    accept: '.txt,.md,.js,.css,.csv,.json',
    allowedTypes: ['text'],
    autoFillTextField: 'textInput',
    fields: [
      { name: 'target', label: 'Target Line Endings', type: 'select', defaultValue: 'lf', options: [{ value: 'lf', label: 'LF (\\n Unix/macOS)' }, { value: 'crlf', label: 'CRLF (\\r\\n Windows)' }] },
      { name: 'textInput', label: 'Text Content', type: 'textarea', fullWidth: true, defaultValue: 'line1\r\nline2\nline3' }
    ],
    execute: async ({ items, options, runWorker }) => {
      const txt = getSourceText(items, options);
      const out = typeof Worker !== 'undefined' ? await runWorker('lineEndings', { text: txt, target: options.target }) : normalizeLineEndings(txt, options.target);
      return { blob: textBlob(out), filename: items[0]?.file.name || 'normalized.txt', previewText: out };
    }
  },
  'utf8-bom-remover-adder': {
    accept: '.csv,.txt,.json',
    allowedTypes: ['text'],
    autoFillTextField: 'textInput',
    fields: [
      { name: 'mode', label: 'BOM Action', type: 'select', defaultValue: 'strip', options: [{ value: 'strip', label: 'Strip UTF-8 BOM' }, { value: 'add', label: 'Prepend UTF-8 BOM (Excel CSV)' }] },
      { name: 'textInput', label: 'Text Content', type: 'textarea', fullWidth: true, defaultValue: 'id,name\n1,Sample' }
    ],
    execute: async ({ items, options, runWorker }) => {
      const txt = getSourceText(items, options);
      const hasBom = txt.startsWith('\uFEFF');
      const out = typeof Worker !== 'undefined' ? await runWorker('utf8Bom', { text: txt, mode: options.mode }) : manageUtf8Bom(txt, options.mode);
      return {
        blob: textBlob(out),
        filename: items[0]?.file.name || 'output.csv',
        previewText: out,
        summaryStats: [{ label: 'Input Had BOM', value: hasBom ? 'Yes' : 'No' }, { label: 'Mode', value: options.mode.toUpperCase() }]
      };
    }
  },
  'text-file-chunk-splitter': {
    accept: '.txt,.csv,.log',
    allowedTypes: ['text'],
    requireUpload: true,
    outputExt: 'zip',
    fields: [{ name: 'linesPerChunk', label: 'Lines Per Chunk File', type: 'text', defaultValue: '500' }],
    execute: async ({ items, options, runWorker }) => {
      const txt = getSourceText(items, options);
      const chunks = typeof Worker !== 'undefined'
        ? await runWorker('splitLines', { text: txt, linesPerChunk: options.linesPerChunk })
        : splitTextByLines(txt, options.linesPerChunk);
      const zip = new JSZip();
      chunks.forEach((c, idx) => zip.file(`part-${String(idx + 1).padStart(3, '0')}-${items[0].file.name}`, c));
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      return {
        blob: zipBlob,
        filename: `split-${items[0].file.name}.zip`,
        summaryStats: [{ label: 'Chunk Files', value: chunks.length }, { label: 'ZIP Size', value: formatFileSize(zipBlob.size) }]
      };
    }
  },
  'duplicate-file-finder': {
    multiple: true,
    requireUpload: true,
    execute: async ({ items }) => {
      const map = new Map();
      for (const it of items) {
        const digest = await shaHex(it.bytes, 'SHA-256');
        if (!map.has(digest)) map.set(digest, []);
        map.get(digest).push(it.file.name);
      }
      const dupGroups = [...map.entries()].filter(([, names]) => names.length > 1).map(([hash, names]) => ({ hash, duplicates: names }));
      return {
        previewText: dupGroups.length > 0 ? JSON.stringify(dupGroups, null, 2) : 'No duplicate file contents found among selected files.',
        summaryStats: [{ label: 'Files Scanned', value: items.length }, { label: 'Duplicate Groups', value: dupGroups.length }]
      };
    }
  },
  'json-text-file-merger': {
    multiple: true,
    allowedTypes: ['text'],
    requireUpload: true,
    outputExt: 'txt',
    fields: [{ name: 'separator', label: 'Separator Between Files', type: 'text', defaultValue: '\n---\n' }],
    execute: async ({ items, options }) => {
      const dec = new TextDecoder('utf-8');
      const merged = items.map((it) => dec.decode(it.bytes)).join(options.separator ?? '\n');
      return {
        blob: textBlob(merged),
        filename: 'merged-text.txt',
        previewText: merged,
        summaryStats: [{ label: 'Merged Files', value: items.length }, { label: 'Total Size', value: formatFileSize(merged.length) }]
      };
    }
  },
  'csv-column-filter-sorter': {
    accept: '.csv,.txt',
    allowedTypes: ['text'],
    autoFillTextField: 'textInput',
    outputExt: 'csv',
    fields: [
      { name: 'filterQuery', label: 'Keep Rows Containing (optional)', type: 'text', defaultValue: '' },
      { name: 'sortColIndex', label: 'Sort by Column Index (0 = first, empty = none)', type: 'text', defaultValue: '0' },
      { name: 'textInput', label: 'CSV Input', type: 'textarea', fullWidth: true, defaultValue: 'Name,Dept,Score\nZoya,Eng,92\nAarav,Design,88\nMeera,Eng,95' }
    ],
    execute: async ({ items, options }) => {
      const rows = parseCsvRows(getSourceText(items, options));
      if (rows.length === 0) throw new Error('CSV contains no rows.');
      const header = rows[0];
      let body = rows.slice(1);
      const q = String(options.filterQuery || '').trim().toLowerCase();
      if (q) body = body.filter((r) => r.join(' ').toLowerCase().includes(q));
      const idx = options.sortColIndex !== '' ? Number(options.sortColIndex) : -1;
      if (Number.isInteger(idx) && idx >= 0 && idx < header.length) {
        body.sort((a, b) => String(a[idx] || '').localeCompare(String(b[idx] || ''), undefined, { numeric: true }));
      }
      const out = serializeCsvRows([header, ...body]);
      return { blob: textBlob(out, 'text/csv;charset=utf-8'), filename: 'filtered-sorted.csv', previewText: out, summaryStats: [{ label: 'Matching Rows', value: body.length }] };
    }
  },
  'csv-merger-combiner': {
    multiple: true,
    allowedTypes: ['text'],
    requireUpload: true,
    outputExt: 'csv',
    execute: async ({ items }) => {
      const dec = new TextDecoder('utf-8');
      let header = null;
      const body = [];
      for (const it of items) {
        const rows = parseCsvRows(dec.decode(it.bytes));
        if (rows.length === 0) continue;
        if (!header) header = rows[0];
        body.push(...rows.slice(1));
      }
      if (!header) throw new Error('No valid CSV headers found.');
      const out = serializeCsvRows([header, ...body]);
      return { blob: textBlob(out, 'text/csv;charset=utf-8'), filename: 'merged-sheets.csv', previewText: out, summaryStats: [{ label: 'Total Rows', value: body.length }] };
    }
  }
};

export function mountFileSpecTool(toolId) {
  const spec = FILE_TOOL_SPECS[toolId];
  if (!spec) return;
  mountFileWorkspace(toolId, spec);
}
