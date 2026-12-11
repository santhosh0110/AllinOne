/**
 * EverydayKit 2.0 Service Worker (Classic Script for Universal Browser Compatibility)
 * - Caches app shell, CSS, JS core, icons, and catalog metadata
 * - Progressively caches visited tool HTML pages & modules (avoids downloading all 446 tools at install)
 * - NEVER caches /api/*, /owner/*, non-GET requests, blob:, or user-uploaded files
 */
const CACHE_VERSION = 'v3.9.0';
const SHELL_CACHE = 'everydaykit-shell-' + CACHE_VERSION;
const RUNTIME_CACHE = 'everydaykit-tools-' + CACHE_VERSION;

const SHELL_ASSETS = [
  './',
  './index.html',
  './pages/offline.html',
  './pages/all-tools.html',
  './manifest.webmanifest',
  './assets/favicon.svg',
  './assets/icons/icon-192.png',
  './assets/data/sectors-index.json',
  './assets/data/search-index.json',
  './css/variables.css',
  './css/reset.css',
  './css/themes.css',
  './css/layout.css',
  './css/components.css',
  './css/components/language-modal.css',
  './css/responsive.css',
  './js/theme-init.js',
  './js/app.js',
  './js/components/custom-select.js',
  './js/i18n/languages.js',
  './js/i18n/translations-base.js',
  './js/i18n/locales-asian.js',
  './js/i18n/locales-middle-east.js',
  './js/i18n/locales-european.js',
  './js/i18n/i18n.js',
  './js/components/language-modal.js',
  './assets/vendor/lucide.esm.js',
  './assets/vendor/qrcode.esm.js'
];

function swShouldBypass(urlString, method) {
  if (String(method || 'GET').toUpperCase() !== 'GET') return true;
  try {
    const parsed = new URL(urlString, self.location.origin);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return true;
    if (parsed.pathname.startsWith('/api/') || parsed.pathname.startsWith('/owner/')) return true;
    return false;
  } catch (e) {
    return true;
  }
}

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(SHELL_CACHE).then(function (cache) {
      return Promise.allSettled(
        SHELL_ASSETS.map(function (url) { return cache.add(url); })
      );
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys
          .filter(function (k) { return k !== SHELL_CACHE && k !== RUNTIME_CACHE; })
          .map(function (k) { return caches.delete(k); })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener('message', function (event) {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', function (event) {
  const req = event.request;
  if (swShouldBypass(req.url, req.method)) return;

  const reqUrl = new URL(req.url);
  if (reqUrl.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then(function (res) {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(RUNTIME_CACHE).then(function (cache) { cache.put(req, copy); });
          }
          return res;
        })
        .catch(function () {
          return caches.match(req).then(function (cached) {
            return cached || caches.match('./pages/offline.html');
          });
        })
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(function (cached) {
      const networkPromise = fetch(req)
        .then(function (res) {
          if (res && res.ok) {
            const copy = res.clone();
            const isCore = reqUrl.pathname.indexOf('/assets/vendor/') !== -1 || reqUrl.pathname.indexOf('/css/') !== -1;
            caches.open(isCore ? SHELL_CACHE : RUNTIME_CACHE).then(function (cache) { cache.put(req, copy); });
          }
          return res;
        })
        .catch(function () {
          return cached;
        });
      return cached || networkPromise;
    })
  );
});
