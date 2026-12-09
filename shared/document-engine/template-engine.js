/**
 * Document Template, Page Size & Orientation Registry.
 */

export const DOCUMENT_TEMPLATES = Object.freeze([
  { id: 'modern', name: 'Modern Indigo' },
  { id: 'classic', name: 'Classic Corporate' },
  { id: 'emerald', name: 'Emerald Corporate' },
  { id: 'crimson', name: 'Executive Ruby' },
  { id: 'minimal', name: 'Minimal Clean' },
  { id: 'thermal', name: 'POS / Thermal Style' }
]);

export const PAGE_SIZES = Object.freeze([
  { id: 'a4', name: 'A4 Standard' },
  { id: 'receipt', name: '80mm Receipt' }
]);

export const PAGE_ORIENTATIONS = Object.freeze([
  { id: 'portrait', name: 'Portrait' },
  { id: 'landscape', name: 'Landscape' }
]);

export function getPaperClassNames({ template = 'modern', pageSize = 'a4', orientation = 'portrait' } = {}) {
  const tpl = DOCUMENT_TEMPLATES.some((t) => t.id === template) ? template : 'modern';
  const size = PAGE_SIZES.some((s) => s.id === pageSize) ? pageSize : 'a4';
  const orient = PAGE_ORIENTATIONS.some((o) => o.id === orientation) ? orientation : 'portrait';
  return `doc-paper doc-tpl-${tpl} doc-size-${size} doc-orient-${orient}`;
}
