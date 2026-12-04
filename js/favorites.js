import { SITE_CONFIG } from '../config/site-config.js';
import { getToolById } from '../config/tool-registry.js';
import { safeStorage } from './storage.js';

const FAV_KEY = SITE_CONFIG.storageKeys.favorites;

export function getFavoriteIds(storage = safeStorage) {
  const raw = storage.getJSON(FAV_KEY, []);
  if (!Array.isArray(raw)) return [];
  return raw.filter((id) => typeof id === 'string' && getToolById(id) !== null);
}

export function isFavorite(toolId, storage = safeStorage) {
  return getFavoriteIds(storage).includes(toolId);
}

export function toggleFavorite(toolId, storage = safeStorage) {
  if (!getToolById(toolId)) return { favorites: getFavoriteIds(storage), added: false };
  const current = getFavoriteIds(storage);
  const exists = current.includes(toolId);
  const next = exists ? current.filter((id) => id !== toolId) : [...current, toolId];
  storage.setJSON(FAV_KEY, next);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('everydaykit:favorites-changed', { detail: { favorites: next, toolId, added: !exists } }));
  }
  return { favorites: next, added: !exists };
}

export function clearFavorites(storage = safeStorage) {
  storage.setJSON(FAV_KEY, []);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('everydaykit:favorites-changed', { detail: { favorites: [] } }));
  }
}
