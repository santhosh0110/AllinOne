import { SITE_CONFIG } from '../config/site-config.js';
import { safeStorage } from './storage.js';

const THEME_KEY = SITE_CONFIG.storageKeys.theme;
const LOOK_KEY = SITE_CONFIG.storageKeys.look || 'everydaykit_look';

export function getThemePreference() {
  const saved = safeStorage.getItem(THEME_KEY, 'dark');
  return saved === 'light' || saved === 'dark' || saved === 'system' ? saved : 'dark';
}

export function resolveTheme(pref = getThemePreference()) {
  if (pref === 'light' || pref === 'dark') return pref;
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'dark';
}

export function getLookPreference() {
  const saved = safeStorage.getItem(LOOK_KEY, 'aurora');
  return saved === 'studio' || saved === 'aurora' ? saved : 'aurora';
}

export function applyTheme(pref = getThemePreference(), look = getLookPreference()) {
  const resolved = resolveTheme(pref);
  const resolvedLook = look === 'studio' ? 'studio' : 'aurora';
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', resolved);
    document.documentElement.setAttribute('data-look', resolvedLook);
    document.documentElement.dataset.themePreference = pref;
    window.dispatchEvent(new CustomEvent('everydaykit:theme-changed', {
      detail: { preference: pref, resolved, look: resolvedLook }
    }));
  }
  return resolved;
}

export function setThemePreference(pref) {
  const valid = pref === 'light' || pref === 'dark' || pref === 'system' ? pref : 'system';
  safeStorage.setItem(THEME_KEY, valid);
  return applyTheme(valid, getLookPreference());
}

export function toggleTheme() {
  const currentResolved = resolveTheme();
  const next = currentResolved === 'dark' ? 'light' : 'dark';
  return setThemePreference(next);
}

export function setLookPreference(look) {
  const valid = look === 'studio' ? 'studio' : 'aurora';
  safeStorage.setItem(LOOK_KEY, valid);
  applyTheme(getThemePreference(), valid);
  return valid;
}

export function toggleLook() {
  const current = getLookPreference();
  const next = current === 'studio' ? 'aurora' : 'studio';
  return setLookPreference(next);
}

export function initThemeListener() {
  applyTheme();
  if (typeof window !== 'undefined' && window.matchMedia) {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', () => {
      if (getThemePreference() === 'system') {
        applyTheme('system', getLookPreference());
      }
    });
  }
}
