import { SITE_CONFIG } from '../config/site-config.js';
import { safeStorage } from './storage.js';

const KEY = SITE_CONFIG.storageKeys.recentFiles || 'everydaykit_recent_files';
const MAX_ITEMS = 6;

export function getRecentFiles(storage = safeStorage) {
  const list = storage.getJSON(KEY, []);
  return Array.isArray(list) ? list : [];
}

export function recordRecentFile(meta, storage = safeStorage) {
  if (!meta || !meta.name) return getRecentFiles(storage);
  const entry = {
    name: String(meta.name).slice(0, 120),
    kind: String(meta.kind || 'File').slice(0, 40),
    sizeBytes: Math.max(0, Number(meta.sizeBytes) || 0),
    toolId: String(meta.toolId || ''),
    toolName: String(meta.toolName || ''),
    toolPath: String(meta.toolPath || ''),
    timestamp: new Date().toISOString()
  };

  const prev = getRecentFiles(storage).filter((x) => !(x.name === entry.name && x.sizeBytes === entry.sizeBytes));
  const next = [entry, ...prev].slice(0, MAX_ITEMS);
  storage.setJSON(KEY, next);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('everydaykit:recent-files-changed', { detail: next }));
  }
  return next;
}

export function clearRecentFiles(storage = safeStorage) {
  storage.removeItem(KEY);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('everydaykit:recent-files-changed', { detail: [] }));
  }
}
