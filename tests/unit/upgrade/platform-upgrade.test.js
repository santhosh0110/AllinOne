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
  generateDocumentPdfBytes,
  generateDocxBytes,
  generateXlsxBytes,
  generatePptxBytes
} from '../../../shared/document-engine/office-export.js';
import {
  verifyGeneratedDocument,
  parsePageRange
} from '../../../shared/document-engine/export-verifier.js';
import { STRUCTURED_DOC_SCHEMAS } from '../../../templates/documents/structured-docs.js';
import workerApi, { sanitizeOwnerSettings } from '../../../workers/owner-api.js';

function createMemStorage() {
  const m = new Map();
  return createSafeStorage({
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, v),
    removeItem: (k) => m.delete(k)
  });
}

test('Module 2: Ava & Alex GLB binary assets exist with valid glTF magic header and 9 animations', () => {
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
  const prefs = saveGuidePreferences({ character: 'alex', intensity: 'high', animationsEnabled: false }, store);
  assert.equal(prefs.character, 'alex');
  assert.equal(prefs.intensity, 'high');
  assert.equal(prefs.animationsEnabled, false);
  assert.equal(getGuidePreferences(store).character, 'alex');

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

test('Module 7: Verified PDF (page slicing), DOCX, XLSX & PPTX document export builders', async () => {
  const schema = STRUCTURED_DOC_SCHEMAS['resume-builder'];
  const state = { ...schema.defaults, ...(schema.sampleOverrides || {}), documentNumber: 'CV-42' };
  const computed = { finalTotal: 0 };

  const pdfAll = await generateDocumentPdfBytes({ schema, state, computed, pageRange: 'all' });
  const pdfCheck = await verifyGeneratedDocument(pdfAll, 'pdf');
  assert.equal(pdfCheck.ok, true);
  assert.ok(pdfCheck.pageCount >= 1);

  assert.deepEqual(parsePageRange('1,3-4', 5), [0, 2, 3]);

  const docx = await generateDocxBytes({ schema, state, computed });
  const docxCheck = await verifyGeneratedDocument(docx, 'docx');
  assert.equal(docxCheck.ok, true);

  const xlsx = await generateXlsxBytes({ schema, state, computed });
  const xlsxCheck = await verifyGeneratedDocument(xlsx, 'xlsx');
  assert.equal(xlsxCheck.ok, true);

  const pptx = await generatePptxBytes({ schema, state, computed });
  const pptxCheck = await verifyGeneratedDocument(pptx, 'pptx');
  assert.equal(pptxCheck.ok, true);
});

test('Module 9: Worker /api/assistant & owner settings sanitizer protect secrets and reject unsafe inputs', async () => {
  const sanitized = sanitizeOwnerSettings({
    aiProvider: 'invalid-provider',
    defaultGuide: 'alex',
    buyMeACoffeeUrl: 'http://insecure.example'
  });
  assert.equal(sanitized.aiProvider, 'gemini');
  assert.equal(sanitized.defaultGuide, 'alex');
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
