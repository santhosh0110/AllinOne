import { SITE_CONFIG } from '../config/site-config.js';
import { getToolById } from '../config/tool-registry.js';
import { safeStorage } from './storage.js';

const RECENT_KEY = SITE_CONFIG.storageKeys.recent;
const USAGE_KEY = 'everydaykit_usage_counts';

export function getRecentTools(storage = safeStorage) {
  const raw = storage.getJSON(RECENT_KEY, []);
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((entry) => entry && typeof entry.id === 'string' && getToolById(entry.id))
    .slice(0, SITE_CONFIG.maxRecentTools);
}

export function getUsageCounts(storage = safeStorage) {
  const raw = storage.getJSON(USAGE_KEY, {});
  return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
}

export function getToolUsageCount(toolId, storage = safeStorage) {
  const counts = getUsageCounts(storage);
  return Number(counts[toolId]) || 0;
}

export function recordRecentTool(toolId, storage = safeStorage) {
  if (!getToolById(toolId)) return getRecentTools(storage);
  const current = getRecentTools(storage).filter((entry) => entry.id !== toolId);
  const next = [{ id: toolId, openedAt: Date.now() }, ...current].slice(0, SITE_CONFIG.maxRecentTools);
  storage.setJSON(RECENT_KEY, next);

  const counts = getUsageCounts(storage);
  counts[toolId] = (Number(counts[toolId]) || 0) + 1;
  storage.setJSON(USAGE_KEY, counts);

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('everydaykit:recent-changed'));
  }
  return next;
}

export function clearRecentTools(storage = safeStorage) {
  storage.removeItem(RECENT_KEY);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('everydaykit:recent-changed'));
  }
}
