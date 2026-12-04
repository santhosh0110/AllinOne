import {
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
  normalizeLineEndings,
  manageUtf8Bom,
  splitTextByLines
} from './conversion-engine.js';

function runOp(op, payload) {
  switch (op) {
    case 'jsonToCsv': return jsonToCsv(payload.text);
    case 'csvToJson': return csvToJson(payload.text, payload.delimiter || ',');
    case 'tsvToCsv': return tsvToCsv(payload.text);
    case 'csvToTsv': return csvToTsv(payload.text);
    case 'yamlToJson': return yamlToJson(payload.text);
    case 'jsonToYaml': return jsonToYaml(payload.text);
    case 'jsonToXml': return jsonToXml(payload.text, payload.rootName || 'root');
    case 'xmlToJson': return xmlToJson(payload.text);
    case 'markdownToHtml': return markdownToSafeHtml(payload.text);
    case 'htmlToMarkdown': return htmlToMarkdown(payload.text);
    case 'jsonlToJson': return jsonlToJson(payload.text);
    case 'jsonToJsonl': return jsonToJsonl(payload.text);
    case 'rowsToSql': return rowsToSqlInsert(payload);
    case 'lineEndings': return normalizeLineEndings(payload.text, payload.target);
    case 'utf8Bom': return manageUtf8Bom(payload.text, payload.mode);
    case 'splitLines': return splitTextByLines(payload.text, payload.linesPerChunk);
    default: throw new Error(`Unknown worker conversion op: ${op}`);
  }
}

self.addEventListener('message', (e) => {
  const { id, op, payload } = e.data || {};
  try {
    const result = runOp(op, payload || {});
    self.postMessage({ id, ok: true, result });
  } catch (err) {
    self.postMessage({ id, ok: false, error: err && err.message ? err.message : 'Conversion failed.' });
  }
});
