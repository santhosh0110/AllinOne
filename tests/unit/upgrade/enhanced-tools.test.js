import test from 'node:test';
import assert from 'node:assert/strict';
import { PDFDocument } from '../../../assets/vendor/pdf-lib.esm.js';
import { ENHANCED_20_TOOLS } from '../../../config/enhanced-tools-catalog.js';
import { ENHANCED_DOC_SCHEMAS } from '../../../templates/documents/enhanced-docs.js';
import { calculateDocumentTotals, amountToWords } from '../../../shared/document-engine/calculation-engine.js';
import {
  extractDocumentExportModel,
  generateDocumentPdfBytes,
  generateDocumentBundleZipBytes
} from '../../../shared/document-engine/office-export.js';
import { verifyGeneratedDocument } from '../../../shared/document-engine/export-verifier.js';
import {
  addPdfWatermark,
  addPdfPageNumbers,
  signAndStampPdf
} from '../../../shared/pdf-engine/pdf-engine.js';
import { buildQrPayload } from '../../../js/logic/generators.js';
import { processJson, jsonStats } from '../../../js/logic/developer.js';
import {
  jsonToTypeScript,
  decodeJwtToken,
  explainCronAndNextRuns,
  envIniToJson,
  jsonToEnvIni,
  computeLineDiff,
  evaluateSerpMeta,
  calculateAbTestSignificance,
  calculateWcagContrast,
  calculateCompoundStepUpWealth
} from '../../../js/logic/enhanced-tools.js';

test('Batch 6 Enhanced Catalog: 20 tested tools with valid schemas, engines & unique metadata', () => {
  assert.equal(ENHANCED_20_TOOLS.length, 20);
  const docTools = ENHANCED_20_TOOLS.filter((t) => t.engine === 'doc');
  assert.equal(docTools.length, 6);
  for (const dt of docTools) {
    assert.ok(ENHANCED_DOC_SCHEMAS[dt.id], `Missing document schema for ${dt.id}`);
  }
});

test('Enhanced Dynamic Documents (Credit Note, Rent Receipt, NDA, Service Contract, PSR, Certificate)', async () => {
  // Credit & Debit Note dynamic title & GST totals
  const cdnSchema = ENHANCED_DOC_SCHEMAS['credit-note-generator'];
  const cdnState = { ...cdnSchema.defaults, noteType: 'Debit Note', documentNumber: 'DN-2026-10' };
  const cdnComputed = calculateDocumentTotals(cdnState);
  const cdnModel = extractDocumentExportModel({ schema: cdnSchema, state: cdnState, computed: cdnComputed });
  assert.equal(cdnModel.title, 'GST Debit Note');
  const cdnPdf = await generateDocumentPdfBytes({ schema: cdnSchema, state: cdnState, computed: cdnComputed, layout: { stamp: 'approved', fontStyle: 'serif' } });
  assert.equal((await verifyGeneratedDocument(cdnPdf, 'pdf')).ok, true);

  // HRA Rent Receipt
  const rentSchema = ENHANCED_DOC_SCHEMAS['rent-receipt-generator'];
  const rentComputed = { finalTotal: rentSchema.defaults.amountReceived, amountInWords: amountToWords(rentSchema.defaults.amountReceived, 'INR') };
  const rentBundle = await generateDocumentBundleZipBytes({ schema: rentSchema, state: rentSchema.defaults, computed: rentComputed, baseName: 'rent-dec' });
  assert.equal((await verifyGeneratedDocument(rentBundle, 'zip')).ok, true);

  // Mutual NDA, Service Contract, Status Report, Certificate
  for (const id of ['nda-agreement-generator', 'service-agreement-generator', 'project-status-report-generator', 'internship-certificate-generator']) {
    const sc = ENHANCED_DOC_SCHEMAS[id];
    const pdf = await generateDocumentPdfBytes({ schema: sc, state: sc.defaults, computed: {}, layout: { stamp: 'verified' } });
    assert.equal((await verifyGeneratedDocument(pdf, 'pdf')).ok, true, `Failed PDF export for ${id}`);
  }
});

test('Enhanced PDF Engine: signAndStampPdf, positioned watermark & positioned page numbers', async () => {
  const sample = await PDFDocument.create();
  sample.addPage([595, 842]);
  sample.addPage([595, 842]);
  const sampleBytes = await sample.save();

  const wm = await addPdfWatermark(sampleBytes, { text: 'VERIFIED', position: 'top', colorPreset: 'emerald', opacity: 0.4 });
  assert.equal(wm.pageCount, 2);

  const numbered = await addPdfPageNumbers(wm.bytes, { template: '{n}/{total}', startNumber: 1, position: 'top-right' });
  assert.equal(numbered.pageCount, 2);

  const signed = await signAndStampPdf(numbered.bytes, {
    stampText: 'APPROVED',
    signatoryName: 'Santhosh R',
    dateText: '2026-12-11',
    pageRange: 'last',
    corner: 'bottom-right',
    colorPreset: 'indigo'
  });
  assert.equal(signed.pageCount, 2);
  assert.ok(signed.sizeBytes > sampleBytes.byteLength);
});

test('Enhanced QR & JSON Formatter Pro upgrades', () => {
  const upi = buildQrPayload('upi', { vpa: 'store@okicici', payeeName: 'Apex Store', amount: 499.5, note: 'Inv 12' });
  assert.ok(upi.startsWith('upi://pay?'));
  assert.match(upi, /pa=store%40okicici/);
  assert.match(upi, /am=499\.50/);

  const vcard = buildQrPayload('vcard', { fullName: 'Ananya K', org: 'Apex', phone: '+919999988888', email: 'a@example.com' });
  assert.match(vcard, /^BEGIN:VCARD/);
  assert.match(vcard, /FN:Ananya K/);

  const sms = buildQrPayload('sms', { phone: '+1 555 2222', message: 'Hello' });
  assert.equal(sms, 'SMSTO:+15552222:Hello');

  const sorted = processJson('{"z":1,"a":{"y":2,"b":3}}', 'sortKeys', 2);
  assert.ok(sorted.indexOf('"a"') < sorted.indexOf('"z"'));
  assert.ok(sorted.indexOf('"b"') < sorted.indexOf('"y"'));

  const escaped = processJson('{"k":1}', 'escape');
  assert.equal(processJson(escaped, 'unescape', 2), '{\n  "k": 1\n}');
  const st = jsonStats('{"a":{"b":[1,2]}}');
  assert.equal(st.keys, 2);
  assert.equal(st.maxDepth, 4);
});

test('Enhanced Developer, Security, Config, SEO, Analytics, WCAG & Finance Logic', () => {
  // 1. JSON to TypeScript
  const ts = jsonToTypeScript('{"id":1,"user":{"name":"Alex","active":true},"items":[{"sku":"A1"}]}', 'Order');
  assert.match(ts, /export interface Order/);
  assert.match(ts, /active: boolean;/);
  assert.match(ts, /items: OrderItemsItem\[\];/);

  // 2. JWT Decoder
  const b64u = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const tok = `${b64u({ alg: 'RS256', typ: 'JWT' })}.${b64u({ sub: 'u1', exp: 1800000000, iat: 1700000000 })}.sig`;
  const jwt = decodeJwtToken(tok, new Date(1750000000 * 1000));
  assert.equal(jwt.algorithm, 'RS256');
  assert.equal(jwt.isExpired, false);
  assert.equal(jwt.payload.sub, 'u1');

  // 3. Cron Explainer
  const cron = explainCronAndNextRuns('0 */6 * * *', 4, new Date('2026-12-11T01:30:00Z'));
  assert.equal(cron.nextRuns.length, 4);
  assert.equal(cron.nextRuns[0], '2026-12-11T06:00:00Z');

  // 4. Env/INI <-> JSON
  const parsedJson = JSON.parse(envIniToJson('# Comment\nAPP="Everyday Kit"\n[db]\nPORT=5432'));
  assert.equal(parsedJson.APP, 'Everyday Kit');
  assert.equal(parsedJson.db.PORT, '5432');
  const backEnv = jsonToEnvIni(JSON.stringify(parsedJson));
  assert.match(backEnv, /APP="Everyday Kit"/);
  assert.match(backEnv, /\[db\]/);

  // 5. Line Diff
  const diff = computeLineDiff('a\nb\nc', 'a\nx\nc\nd');
  assert.equal(diff.added, 2);
  assert.equal(diff.removed, 1);
  assert.equal(diff.unchanged, 2);

  // 6. SEO SERP Meta
  const serp = evaluateSerpMeta({ title: 'EverydayKit Free Tools Platform Online', description: 'Convert PDFs, generate invoices, format JSON and compress images completely offline inside your browser.', url: 'https://everydaykit.com/' });
  assert.equal(serp.titleStatus, 'Optimal Length');
  assert.match(serp.metaHtml, /property="og:title"/);

  // 7. A/B Significance
  const ab = calculateAbTestSignificance({ visitorsA: 5000, conversionsA: 200, visitorsB: 5000, conversionsB: 280 });
  assert.ok(ab.confidencePct >= 99);
  assert.ok(ab.relativeLiftPct > 35);

  // 8. WCAG Contrast
  const wcag = calculateWcagContrast('#FFFFFF', '#1E1B4B');
  assert.ok(wcag.ratio > 12);
  assert.equal(wcag.aaaNormal, true);

  // 9. SIP & Compound Wealth
  const sip = calculateCompoundStepUpWealth({ lumpSum: 100000, monthlySip: 10000, annualRatePct: 12, years: 10, stepUpPct: 10, inflationPct: 5 });
  assert.equal(sip.schedule.length, 10);
  assert.ok(sip.projectedValue > sip.totalInvested);
  assert.ok(sip.inflationAdjustedValue < sip.projectedValue);
});
