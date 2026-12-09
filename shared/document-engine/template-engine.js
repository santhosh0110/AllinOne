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

export const DOCUMENT_FONTS = Object.freeze([
  { id: 'sans', name: 'Font: Modern Sans' },
  { id: 'serif', name: 'Font: Executive Serif' },
  { id: 'mono', name: 'Font: Technical Mono' }
]);

export const DOCUMENT_STAMPS = Object.freeze([
  { id: 'none', name: 'No Stamp' },
  { id: 'draft', name: 'Stamp: DRAFT' },
  { id: 'paid', name: 'Stamp: PAID' },
  { id: 'approved', name: 'Stamp: APPROVED' },
  { id: 'confidential', name: 'Stamp: CONFIDENTIAL' },
  { id: 'urgent', name: 'Stamp: URGENT' }
]);

export function getPaperClassNames({
  template = 'modern',
  pageSize = 'a4',
  orientation = 'portrait',
  fontStyle = 'sans',
  stamp = 'none'
} = {}) {
  const tpl = DOCUMENT_TEMPLATES.some((t) => t.id === template) ? template : 'modern';
  const size = PAGE_SIZES.some((s) => s.id === pageSize) ? pageSize : 'a4';
  const orient = PAGE_ORIENTATIONS.some((o) => o.id === orientation) ? orientation : 'portrait';
  const font = DOCUMENT_FONTS.some((f) => f.id === fontStyle) ? fontStyle : 'sans';
  const st = DOCUMENT_STAMPS.some((s) => s.id === stamp) ? stamp : 'none';
  const fontCls = font !== 'sans' ? ` doc-font-${font}` : '';
  const stampCls = st !== 'none' ? ` doc-stamp-${st}` : '';
  return `doc-paper doc-tpl-${tpl} doc-size-${size} doc-orient-${orient}${fontCls}${stampCls}`;
}
