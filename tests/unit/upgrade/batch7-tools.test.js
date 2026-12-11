import test from 'node:test';
import assert from 'node:assert/strict';
import { PDFDocument } from '../../../assets/vendor/pdf-lib.esm.js';
import { BATCH7_30_TOOLS } from '../../../config/batch7-tools-catalog.js';
import { getPopularTools } from '../../../config/tool-registry.js';
import { BATCH7_DOC_SCHEMAS } from '../../../templates/documents/batch7-docs.js';
import { calculateDocumentTotals, amountToWords } from '../../../shared/document-engine/calculation-engine.js';
import {
  extractDocumentExportModel,
  generateDocumentPdfBytes,
  generateDocumentBundleZipBytes
} from '../../../shared/document-engine/office-export.js';
import { verifyGeneratedDocument } from '../../../shared/document-engine/export-verifier.js';
import {
  editPdfMetadata,
  insertBlankPdfPages,
  addPdfHeaderFooter,
  compareTwoPdfs,
  standardizePdfPageSize,
  extractOddOrEvenPdfPages
} from '../../../shared/pdf-engine/pdf-engine.js';
import { computeAspectRatioInfo, pixelateRgbaRegion } from '../../../shared/image-engine/image-engine.js';
import {
  generatePassword,
  generatePassphrase,
  generateUuids,
  buildQrPayload
} from '../../../js/logic/generators.js';
import { analyzeWords } from '../../../js/logic/text.js';
import {
  convertCurlToCode,
  generateSqlSeedData,
  computeCssFluidClamp,
  simulateColorBlindnessPalette,
  buildMermaidFlowchart,
  analyzeReadabilityScores,
  generateJsonSchemaDraft,
  buildOpenApiEndpointYaml
} from '../../../js/logic/batch7-tools.js';

test('Batch 7 Catalog: 30 new tools with valid schemas/engines & no calculators in popular', () => {
  assert.equal(BATCH7_30_TOOLS.length, 30);
  const docTools = BATCH7_30_TOOLS.filter((t) => t.engine === 'doc');
  assert.equal(docTools.length, 10);
  for (const dt of docTools) {
    assert.ok(BATCH7_DOC_SCHEMAS[dt.id], `Missing document schema for ${dt.id}`);
  }
  const popularCalculators = getPopularTools().filter((t) => t.id.includes('calculator'));
  assert.equal(popularCalculators.length, 0);
});

test('Enhanced Core Utilities: passphrase, ambiguous exclusion, UUID formats, Geo/iCal QR & reading stats', () => {
  const pw = generatePassword({ length: 32, upper: true, lower: true, numbers: true, symbols: false, excludeAmbiguous: true });
  assert.equal(pw.password.length, 32);
  assert.doesNotMatch(pw.password, /[0O1lI]/);
  assert.ok(pw.strength.crackTime);

  const phrase = generatePassphrase({ wordCount: 5, separator: '-', capitalize: true, includeNumber: true });
  assert.equal(phrase.password.split('-').length, 5);
  assert.match(phrase.password, /\d{2}/);

  const compactUuids = generateUuids(2, { format: 'compact', uppercase: true });
  assert.equal(compactUuids[0].length, 32);
  assert.match(compactUuids[0], /^[0-9A-F]{32}$/);

  const urnUuids = generateUuids(1, { format: 'urn' });
  assert.ok(urnUuids[0].startsWith('urn:uuid:'));

  assert.equal(buildQrPayload('geo', { latitude: 12.97, longitude: 77.59 }), 'geo:12.97,77.59');
  const ical = buildQrPayload('event', { summary: 'Launch Sync', location: 'Room 1', start: '2026-12-20T10:00', end: '2026-12-20T11:00' });
  assert.match(ical, /BEGIN:VEVENT/);
  assert.match(ical, /SUMMARY:Launch Sync/);

  const wordAnalysis = analyzeWords('Privacy matters most. Privacy keeps user workflows fast and simple.');
  assert.ok(wordAnalysis.readingMinutes >= 1);
  assert.ok(wordAnalysis.uniqueWords > 0);
  assert.equal(wordAnalysis.topKeywords[0].word, 'privacy');
  assert.equal(wordAnalysis.topKeywords[0].count, 2);
});

test('Batch 7 Document Studio: 10 new schemas generate verified PDF/ZIP with clean totals rules', async () => {
  for (const id of Object.keys(BATCH7_DOC_SCHEMAS)) {
    const schema = BATCH7_DOC_SCHEMAS[id];
    let computed = {};
    if (schema.kind === 'commercial') {
      computed = calculateDocumentTotals(schema.defaults);
    } else if (schema.kind === 'receipt-simple') {
      computed = {
        finalTotal: schema.defaults.amountReceived,
        amountInWords: amountToWords(schema.defaults.amountReceived, schema.defaults.currency || 'INR')
      };
    }

    const model = extractDocumentExportModel({ schema, state: schema.defaults, computed });
    if (schema.kind === 'structured-doc') {
      assert.equal(model.summaryRows.length, 0, `${id} should not emit financial summaryRows`);
    } else {
      assert.ok(model.summaryRows.length > 0, `${id} should emit summaryRows`);
    }

    const pdf = await generateDocumentPdfBytes({ schema, state: schema.defaults, computed });
    assert.equal((await verifyGeneratedDocument(pdf, 'pdf')).ok, true, `Failed PDF verify for ${id}`);
  }

  const proforma = BATCH7_DOC_SCHEMAS['proforma-invoice-generator'];
  const zip = await generateDocumentBundleZipBytes({
    schema: proforma,
    state: proforma.defaults,
    computed: calculateDocumentTotals(proforma.defaults),
    baseName: 'proforma-test'
  });
  assert.equal((await verifyGeneratedDocument(zip, 'zip')).ok, true);
});

test('Batch 7 PDF Engine: metadata editor, blank inserter, header/footer, compare, standardize & odd/even', async () => {
  const docA = await PDFDocument.create();
  const p0 = docA.addPage([400, 600]);
  p0.drawText('Batch 7 Test Page', { x: 40, y: 540, size: 16 });
  docA.addPage([500, 700]); // Intentionally blank second page to verify blank-Contents guard
  docA.addPage([595, 842]);
  const bytesA = await docA.save();

  const metaRes = await editPdfMetadata(bytesA, { title: 'Contract Q4', author: 'Santhosh', keywords: 'legal,signed' });
  assert.equal(metaRes.metadata.title, 'Contract Q4');
  assert.equal(metaRes.metadata.author, 'Santhosh');

  const blankRes = await insertBlankPdfPages(bytesA, { afterPage: 1, pageSize: 'a4', count: 2 });
  assert.equal(blankRes.pageCount, 5);

  const hfRes = await addPdfHeaderFooter(bytesA, { headerLeft: 'DRAFT', footerText: 'Page {n}/{total}', pageRange: 'all' });
  assert.equal(hfRes.pageCount, 3);

  const diff = await compareTwoPdfs(bytesA, blankRes.bytes, 'a.pdf', 'b.pdf');
  assert.equal(diff.pageCountDelta, 2);
  assert.ok(diff.dimensionMismatches.length >= 1);

  const stdRes = await standardizePdfPageSize(bytesA, { targetSize: 'a4-portrait' });
  assert.equal(stdRes.pageCount, 3);
  const reloadedStd = await PDFDocument.load(stdRes.bytes);
  const p0Size = reloadedStd.getPage(0).getSize();
  assert.ok(Math.abs(p0Size.width - 595.28) < 1 && Math.abs(p0Size.height - 841.89) < 1);

  const oddRes = await extractOddOrEvenPdfPages(bytesA, { parity: 'odd' });
  assert.equal(oddRes.pageCount, 2);
  const evenRes = await extractOddOrEvenPdfPages(bytesA, { parity: 'even' });
  assert.equal(evenRes.pageCount, 1);
});

test('Batch 7 Image & Dev/Design/Writing Logic: pixelate, aspect ratio, cURL, SQL, clamp, CVD, Mermaid, Flesch & OpenAPI', () => {
  const aspect = computeAspectRatioInfo(1920, 1080);
  assert.equal(aspect.ratioText, '16:9');
  assert.equal(aspect.megapixels, 2.07);

  const rgba = new Uint8ClampedArray(4 * 4 * 4).fill(200);
  rgba[0] = 20; rgba[4] = 240;
  const pix = pixelateRgbaRegion(rgba, 4, 4, { x: 0, y: 0, w: 4, h: 4 }, 4);
  assert.equal(pix[0], pix[4]);

  const curl = convertCurlToCode('curl -X POST https://api.example.com/items -H "X-Key: 123" -d \'{"a":1}\'');
  assert.equal(curl.method, 'POST');
  assert.match(curl.fetchCode, /fetch\("https:\/\/api\.example\.com\/items"/);
  assert.match(curl.pythonCode, /requests\.post/);

  const sql = generateSqlSeedData({ tableName: 'orders', columnsText: 'id:uuid\ncustomer:name\ntotal:int', rowCount: 4 });
  assert.equal(sql.rowCount, 4);
  assert.equal(sql.jsonRows.length, 4);
  assert.match(sql.sql, /^INSERT INTO orders \(id, customer, total\)/);

  const clamp = computeCssFluidClamp({ minPx: 16, maxPx: 32, minVw: 360, maxVw: 1000 });
  assert.match(clamp.clampCss, /^clamp\(1rem, .* 2rem\)$/);

  const cvd = simulateColorBlindnessPalette('#4F46E5, #10B981');
  assert.equal(cvd.length, 2);
  assert.match(cvd[0].deuteranopia, /^#[0-9A-F]{6}$/);

  const mmd = buildMermaidFlowchart({ direction: 'LR', edgesText: 'Start -> |Go| End' });
  assert.match(mmd.mermaid, /^flowchart LR/);
  assert.equal(mmd.nodeCount, 2);

  const read = analyzeReadabilityScores('Dogs run fast. Cats nap well. Simple words stay crisp.');
  assert.ok(read.fleschReadingEase > 70);
  assert.equal(read.sentences, 3);

  const jSchema = JSON.parse(generateJsonSchemaDraft('{"email":"a@b.com","count":3}', 'Item'));
  assert.equal(jSchema.properties.email.format, 'email');
  assert.equal(jSchema.properties.count.type, 'integer');

  const yaml = buildOpenApiEndpointYaml({ path: '/v1/users', method: 'POST', summary: 'Create user' });
  assert.match(yaml, /openapi: 3\.1\.0/);
  assert.match(yaml, /\/v1\/users:/);
});
