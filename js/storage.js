import { SITE_CONFIG } from '../config/site-config.js';

const memoryFallback = new Map();

function getStorageBackend(customBackend) {
  if (customBackend) return customBackend;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function createSafeStorage(customBackend = null) {
  let lastError = null;

  function isAvailable() {
    const backend = getStorageBackend(customBackend);
    if (!backend) return false;
    try {
      const probe = '__everydaykit_probe__';
      backend.setItem(probe, '1');
      backend.removeItem(probe);
      return true;
    } catch {
      return false;
    }
  }

  function getItem(key, fallback = null) {
    const backend = getStorageBackend(customBackend);
    if (backend) {
      try {
        const raw = backend.getItem(key);
        return raw === null ? fallback : raw;
      } catch (err) {
        lastError = err;
      }
    }
    return memoryFallback.has(key) ? memoryFallback.get(key) : fallback;
  }

  function setItem(key, value) {
    const str = String(value);
    memoryFallback.set(key, str);
    const backend = getStorageBackend(customBackend);
    if (!backend) {
      return { ok: false, fallbackUsed: true, error: 'Browser storage is unavailable; using temporary session memory.' };
    }
    try {
      backend.setItem(key, str);
      lastError = null;
      return { ok: true, fallbackUsed: false, error: null };
    } catch (err) {
      lastError = err;
      const isQuota = err && (err.name === 'QuotaExceededError' || err.code === 22);
      return {
        ok: false,
        fallbackUsed: true,
        error: isQuota
          ? 'Browser storage quota exceeded. Clear old notes, history, or site data to save permanently.'
          : 'Unable to persist data to browser storage.'
      };
    }
  }

  function getJSON(key, fallback) {
    const raw = getItem(key, null);
    if (raw === null) return fallback;
    try {
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  function setJSON(key, value) {
    try {
      return setItem(key, JSON.stringify(value));
    } catch {
      return { ok: false, fallbackUsed: false, error: 'Failed to serialize data for storage.' };
    }
  }

  function removeItem(key) {
    memoryFallback.delete(key);
    const backend = getStorageBackend(customBackend);
    if (!backend) return;
    try {
      backend.removeItem(key);
    } catch (err) {
      lastError = err;
    }
  }

  function clearAppKeys() {
    Object.values(SITE_CONFIG.storageKeys).forEach((key) => removeItem(key));
  }

  function getLastError() {
    return lastError;
  }

  return {
    isAvailable,
    getItem,
    setItem,
    getJSON,
    setJSON,
    removeItem,
    clearAppKeys,
    getLastError
  };
}

export const safeStorage = createSafeStorage();
