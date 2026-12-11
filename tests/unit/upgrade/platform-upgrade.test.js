import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { resolve } from 'node:path';
import { createSafeStorage } from '../../../js/storage.js';
import {
  VALID_GUIDE_STATES,
  GuideStateMachine,
  getGuidePreferences,
  saveGuidePreferences
} from '../../../js/guide/guide-state.js';
import {
  validateAssistantResponse,
  buildOfflineFallbackResponse
} from '../../../js/assistant/action-router.js';
import {
  shouldBypassSwCache,
  detectInstallPlatform
} from '../../../js/pwa/install-manager.js';
import { isDonationPopupEligible, dismissDonationPopup } from '../../../js/components/donation-popup.js';
import {
  extractDocumentExportModel,
  generateDocumentPdfBytes,
  generateDocxBytes,
  generateXlsxBytes,
  generatePptxBytes,
  generateDocumentCsvBytes,
  generateDocumentHtmlBytes,
  generateDocumentBundleZipBytes
} from '../../../shared/document-engine/office-export.js';
import {
  verifyGeneratedDocument,
  parsePageRange
} from '../../../shared/document-engine/export-verifier.js';
import { calculateDocumentTotals } from '../../../shared/document-engine/calculation-engine.js';
import { STRUCTURED_DOC_SCHEMAS } from '../../../templates/documents/structured-docs.js';
import { INVOICE_SCHEMA } from '../../../templates/documents/invoice-creator.js';
import JSZip from '../../../assets/vendor/jszip.esm.js';
import { PDFDocument } from '../../../assets/vendor/pdf-lib.esm.js';
import workerApi, { sanitizeOwnerSettings } from '../../../workers/owner-api.js';

function createMemStorage() {
  const m = new Map();
  return createSafeStorage({
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, v),
    removeItem: (k) => m.delete(k)
  });
}

test('Module 2: Santo & Nila GLB binary assets exist with valid glTF magic header and 9 animations', () => {
  for (const name of ['ava.glb', 'alex.glb']) {
    const buf = fs.readFileSync(resolve('assets/models', name));
    assert.ok(buf.length > 50000, `${name} unexpectedly small`);
    assert.equal(buf.toString('ascii', 0, 4), 'glTF');
    assert.equal(buf.readUInt32LE(4), 2);
    const jsonChunkLen = buf.readUInt32LE(12);
    const gltfJson = JSON.parse(buf.toString('utf8', 20, 20 + jsonChunkLen));
    const animNames = new Set((gltfJson.animations || []).map((a) => a.name));
    for (const reqAnim of ['idle', 'walk', 'turn', 'greet', 'point', 'talk', 'think', 'celebrate', 'rest']) {
      assert.ok(animNames.has(reqAnim), `${name} missing animation clip ${reqAnim}`);
    }
  }
});

test('Module 2: GuideStateMachine transitions safely, clamps coordinates away from top navbar & saves prefs', () => {
  const store = createMemStorage();
  const prefs = saveGuidePreferences({ character: 'santo', intensity: 'high', animationsEnabled: false }, store);
  assert.equal(prefs.character, 'santo');
  assert.equal(prefs.intensity, 'high');
  assert.equal(prefs.animationsEnabled, false);
  assert.equal(getGuidePreferences(store).character, 'santo');
  assert.equal(saveGuidePreferences({ character: 'alex' }, store).character, 'santo');

  const sm = new GuideStateMachine(prefs);
  assert.equal(sm.transition('walk'), true);
  assert.equal(sm.transition('nonexistent_state'), false);
  assert.equal(sm.state, 'walk');

  const pt = sm.computeSafeViewportPoint({ left: 100, right: 300, top: 10, bottom: 80 }, { width: 1280, height: 800 });
  assert.ok(pt.top >= 72, 'Guide position should clear sticky header');
  assert.ok(pt.left >= 16);
});

test('Module 3: AI Action Router drops hallucinated tool IDs, enforces allowlisted actions & supports offline fallback', () => {
  const checked = validateAssistantResponse({
    reply: 'Open Merge PDFs now',
    recommendedToolIds: ['merge-pdf', 'fake-hallucinated-tool'],
    actionType: 'arbitrary_eval',
    actionToolId: 'merge-pdf'
  });
  assert.equal(checked.tools.length, 1);
  assert.equal(checked.tools[0].id, 'merge-pdf');
  assert.equal(checked.action.type, 'none');

  const openAction = validateAssistantResponse({
    reply: 'Use Image Resizer',
    recommendedToolIds: ['image-resizer'],
    actionType: 'open_tool',
    actionToolId: 'image-resizer'
  });
  assert.equal(openAction.action.type, 'open_tool');
  assert.equal(openAction.action.requiresConfirmation, true);

  const offline = buildOfflineFallbackResponse('merge pdf');
  assert.ok(offline.tools.some((t) => t.id === 'merge-pdf'));
});

test('Module 4: PWA manifest, PNG icons, SW bypass rules & cross-platform install guidance', () => {
  const manifest = JSON.parse(fs.readFileSync(resolve('manifest.webmanifest'), 'utf8'));
  assert.equal(manifest.display, 'standalone');
  assert.ok(manifest.icons.some((i) => i.sizes === '192x192' && i.type === 'image/png'));
  assert.ok(manifest.icons.some((i) => i.sizes === '512x512' && i.purpose === 'maskable'));

  for (const iconFile of ['icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png']) {
    const png = fs.readFileSync(resolve('assets/icons', iconFile));
    assert.equal(png[0], 0x89);
    assert.equal(png.toString('ascii', 1, 4), 'PNG');
  }

  assert.equal(shouldBypassSwCache('/api/assistant', 'POST'), true);
  assert.equal(shouldBypassSwCache('/api/owner/overview', 'GET'), true);
  assert.equal(shouldBypassSwCache('/owner/index.html', 'GET'), true);
  assert.equal(shouldBypassSwCache('blob:https://everydaykit.example/123', 'GET'), true);
  assert.equal(shouldBypassSwCache('/tools/pdf-tools/merge-pdf.html', 'GET'), false);

  const iosInfo = detectInstallPlatform('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)', 5, false);
  assert.equal(iosInfo.isIOS, true);
  assert.ok(iosInfo.steps.some((s) => /Add to Home Screen/i.test(s)));

  const winInfo = detectInstallPlatform('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130.0', 0, false);
  assert.equal(winInfo.isWindows, true);
});

test('Module 5: Donation popup enforces 24h cooldown, download lock suppression & safe URL validation', () => {
  const store = createMemStorage();
  const baseCfg = { enabled: true, cooldownHours: 24, buyMeACoffeeUrl: 'https://buymeacoffee.com/santhosh01l' };

  assert.equal(isDonationPopupEligible({ storage: store, now: 1_000_000, config: baseCfg, isDownloading: false, alreadyShownThisOp: false, domPopupPresent: false }), true);
  assert.equal(isDonationPopupEligible({ storage: store, now: 1_000_000, config: baseCfg, isDownloading: true, alreadyShownThisOp: false, domPopupPresent: false }), false);

  // Unsafe URL rejected
  assert.equal(isDonationPopupEligible({ storage: store, now: 1_000_000, config: { ...baseCfg, buyMeACoffeeUrl: 'javascript:alert(1)' }, isDownloading: false }), false);

  // 24h cooldown check
  dismissDonationPopup(store, 1_000_000);
  assert.equal(isDonationPopupEligible({ storage: store, now: 1_000_000 + 3600 * 1000, config: baseCfg }), false);
  assert.equal(isDonationPopupEligible({ storage: store, now: 1_000_000 + 25 * 3600 * 1000, config: baseCfg }), true);
});

test('Module 7: Verified PDF (portrait/landscape/receipt & page slicing), DOCX, XLSX, PPTX, CSV & HTML document export builders', async () => {
  // 1. Structured Doc (Resume Builder narrative & repeater sections must be preserved across exports)
  const resumeSchema = STRUCTURED_DOC_SCHEMAS['resume-builder'];
  const resumeState = { ...resumeSchema.defaults, documentNumber: 'CV-42' };
  const resumeModel = extractDocumentExportModel({ schema: resumeSchema, state: resumeState, computed: {} });
  assert.ok(resumeModel.narrativeBlocks.some((b) => /Experience/i.test(b.heading) && b.items.length >= 2));
  assert.equal(resumeModel.summaryRows.length, 0, 'Resumes and non-commercial docs must never emit invoice totals');
  const guardResumeModel = extractDocumentExportModel({ schema: resumeSchema, state: resumeState, computed: calculateDocumentTotals({}) });
  assert.equal(guardResumeModel.summaryRows.length, 0, 'Structured docs must ignore commercial totals even if passed');

  const pdfAll = await generateDocumentPdfBytes({ schema: resumeSchema, state: resumeState, computed: {}, layout: { template: 'emerald', pageSize: 'a4', orientation: 'landscape' }, pageRange: 'all' });
  const pdfCheck = await verifyGeneratedDocument(pdfAll, 'pdf');
  assert.equal(pdfCheck.ok, true);
  assert.ok(pdfCheck.pageCount >= 1);
  const loadedLandscape = await PDFDocument.load(pdfAll);
  const firstSize = loadedLandscape.getPage(0).getSize();
  assert.ok(firstSize.width > firstSize.height, 'Landscape A4 PDF should have width > height');

  assert.deepEqual(parsePageRange('1,3-4', 5), [0, 2, 3]);

  const docx = await generateDocxBytes({ schema: resumeSchema, state: resumeState, computed: {} });
  const docxCheck = await verifyGeneratedDocument(docx, 'docx');
  assert.equal(docxCheck.ok, true);
  const docxZip = await JSZip.loadAsync(docx);
  const wordXml = await docxZip.file('word/document.xml').async('string');
  assert.match(wordXml, /Ananya Krishnan/);
  assert.match(wordXml, /Professional Summary/);

  // 2. Commercial GST Invoice (computed lines, tax split, CSV, HTML, XLSX, multi-slide PPTX & 80mm Receipt PDF)
  const invState = { ...INVOICE_SCHEMA.defaults, documentNumber: 'INV-2026-99' };
  const invComputed = calculateDocumentTotals(invState);
  const invModel = extractDocumentExportModel({ schema: INVOICE_SCHEMA, state: invState, computed: invComputed });
  assert.equal(invModel.tableRows.length, 2);
  assert.ok(invModel.parties.length === 2);
  assert.ok(invModel.summaryRows.some(([k]) => /Grand Total/i.test(k)));

  const receiptPdf = await generateDocumentPdfBytes({ schema: INVOICE_SCHEMA, state: invState, computed: invComputed, layout: { template: 'thermal', pageSize: 'receipt', orientation: 'portrait' } });
  assert.equal((await verifyGeneratedDocument(receiptPdf, 'pdf')).ok, true);
  const loadedReceipt = await PDFDocument.load(receiptPdf);
  assert.ok(loadedReceipt.getPage(0).getSize().width < 320, '80mm receipt PDF should use narrow receipt width');

  const xlsx = await generateXlsxBytes({ schema: INVOICE_SCHEMA, state: invState, computed: invComputed });
  assert.equal((await verifyGeneratedDocument(xlsx, 'xlsx')).ok, true);

  const pptx = await generatePptxBytes({ schema: INVOICE_SCHEMA, state: invState, computed: invComputed });
  assert.equal((await verifyGeneratedDocument(pptx, 'pptx')).ok, true);

  const csv = await generateDocumentCsvBytes({ schema: INVOICE_SCHEMA, state: invState, computed: invComputed });
  const csvCheck = await verifyGeneratedDocument(csv, 'csv');
  assert.equal(csvCheck.ok, true);
  assert.match(new TextDecoder().decode(csv), /Apex Digital Studio/);

  const html = await generateDocumentHtmlBytes({ schema: INVOICE_SCHEMA, state: invState, computed: invComputed, layout: { template: 'crimson', fontStyle: 'serif', stamp: 'paid' } });
  const htmlCheck = await verifyGeneratedDocument(html, 'html');
  assert.equal(htmlCheck.ok, true);
  const htmlStr = new TextDecoder().decode(html);
  assert.match(htmlStr, /INV-2026-99/);
  assert.match(htmlStr, /PAID/);
  assert.match(htmlStr, /Georgia/);

  // 3. Stamps, Typography Presets, Signature & QR Image Embedding + Multi-Format ZIP Bundle
  const tinyPngDataUrl = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
  const enhancedState = {
    ...invState,
    signatureImage: tinyPngDataUrl,
    qrDataUrl: tinyPngDataUrl,
    qrCaption: 'Scan to Pay'
  };
  const enhancedLayout = { template: 'emerald', pageSize: 'a4', orientation: 'portrait', fontStyle: 'serif', stamp: 'approved' };
  const enhancedPdf = await generateDocumentPdfBytes({ schema: INVOICE_SCHEMA, state: enhancedState, computed: invComputed, layout: enhancedLayout });
  const enhancedPdfCheck = await verifyGeneratedDocument(enhancedPdf, 'pdf');
  assert.equal(enhancedPdfCheck.ok, true);
  assert.equal(enhancedPdfCheck.pageCount, 1, 'Standard invoice should fit cleanly on 1 single page');

  // 4. Medium (10 items) stays 1 page; large (25 items) automatically spills to 2+ pages
  const tenItems = Array.from({ length: 10 }, (_, i) => ({ description: `Hardware Kit #${i + 1}`, hsn: '8471', qty: 2, unit: 'pcs', unitPrice: 1200, discountPct: 5, taxPct: 18 }));
  const tenState = { ...INVOICE_SCHEMA.defaults, items: tenItems, documentNumber: 'INV-10' };
  const tenPdfCheck = await verifyGeneratedDocument(
    await generateDocumentPdfBytes({ schema: INVOICE_SCHEMA, state: tenState, computed: calculateDocumentTotals(tenState) }),
    'pdf'
  );
  assert.equal(tenPdfCheck.ok, true);
  assert.equal(tenPdfCheck.pageCount, 1, '10-item commercial invoice should fit on 1 page');

  const fortyItems = Array.from({ length: 40 }, (_, i) => ({ description: `Bulk Commercial Line Item #${i + 1} with Extended Specification`, hsn: '8471', qty: 1, unit: 'pcs', unitPrice: 500, discountPct: 0, taxPct: 18 }));
  const largeState = { ...INVOICE_SCHEMA.defaults, items: fortyItems, documentNumber: 'INV-40' };
  const largePdfCheck = await verifyGeneratedDocument(
    await generateDocumentPdfBytes({ schema: INVOICE_SCHEMA, state: largeState, computed: calculateDocumentTotals(largeState) }),
    'pdf'
  );
  assert.equal(largePdfCheck.ok, true);
  assert.ok(largePdfCheck.pageCount >= 2, '40-item invoice should automatically expand onto multiple pages');

  const zipBytes = await generateDocumentBundleZipBytes({
    schema: INVOICE_SCHEMA,
    state: enhancedState,
    computed: invComputed,
    layout: enhancedLayout,
    baseName: 'INV-2026-99'
  });
  const zipCheck = await verifyGeneratedDocument(zipBytes, 'zip');
  assert.equal(zipCheck.ok, true);
  const bundleZip = await JSZip.loadAsync(zipBytes);
  assert.ok(bundleZip.file('INV-2026-99.pdf'));
  assert.ok(bundleZip.file('INV-2026-99.docx'));
  assert.ok(bundleZip.file('INV-2026-99.xlsx'));
  assert.ok(bundleZip.file('INV-2026-99.csv'));
  assert.ok(bundleZip.file('INV-2026-99.html'));
  assert.ok(bundleZip.file('README.txt'));
});

test('Module 9: Worker /api/assistant & owner settings sanitizer protect secrets and reject unsafe inputs', async () => {
  const sanitized = sanitizeOwnerSettings({
    aiProvider: 'invalid-provider',
    defaultGuide: 'santo',
    buyMeACoffeeUrl: 'http://insecure.example'
  });
  assert.equal(sanitized.aiProvider, 'gemini');
  assert.equal(sanitized.defaultGuide, 'santo');
  assert.equal(sanitizeOwnerSettings({ defaultGuide: 'ava' }).defaultGuide, 'nila');
  assert.equal(sanitized.buyMeACoffeeUrl, 'https://buymeacoffee.com/santhosh01l');

  const resPublic = await workerApi.fetch(new Request('https://everydaykit.example/api/settings/public'), {});
  const publicJson = await resPublic.json();
  assert.equal(publicJson.aiEnabled, false); // no secret configured in empty env

  const resAssistant = await workerApi.fetch(
    new Request('https://everydaykit.example/api/assistant', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: 'help me merge pdfs' })
    }),
    {}
  );
  const assistantJson = await resAssistant.json();
  assert.equal(assistantJson.configured, false);

  const resOwnerSettings = await workerApi.fetch(new Request('https://everydaykit.example/api/owner/settings', { method: 'PUT' }), {});
  assert.equal(resOwnerSettings.status, 401);
});

test('Module 10: Live visitor metrics API, Pages _worker.js router, and SEO sitemap/robots readiness', async () => {
  const visitors = new Map();
  const counters = new Map();

  const mockDb = {
    prepare(sql) {
      return {
        bind(...args) {
          return {
            async run() {
              if (sql.includes('INSERT INTO active_visitors')) {
                visitors.set(args[0], { pagePath: args[1], lastSeenEpoch: args[2] });
              } else if (sql.includes('DELETE FROM active_visitors')) {
                for (const [k, v] of visitors.entries()) {
                  if (v.lastSeenEpoch < args[0]) visitors.delete(k);
                }
              }
              return { success: true };
            },
            async first() {
              if (sql.includes('COUNT(*) as cnt')) {
                let cnt = 0;
                for (const v of visitors.values()) {
                  if (v.lastSeenEpoch >= args[0]) cnt += 1;
                }
                return { cnt };
              }
              return null;
            }
          };
        },
        async run() {
          if (sql.includes("INSERT INTO site_counters (key, value) VALUES ('total_sessions'")) {
            counters.set('total_sessions', (counters.get('total_sessions') || 0) + 1);
          }
          return { success: true };
        },
        async first() {
          if (sql.includes("key = 'total_sessions'")) {
            return { value: counters.get('total_sessions') || 0 };
          }
          return null;
        }
      };
    }
  };

  const pingRes = await workerApi.fetch(
    new Request('https://everydaykit.pages.dev/api/metrics/ping', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionToken: 'sess_test_123456', pagePath: '/', isNewSession: true })
    }),
    { DB: mockDb }
  );
  const pingJson = await pingRes.json();
  assert.equal(pingRes.status, 200);
  assert.equal(pingJson.mode, 'd1-live');
  assert.equal(pingJson.activeUsers, 1);
  assert.equal(pingJson.totalSessions, 1);

  const countRes = await workerApi.fetch(new Request('https://everydaykit.pages.dev/api/metrics/visitors'), { DB: mockDb });
  const countJson = await countRes.json();
  assert.equal(countJson.activeUsers, 1);
  assert.equal(countJson.totalSessions, 1);

  const noDbRes = await workerApi.fetch(new Request('https://everydaykit.pages.dev/api/metrics/visitors'), {});
  const noDbJson = await noDbRes.json();
  assert.equal(noDbJson.mode, 'edge-no-db');
  assert.equal(noDbJson.activeUsers, null);

  // Mock global Durable Object binding (LIVE_METRICS) for multi-user Worker deployments without D1
  const doSessions = new Set();
  let doTotal = 0;
  const mockDoEnv = {
    LIVE_METRICS: {
      idFromName(name) {
        return name;
      },
      get() {
        return {
          async fetch(targetUrl, init) {
            const u = new URL(targetUrl);
            if (u.pathname === '/ping') {
              const b = JSON.parse(init.body);
              doSessions.add(b.sessionToken);
              if (b.isNewSession) doTotal += 1;
              return Response.json({ ok: true, mode: 'do-live', activeUsers: doSessions.size, totalSessions: doTotal });
            }
            return Response.json({ ok: true, mode: 'do-live', activeUsers: doSessions.size, totalSessions: doTotal });
          }
        };
      }
    }
  };

  await workerApi.fetch(
    new Request('https://everydaykit.pages.dev/api/metrics/ping', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionToken: 'user_one_1234', isNewSession: true })
    }),
    mockDoEnv
  );
  const doPing2 = await workerApi.fetch(
    new Request('https://everydaykit.pages.dev/api/metrics/ping', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionToken: 'user_two_5678', isNewSession: true })
    }),
    mockDoEnv
  );
  const doJson2 = await doPing2.json();
  assert.equal(doJson2.mode, 'do-live');
  assert.equal(doJson2.activeUsers, 2);
  assert.equal(doJson2.totalSessions, 2);

  const { default: pagesWorker } = await import('../../../_worker.js');
  const assetRes = await pagesWorker.fetch(new Request('https://everydaykit.pages.dev/index.html'), {
    ASSETS: {
      async fetch() {
        return new Response('asset-ok', { status: 200 });
      }
    }
  });
  assert.equal(await assetRes.text(), 'asset-ok');

  const sitemapXml = fs.readFileSync(resolve('sitemap.xml'), 'utf8');
  assert.match(sitemapXml, /https:\/\/everydaykit\.com\//);
  assert.match(sitemapXml, /<priority>1\.0<\/priority>/);
  assert.match(sitemapXml, /<priority>0\.8<\/priority>/);

  const robotsTxt = fs.readFileSync(resolve('robots.txt'), 'utf8');
  assert.match(robotsTxt, /Disallow:\s*\/owner\//);
  assert.match(robotsTxt, /Sitemap:\s*https:\/\/everydaykit\.com\/sitemap\.xml/);
});

test('Module 11: Multi-region localization covers Asian, Middle East (RTL) & European languages with fallback & persistence', async () => {
  const {
    SUPPORTED_LANGUAGES,
    LANGUAGE_REGIONS,
    getLanguageMeta,
    normalizeLanguageCode,
    getLanguagesByRegion,
    detectBrowserLanguage,
    setLanguage,
    getCurrentLanguage,
    t
  } = await import('../../../js/i18n/i18n.js');

  assert.equal(SUPPORTED_LANGUAGES.length, 21);
  assert.equal(LANGUAGE_REGIONS.length, 4);

  const asian = getLanguagesByRegion('asian').map((l) => l.code);
  assert.deepEqual(asian, ['hi', 'ta', 'zh', 'ja', 'ko', 'id', 'th', 'vi']);

  const middleEast = getLanguagesByRegion('middle-east').map((l) => l.code);
  assert.deepEqual(middleEast, ['ar', 'he', 'fa', 'tr']);

  const european = getLanguagesByRegion('european').map((l) => l.code);
  assert.deepEqual(european, ['es', 'fr', 'de', 'it', 'pt', 'nl', 'pl', 'ru']);

  // Middle East RTL verification
  assert.equal(getLanguageMeta('ar').dir, 'rtl');
  assert.equal(getLanguageMeta('he').dir, 'rtl');
  assert.equal(getLanguageMeta('fa').dir, 'rtl');
  assert.equal(getLanguageMeta('tr').dir, 'ltr');

  // Locale normalization & browser language detection
  assert.equal(normalizeLanguageCode('zh-CN'), 'zh');
  assert.equal(normalizeLanguageCode('fr-FR'), 'fr');
  assert.equal(normalizeLanguageCode('ar_AE'), 'ar');
  assert.equal(normalizeLanguageCode('unknown-xx'), 'en');
  assert.equal(detectBrowserLanguage({ languages: ['ta-IN', 'en-US'] }), 'ta');
  assert.equal(detectBrowserLanguage({ language: 'de-DE' }), 'de');

  // Switching language updates active lookup, variable interpolation, and fallback cleanly
  setLanguage('hi', { applyDom: false, emitEvent: false });
  assert.equal(getCurrentLanguage(), 'hi');
  assert.equal(t('navHome'), 'होम');
  assert.equal(t('heroExploreCta', { count: 550 }), '550 टूल देखें');

  setLanguage('ar', { applyDom: false, emitEvent: false });
  assert.equal(getCurrentLanguage(), 'ar');
  assert.equal(t('navHome'), 'الرئيسية');

  setLanguage('fr', { applyDom: false, emitEvent: false });
  assert.equal(getCurrentLanguage(), 'fr');
  assert.equal(t('navHome'), 'Accueil');

  // Restore English default
  setLanguage('en', { applyDom: false, emitEvent: false });
  assert.equal(getCurrentLanguage(), 'en');
  assert.equal(t('navHome'), 'Home');
});
