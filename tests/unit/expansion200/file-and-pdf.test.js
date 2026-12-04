import test from 'node:test';
import assert from 'node:assert/strict';
import { PDFDocument } from '../../../assets/vendor/pdf-lib.esm.js';
import { inspectMagicBytes } from '../../../shared/file-engine/file-engine.js';
import {
  parseFileFormatCapability,
  jsonToCsv,
  csvToJson,
  tsvToCsv,
  yamlToJson,
  jsonToYaml,
  jsonToXml,
  xmlToJson,
  markdownToSafeHtml,
  htmlToMarkdown,
  jsonlToJson,
  rowsToSqlInsert,
  buildIcsEvent,
  buildVcard,
  normalizeLineEndings,
  manageUtf8Bom,
  splitTextByLines
} from '../../../shared/file-engine/conversion-engine.js';
import {
  parsePageRange,
  loadPdfSafely,
  mergePdfs,
  splitPdf,
  compressPdf,
  rotatePdfPages,
  reorderPdfPages,
  extractPdfPages,
  addPdfWatermark,
  addPdfPageNumbers,
  inspectPdfFormFields,
  fillPdfFormFields,
  inspectAndScrubPdf,
  cropPdfPages
} from '../../../shared/pdf-engine/pdf-engine.js';

async function makeSamplePdf(pageCount = 3, withForm = false) {
  const doc = await PDFDocument.create();
  doc.setTitle('Sample Confidential');
  doc.setAuthor('EverydayKit QA');
  for (let i = 0; i < pageCount; i++) {
    const p = doc.addPage([595, 842]);
    p.drawText(`Page ${i + 1}`, { x: 40, y: 780, size: 16 });
  }
  if (withForm) {
    const form = doc.getForm();
    const tf = form.createTextField('applicantName');
    tf.setText('');
    tf.addToPage(doc.getPage(0), { x: 50, y: 600, width: 200, height: 24 });
  }
  return doc.save();
}

test('File Engine: magic-byte detection catches PDF, PNG, JPG, ZIP, legacy Office & empty files', () => {
  assert.equal(inspectMagicBytes(new Uint8Array([]), 'empty.pdf').detectedType, 'empty');
  assert.equal(inspectMagicBytes(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31]), 'spoof.png').detectedType, 'pdf');
  assert.equal(inspectMagicBytes(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), 'img.png').detectedType, 'png');
  assert.equal(inspectMagicBytes(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]), 'a.jpg').detectedType, 'jpg');
  assert.equal(inspectMagicBytes(new Uint8Array([0x50, 0x4b, 0x03, 0x04]), 'bundle.zip').detectedType, 'zip');
  assert.equal(inspectMagicBytes(new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]), 'old.doc').detectedType, 'legacy-office');
});

test('Conversion Engine: JSON/CSV/TSV/YAML/XML/Markdown/SQL/ICS/VCF & unsupported proprietary gate', () => {
  assert.equal(parseFileFormatCapability('docx', 'pdf').supported, false);
  assert.equal(parseFileFormatCapability('csv', 'json').supported, true);

  const csv = 'name,role\nAlice,"Lead, Eng"';
  const json = csvToJson(csv);
  assert.match(json, /Lead, Eng/);
  assert.match(jsonToCsv(json), /"Lead, Eng"/);
  assert.equal(tsvToCsv('a\tb\n1\t2'), 'a,b\n1,2');

  const yml = jsonToYaml('{"app":"EverydayKit","count":1400}');
  assert.match(yml, /app: EverydayKit/);
  assert.match(yamlToJson(yml), /"count": 1400/);

  const xml = jsonToXml('{"user":{"name":"Alex"}}', 'data');
  assert.match(xml, /<name>Alex<\/name>/);
  assert.match(xmlToJson(xml), /"Alex"/);

  const html = markdownToSafeHtml('# Title\n\n- **Bold** item [link](javascript:alert(1))');
  assert.match(html, /<h1>Title<\/h1>/);
  assert.doesNotMatch(html, /javascript:/);
  assert.match(htmlToMarkdown('<h2>Hi</h2><p><b>Ok</b></p>'), /## Hi/);

  assert.match(jsonlToJson('{"a":1}\n{"a":2}'), /"a": 2/);
  assert.match(rowsToSqlInsert({ tableName: 'items', input: 'id,name\n1,Pen', inputType: 'csv' }), /INSERT INTO items/);
  assert.match(buildIcsEvent({ summary: 'Review', startIso: '2026-12-10T10:00:00Z' }), /BEGIN:VCALENDAR/);
  assert.match(buildVcard({ fullName: 'Sam Lee', email: 'sam@example.com' }), /BEGIN:VCARD/);
  assert.equal(normalizeLineEndings('a\r\nb\nc', 'lf'), 'a\nb\nc');
  assert.equal(manageUtf8Bom('\uFEFFhello', 'strip'), 'hello');
  assert.equal(splitTextByLines('1\n2\n3\n4\n5', 2).length, 3);
});

test('PDF Engine: Merge, Split, Compress, Rotate, Reorder, Extract, Watermark, Page Numbers, Form & Crop', async () => {
  const pdf2 = await makeSamplePdf(2);
  const pdf3 = await makeSamplePdf(3);

  await assert.rejects(() => loadPdfSafely(new Uint8Array([])), /empty/i);
  await assert.rejects(() => loadPdfSafely(new TextEncoder().encode('not-a-pdf')), /Invalid/i);
  assert.deepEqual(parsePageRange('1, 2-3', 3), [0, 1, 2]);
  assert.throws(() => parsePageRange('1-9', 3), /out of range/i);

  const merged = await mergePdfs([pdf2, pdf3]);
  assert.equal(merged.pageCount, 5);

  const burst = await splitPdf(pdf3, 'burst');
  assert.equal(burst.parts.length, 3);
  assert.ok(burst.zipBytes.byteLength > 100);

  const compressed = await compressPdf(pdf3);
  assert.equal(compressed.pageCount, 3);

  const rotated = await rotatePdfPages(pdf2, 90, '1');
  assert.equal(rotated.pageCount, 2);

  const reordered = await reorderPdfPages(pdf3, '3, 1, 2');
  assert.equal(reordered.pageCount, 3);

  const extracted = await extractPdfPages(pdf3, '2-3');
  assert.equal(extracted.pageCount, 2);

  const watermarked = await addPdfWatermark(pdf2, { text: 'DRAFT' });
  assert.equal(watermarked.pageCount, 2);

  const numbered = await addPdfPageNumbers(pdf3, { template: '{n}/{total}' });
  assert.equal(numbered.pageCount, 3);

  const formPdf = await makeSamplePdf(1, true);
  const fields = await inspectPdfFormFields(formPdf);
  assert.equal(fields.length, 1);
  assert.equal(fields[0].name, 'applicantName');
  const filled = await fillPdfFormFields(formPdf, { applicantName: 'Rohan Mehta' }, true);
  assert.equal(filled.updatedFields, 1);

  const scrubbed = await inspectAndScrubPdf(pdf2, { stripMetadata: true });
  assert.equal(scrubbed.info.author, 'EverydayKit QA');
  const recheck = await inspectAndScrubPdf(scrubbed.scrubbed.bytes, { stripMetadata: false });
  assert.equal(recheck.info.author, '');

  const cropped = await cropPdfPages(pdf2, { marginPt: 36 });
  assert.equal(cropped.pageCount, 2);
});
