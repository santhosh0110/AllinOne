import { safeStorage } from '../storage.js';
import {
  SUPPORTED_LANGUAGES,
  LANGUAGE_REGIONS,
  getLanguageMeta,
  normalizeLanguageCode,
  getLanguagesByRegion,
  detectBrowserLanguage
} from './languages.js';
import { EN_TRANSLATIONS, STATIC_TEXT_TO_KEY } from './translations-base.js';
import { ASIAN_LOCALES } from './locales-asian.js';
import { MIDDLE_EAST_LOCALES } from './locales-middle-east.js';
import { EUROPEAN_LOCALES } from './locales-european.js';

export const LANG_STORAGE_KEY = 'everydaykit_language';

const TRANSLATIONS = {
  en: EN_TRANSLATIONS,
  ...ASIAN_LOCALES,
  ...MIDDLE_EAST_LOCALES,
  ...EUROPEAN_LOCALES
};

let currentLang = 'en';

export {
  SUPPORTED_LANGUAGES,
  LANGUAGE_REGIONS,
  getLanguageMeta,
  normalizeLanguageCode,
  getLanguagesByRegion,
  detectBrowserLanguage,
  TRANSLATIONS
};

export function getCurrentLanguage() {
  if (typeof document !== 'undefined' && document.documentElement?.lang) {
    const docLang = normalizeLanguageCode(document.documentElement.lang);
    if (TRANSLATIONS[docLang]) return docLang;
  }
  const saved = safeStorage.getItem(LANG_STORAGE_KEY, null);
  return saved ? normalizeLanguageCode(saved) : currentLang;
}

export function getCurrentLanguageMeta() {
  return getLanguageMeta(getCurrentLanguage());
}

export function t(key, vars = {}) {
  const lang = getCurrentLanguage();
  const dict = TRANSLATIONS[lang] || EN_TRANSLATIONS;
  let template = dict[key] ?? EN_TRANSLATIONS[key] ?? String(key);

  for (const [k, v] of Object.entries(vars || {})) {
    template = template.replaceAll(`{${k}}`, String(v));
  }
  return template;
}

export function formatLocalizedNumber(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return String(value ?? '');
  try {
    return num.toLocaleString(getCurrentLanguage());
  } catch {
    return num.toLocaleString();
  }
}

function applySingleElementTranslation(elNode) {
  const key = elNode.dataset?.i18n;
  if (key) {
    let vars = {};
    if (elNode.dataset.i18nVars) {
      try {
        vars = JSON.parse(elNode.dataset.i18nVars);
      } catch {
        vars = {};
      }
    }
    elNode.textContent = t(key, vars);
  }
  if (elNode.dataset?.i18nPlaceholder) {
    elNode.setAttribute('placeholder', t(elNode.dataset.i18nPlaceholder));
  }
  if (elNode.dataset?.i18nAriaLabel) {
    elNode.setAttribute('aria-label', t(elNode.dataset.i18nAriaLabel));
  }
  if (elNode.dataset?.i18nTitle) {
    elNode.setAttribute('title', t(elNode.dataset.i18nTitle));
  }
}

export function applyDocumentTranslations(root = typeof document !== 'undefined' ? document : null) {
  if (!root) return;

  const nodes = root.querySelectorAll('[data-i18n], [data-i18n-placeholder], [data-i18n-aria-label], [data-i18n-title]');
  nodes.forEach(applySingleElementTranslation);

  // Also translate common static HTML headings/buttons/badges across all pages losslessly
  const candidates = root.querySelectorAll('h1, h2, h3, a.btn, button.btn, .hero-status-pill span, .hero-kpi-label, #live-users-sub, .recent-files-box strong');
  for (const elNode of candidates) {
    if (elNode.dataset?.i18n) continue;
    // Skip elements that contain nested markup besides plain text
    if (elNode.children.length > 0) continue;

    if (!elNode.dataset.i18nOrigText) {
      const raw = (elNode.textContent || '').trim();
      if (STATIC_TEXT_TO_KEY[raw]) {
        elNode.dataset.i18nOrigText = raw;
      }
    }

    const orig = elNode.dataset.i18nOrigText;
    if (orig && STATIC_TEXT_TO_KEY[orig]) {
      const key = STATIC_TEXT_TO_KEY[orig];
      elNode.textContent = getCurrentLanguage() === 'en' ? orig : t(key);
    }
  }
}

export function applyLanguageToDocument(code) {
  const meta = getLanguageMeta(code);
  currentLang = meta.code;
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.lang = meta.code;
    document.documentElement.dir = meta.dir;
    document.documentElement.setAttribute('data-lang-region', meta.region);
    if (document.body) {
      document.body.classList.toggle('is-rtl', meta.dir === 'rtl');
    }
  }
  return meta;
}

export function setLanguage(code, { persist = true, applyDom = true, emitEvent = true } = {}) {
  const meta = getLanguageMeta(code);
  currentLang = meta.code;
  if (persist) {
    safeStorage.setItem(LANG_STORAGE_KEY, meta.code);
  }
  if (applyDom) {
    applyLanguageToDocument(meta.code);
    applyDocumentTranslations();
  }
  if (emitEvent && typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('everydaykit:language-changed', {
      detail: { code: meta.code, dir: meta.dir, region: meta.region, meta }
    }));
  }
  return meta;
}

export function onLanguageChange(handler) {
  if (typeof window === 'undefined' || typeof handler !== 'function') return () => {};
  const wrapped = (evt) => handler(evt.detail);
  window.addEventListener('everydaykit:language-changed', wrapped);
  return () => window.removeEventListener('everydaykit:language-changed', wrapped);
}

export function initI18n() {
  let targetCode = 'en';
  if (typeof window !== 'undefined') {
    try {
      const urlParam = new URLSearchParams(window.location.search).get('lang');
      if (urlParam) {
        targetCode = normalizeLanguageCode(urlParam);
        safeStorage.setItem(LANG_STORAGE_KEY, targetCode);
      } else {
        const saved = safeStorage.getItem(LANG_STORAGE_KEY, null);
        if (saved) targetCode = normalizeLanguageCode(saved);
      }
    } catch {
      const saved = safeStorage.getItem(LANG_STORAGE_KEY, null);
      if (saved) targetCode = normalizeLanguageCode(saved);
    }
  }
  const meta = applyLanguageToDocument(targetCode);
  applyDocumentTranslations();
  return meta;
}
