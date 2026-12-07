import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { resolve, join, dirname } from 'node:path';
import {
  SECTORS,
  SUBCATEGORIES,
  NEW_EXPANSION_SUBCATEGORIES,
  ALL_TOOLS,
  PUBLIC_TOOLS,
  getToolById,
  getToolBySlug,
  detectDuplicateTools,
  getRegistryStats
} from '../../config/tool-registry.js';
import { EXPANSION_TOOLS } from '../../config/expansion-catalog.js';
import { EXPANSION_15_GROUPS, EXPANSION_200_TOOLS } from '../../config/expansion-200-catalog.js';
import { DOCUMENT_TOOLS } from '../../config/document-catalog.js';
import { CALCULATOR_CATEGORIES, getAllCalculators } from '../../config/calculator-categories.js';
import { SECTION_DEFINITIONS, getSectionTools } from '../../config/section-collections.js';
import { createSafeStorage } from '../../js/storage.js';
import { toggleFavorite, getFavoriteIds, clearFavorites } from '../../js/favorites.js';
import { recordRecentTool, getRecentTools, getToolUsageCount, clearRecentTools } from '../../js/recent-tools.js';
import { filterTools } from '../../js/search.js';
import { rankSearchResults } from '../../js/components/compact-search.js';
import { sanitizeEventProps, trackEvent, getRecordedAnalyticsBuffer } from '../../js/analytics.js';
import { buildUpiUri, isSafeExternalUrl } from '../../js/donations.js';
import { verifyCloudflareAccessJwt } from '../../workers/owner-api.js';

test('Registry v2.2: 40 sectors, 56 subcategories, 550 tested public tools, 1,400 total, 0 duplicates', () => {
  assert.equal(SECTORS.length, 40);
  assert.equal(SUBCATEGORIES.length, 56);
  assert.equal(NEW_EXPANSION_SUBCATEGORIES.length, 20);
  assert.equal(EXPANSION_TOOLS.length, 200);
  assert.equal(EXPANSION_15_GROUPS.length, 15);
  assert.equal(EXPANSION_200_TOOLS.length, 200);
  assert.equal(DOCUMENT_TOOLS.length, 12);
  assert.equal(PUBLIC_TOOLS.length, 550);
  assert.equal(ALL_TOOLS.length, 1400);

  const stats = getRegistryStats(ALL_TOOLS);
  assert.equal(stats.total, 1400);
  assert.equal(stats.completed, 550);
  assert.equal(stats.pending, 850);

  for (const sector of SECTORS) {
    const sectorTools = PUBLIC_TOOLS.filter((t) => t.sectorId === sector.id);
    assert.ok(sectorTools.length >= 4, `Sector ${sector.id} expected >= 4 tested tools, found ${sectorTools.length}`);
  }

  for (const sub of NEW_EXPANSION_SUBCATEGORIES) {
    const subTools = PUBLIC_TOOLS.filter((t) => t.subcategoryId === sub.id);
    assert.equal(subTools.length, 10, `Subcategory ${sub.id} expected 10 tested tools`);
  }

  assert.deepEqual(detectDuplicateTools(ALL_TOOLS), []);

  for (const tool of PUBLIC_TOOLS) {
    assert.ok(tool.id && tool.slug && tool.sectorId && tool.subcategoryId && tool.createdAt && tool.updatedAt);
    assert.ok(Array.isArray(tool.tags) && tool.tags.length > 0);
    assert.ok(existsSync(resolve(tool.path)), `Missing HTML page: ${tool.path}`);

    const html = readFileSync(resolve(tool.path), 'utf8');
    assert.match(html, new RegExp(`data-tool-id="${tool.id}"`));
    assert.match(html, /<title>.*EverydayKit<\/title>/);
    assert.match(html, /Content-Security-Policy/);
    assert.doesNotMatch(html, /three\.module/i);

    const controllerRel = tool.modulePath.replace(/^\.\//, 'js/');
    assert.ok(existsSync(resolve(controllerRel)), `Missing controller: ${controllerRel}`);
  }
});

test('Security Static Audit: no eval, new Function, unsafe innerHTML, broken imports, or inline styles', () => {
  function walk(dir) {
    const out = [];
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) out.push(...walk(full));
      else out.push(full);
    }
    return out;
  }

  const jsFiles = [...walk(resolve('js')), ...walk(resolve('shared')), ...walk(resolve('templates')), ...walk(resolve('workers'))];
  for (const file of jsFiles) {
    const code = readFileSync(file, 'utf8');
    const stripped = code.replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, '');
    assert.doesNotMatch(stripped, /\beval\s*\(/, `Forbidden eval() in ${file}`);
    assert.doesNotMatch(stripped, /new\s+Function\s*\(/, `Forbidden new Function() in ${file}`);
    assert.doesNotMatch(stripped, /\.innerHTML\s*=/, `Forbidden innerHTML assignment in ${file}`);

    const importMatches = code.matchAll(/(?:import\s+[^'"]*from\s+|import\s*\(\s*)['"](\.[^'"]+)['"]/g);
    for (const m of importMatches) {
      const target = resolve(dirname(file), m[1]);
      assert.ok(existsSync(target), `Broken import "${m[1]}" in ${file} -> ${target}`);
    }
  }

  const htmlFiles = [
    resolve('index.html'),
    resolve('404.html'),
    ...walk(resolve('pages')),
    ...walk(resolve('owner')),
    ...walk(resolve('tools'))
  ];
  for (const file of htmlFiles) {
    const html = readFileSync(file, 'utf8');
    assert.doesNotMatch(html, /\sstyle="/, `Inline style attribute breaks strict style-src 'self' CSP in ${file}`);
  }
});

test('Sitemap, manifests, D1 schema & Cloudflare _routes.json integrity', () => {
  assert.ok(existsSync(resolve('robots.txt')));
  assert.ok(existsSync(resolve('sitemap.xml')));
  assert.ok(existsSync(resolve('manifest.webmanifest')));
  assert.ok(existsSync(resolve('assets/data/sectors-index.json')));
  assert.ok(existsSync(resolve('assets/data/search-index.json')));
  assert.ok(existsSync(resolve('db/schema.sql')));
  assert.ok(existsSync(resolve('db/seed.sql')));
  assert.ok(existsSync(resolve('_routes.json')));

  const routes = JSON.parse(readFileSync(resolve('_routes.json'), 'utf8'));
  assert.deepEqual(routes.include, ['/api/*', '/owner/*']);

  const sitemap = readFileSync(resolve('sitemap.xml'), 'utf8');
  for (const pagePath of [
    'pages/calculators.html',
    'pages/converters.html',
    'pages/document-tools.html',
    'pages/pdf-tools.html',
    'pages/image-tools.html',
    'pages/business-tools.html',
    'pages/productivity.html'
  ]) {
    assert.ok(existsSync(resolve(pagePath)), `Missing section page: ${pagePath}`);
    assert.ok(sitemap.includes(pagePath), `Sitemap missing section page: ${pagePath}`);
  }
  for (const tool of PUBLIC_TOOLS) {
    assert.ok(sitemap.includes(tool.path), `Sitemap missing ${tool.path}`);
  }
});

test('16 Calculator Categories & Horizontal Navbar Sections map existing tools cleanly with zero duplicates', () => {
  assert.equal(CALCULATOR_CATEGORIES.length, 16);
  const seenCalcIds = new Set();
  for (const cat of CALCULATOR_CATEGORIES) {
    assert.ok(cat.id && cat.name && cat.description && cat.icon);
    assert.ok(cat.toolIds.length >= 5, `Calculator category ${cat.id} should have >= 5 tools`);
    for (const id of cat.toolIds) {
      assert.equal(seenCalcIds.has(id), false, `Duplicate calculator ID across categories: ${id}`);
      seenCalcIds.add(id);
      assert.ok(getToolById(id), `Calculator ${id} in ${cat.id} not found in PUBLIC_TOOLS`);
    }
  }
  assert.equal(getAllCalculators().length, seenCalcIds.size);

  for (const secKey of ['converters', 'document-tools', 'pdf-tools', 'image-tools', 'business-tools', 'productivity']) {
    const def = SECTION_DEFINITIONS[secKey];
    assert.ok(def && def.groups.length >= 3);
    assert.ok(getSectionTools(secKey).length >= 12);
    for (const grp of def.groups) {
      for (const id of grp.toolIds) {
        assert.ok(getToolById(id), `Section ${secKey}/${grp.id} missing tool ${id}`);
      }
    }
  }
});

test('Safe Storage: handles unavailable storage and quota exceeded gracefully', () => {
  const unavailable = createSafeStorage(null);
  assert.equal(unavailable.isAvailable(), false);
  const res1 = unavailable.setItem('k', 'v');
  assert.equal(res1.fallbackUsed, true);
  assert.equal(unavailable.getItem('k'), 'v');

  const quotaMock = {
    getItem: () => null,
    setItem: () => {
      const err = new Error('QuotaExceededError');
      err.name = 'QuotaExceededError';
      throw err;
    },
    removeItem: () => {}
  };
  const quotaStore = createSafeStorage(quotaMock);
  const res2 = quotaStore.setJSON('big', { a: 1 });
  assert.equal(res2.ok, false);
  assert.match(res2.error, /quota exceeded/i);
});

test('Search, Filters (Sector/Subcategory/Sort), Favorites & Usage Tracking', () => {
  const mem = new Map();
  const mockStorage = createSafeStorage({
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, v),
    removeItem: (k) => mem.delete(k)
  });

  toggleFavorite('sleep-cycle-calculator', mockStorage);
  assert.deepEqual(getFavoriteIds(mockStorage), ['sleep-cycle-calculator']);
  clearFavorites(mockStorage);
  assert.deepEqual(getFavoriteIds(mockStorage), []);

  recordRecentTool('bmi-calculator', mockStorage);
  recordRecentTool('bmi-calculator', mockStorage);
  recordRecentTool('concrete-volume-bag-calculator', mockStorage);
  assert.equal(getToolUsageCount('bmi-calculator', mockStorage), 2);
  assert.equal(getRecentTools(mockStorage)[0].id, 'concrete-volume-bag-calculator');
  clearRecentTools(mockStorage);

  // Filter by expansion subcategory
  const kitchen = filterTools('', 'all', { subcategory: 'kitchen-food' });
  assert.equal(kitchen.length, 10);

  // Filter by tag
  const cidrMatch = filterTools('cidr', 'all');
  assert.ok(cidrMatch.some((t) => t.id === 'ipv4-subnet-cidr-calculator'));

  // Sort A-Z & Z-A
  const sortedAz = filterTools('', 'kitchen-food', { sortBy: 'az' });
  assert.ok(sortedAz[0].name.localeCompare(sortedAz[1].name) <= 0);
  const sortedZa = rankSearchResults('', PUBLIC_TOOLS, { sector: 'kitchen-food', sortBy: 'za' });
  assert.ok(sortedZa[0].name.localeCompare(sortedZa[1].name) >= 0);

  // Weighted search relevance: exact title match outranks partial description matches
  const mergePdfRanked = rankSearchResults('Merge PDFs', PUBLIC_TOOLS);
  assert.equal(mergePdfRanked[0].id, 'merge-pdf');

  // Capability & format filtering
  const pdfDownloadable = rankSearchResults('', PUBLIC_TOOLS, {
    format: 'PDF',
    capabilities: ['upload', 'download']
  });
  assert.ok(pdfDownloadable.length >= 10);
  assert.ok(pdfDownloadable.every((t) => t.requiresUpload && t.supportsDownload));

  assert.equal(filterTools('zzzz-nonexistent-tool-xyz', 'all').length, 0);
  assert.ok(getToolById('sha256-hash-generator'));
  assert.ok(getToolBySlug('sha256-hash-generator'));
  assert.ok(getToolById('merge-pdf'));
  assert.ok(getToolById('resume-builder'));
});

test('Plausible Analytics Privacy Filter & Cloudflare Access Guard', async () => {
  const safeProps = sanitizeEventProps({ toolId: 'bmi-calculator', userWeight: 80, secretInput: 'abc' });
  assert.deepEqual(safeProps, { toolId: 'bmi-calculator' });

  trackEvent('tool_opened', { toolId: 'bmi-calculator', sectorId: 'health-wellness' });
  const buf = getRecordedAnalyticsBuffer();
  assert.ok(buf.some((e) => e.name === 'tool_opened' && e.props.toolId === 'bmi-calculator'));

  // Worker rejects requests missing Cf-Access-Jwt-Assertion header
  const fakeReq = new Request('https://everydaykit.example/api/owner/overview');
  const authRes = await verifyCloudflareAccessJwt(fakeReq, {});
  assert.equal(authRes.ok, false);
  assert.equal(authRes.status, 401);
});

test('Donations security: validates URL schemes and builds safe UPI URI', () => {
  const uri = buildUpiUri({ upiId: 'test@upi', payeeName: 'EverydayKit', amount: 100, note: 'Thanks' });
  assert.ok(uri.startsWith('upi://pay?'));
  assert.equal(isSafeExternalUrl(uri, ['upi:']), true);
  assert.equal(isSafeExternalUrl('javascript:alert(1)', ['https:', 'upi:']), false);
  assert.equal(isSafeExternalUrl('https://buymeacoffee.com/test', ['https:']), true);
});
