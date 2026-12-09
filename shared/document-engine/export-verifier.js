import { PDFDocument } from '../../assets/vendor/pdf-lib.esm.js';
import JSZip from '../../assets/vendor/jszip.esm.js';

function startsWith(bytes, sig) {
  if (!bytes || bytes.length < sig.length) return false;
  for (let i = 0; i < sig.length; i++) {
    if (bytes[i] !== sig[i]) return false;
  }
  return true;
}

const OOXML_REQUIRED_PARTS = Object.freeze({
  docx: ['[Content_Types].xml', '_rels/.rels', 'word/document.xml'],
  xlsx: ['[Content_Types].xml', '_rels/.rels', 'xl/workbook.xml', 'xl/worksheets/sheet1.xml'],
  pptx: ['[Content_Types].xml', '_rels/.rels', 'ppt/presentation.xml', 'ppt/slides/slide1.xml']
});

/**
 * Verifies file signatures, archive structure, and page counts before download.
 */
export async function verifyGeneratedDocument(bytesInput, expectedFormat = 'pdf') {
  const bytes = bytesInput instanceof Uint8Array ? bytesInput : new Uint8Array(bytesInput || 0);
  const fmt = String(expectedFormat || '').toLowerCase();

  if (bytes.length < 32) {
    return { ok: false, error: `Generated ${fmt.toUpperCase()} output is empty or truncated (${bytes.length} bytes).` };
  }

  if (fmt === 'pdf') {
    if (!startsWith(bytes, [0x25, 0x50, 0x44, 0x46, 0x2d])) {
      return { ok: false, error: 'PDF verification failed: missing %PDF- file signature.' };
    }
    try {
      const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      const pageCount = doc.getPageCount();
      if (pageCount < 1) {
        return { ok: false, error: 'PDF verification failed: document contains zero pages.' };
      }
      return { ok: true, format: 'pdf', pageCount, sizeBytes: bytes.length };
    } catch (err) {
      return { ok: false, error: `PDF structural verification failed: ${err.message || 'corrupt PDF'}` };
    }
  }

  if (OOXML_REQUIRED_PARTS[fmt]) {
    if (!startsWith(bytes, [0x50, 0x4b, 0x03, 0x04])) {
      return { ok: false, error: `${fmt.toUpperCase()} verification failed: missing PK ZIP signature.` };
    }
    try {
      const zip = await JSZip.loadAsync(bytes);
      const names = new Set(Object.keys(zip.files));
      const missing = OOXML_REQUIRED_PARTS[fmt].filter((req) => !names.has(req));
      if (missing.length > 0) {
        return { ok: false, error: `${fmt.toUpperCase()} incomplete package: missing ${missing.join(', ')}.` };
      }
      return { ok: true, format: fmt, entriesCount: names.size, sizeBytes: bytes.length };
    } catch (err) {
      return { ok: false, error: `${fmt.toUpperCase()} ZIP verification failed: ${err.message || 'corrupt archive'}` };
    }
  }

  if (fmt === 'png') {
    if (!startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]) || bytes.length < 24) {
      return { ok: false, error: 'PNG verification failed: invalid PNG header.' };
    }
    const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const width = dv.getUint32(16, false);
    const height = dv.getUint32(20, false);
    if (width <= 0 || height <= 0) {
      return { ok: false, error: 'PNG verification failed: zero image dimensions.' };
    }
    return { ok: true, format: 'png', width, height, sizeBytes: bytes.length };
  }

  if (fmt === 'csv' || fmt === 'html') {
    const sample = new TextDecoder('utf-8', { fatal: false }).decode(bytes.slice(0, 512));
    if (!sample.trim()) {
      return { ok: false, error: `${fmt.toUpperCase()} verification failed: output is empty.` };
    }
    if (fmt === 'html' && !/<!doctype html|<html/i.test(sample)) {
      return { ok: false, error: 'HTML verification failed: missing HTML document wrapper.' };
    }
    return { ok: true, format: fmt, sizeBytes: bytes.length };
  }

  if (fmt === 'zip') {
    if (!startsWith(bytes, [0x50, 0x4b, 0x03, 0x04])) {
      return { ok: false, error: 'ZIP verification failed: missing PK ZIP signature.' };
    }
    try {
      const zip = await JSZip.loadAsync(bytes);
      const count = Object.keys(zip.files).length;
      if (count < 1) {
        return { ok: false, error: 'ZIP verification failed: archive contains zero files.' };
      }
      return { ok: true, format: 'zip', entriesCount: count, sizeBytes: bytes.length };
    } catch (err) {
      return { ok: false, error: `ZIP verification failed: ${err.message || 'corrupt archive'}` };
    }
  }

  return { ok: true, format: fmt, sizeBytes: bytes.length };
}

/**
 * Parses human page range strings like "1,3-4" into 0-based page indices.
 */
export function parsePageRange(rangeText, totalPages) {
  const clean = String(rangeText || 'all').trim().toLowerCase();
  if (!clean || clean === 'all') {
    return Array.from({ length: totalPages }, (_, i) => i);
  }
  const indices = new Set();
  for (const part of clean.split(',')) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    if (trimmed.includes('-')) {
      const [aRaw, bRaw] = trimmed.split('-');
      const a = Math.max(1, parseInt(aRaw, 10) || 1);
      const b = Math.min(totalPages, parseInt(bRaw, 10) || totalPages);
      for (let p = Math.min(a, b); p <= Math.max(a, b); p++) {
        if (p >= 1 && p <= totalPages) indices.add(p - 1);
      }
    } else {
      const p = parseInt(trimmed, 10);
      if (p >= 1 && p <= totalPages) indices.add(p - 1);
    }
  }
  return [...indices].sort((a, b) => a - b);
}
