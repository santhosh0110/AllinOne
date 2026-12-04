/**
 * Client-Side PDF Processing Engine powered by vendored pdf-lib & pdfjs-dist.
 * All mutations verify output PDF integrity via PDFDocument.load() before returning.
 */
import { PDFDocument, StandardFonts, rgb, degrees } from '../../assets/vendor/pdf-lib.esm.js';
import JSZip from '../../assets/vendor/jszip.esm.js';

export function parsePageRange(expr, totalPages) {
  const raw = String(expr || '').trim().toLowerCase();
  if (!raw || raw === 'all' || raw === '*') {
    return Array.from({ length: totalPages }, (_, i) => i);
  }
  const indices = [];
  const seen = new Set();
  for (const part of raw.split(',')) {
    const token = part.trim();
    if (!token) continue;
    const rangeMatch = /^(\d+)\s*-\s*(\d+)$/.exec(token);
    if (rangeMatch) {
      let a = Number(rangeMatch[1]);
      let b = Number(rangeMatch[2]);
      const step = a <= b ? 1 : -1;
      for (let p = a; step > 0 ? p <= b : p >= b; p += step) {
        if (p < 1 || p > totalPages) throw new Error(`Page ${p} is out of range (1–${totalPages}).`);
        const idx = p - 1;
        if (!seen.has(idx)) {
          seen.add(idx);
          indices.push(idx);
        }
      }
    } else if (/^\d+$/.test(token)) {
      const p = Number(token);
      if (p < 1 || p > totalPages) throw new Error(`Page ${p} is out of range (1–${totalPages}).`);
      const idx = p - 1;
      if (!seen.has(idx)) {
        seen.add(idx);
        indices.push(idx);
      }
    } else {
      throw new Error(`Invalid page range token "${token}". Use formats like "1-3, 5".`);
    }
  }
  if (indices.length === 0) throw new Error('Select at least one valid page number.');
  return indices;
}

export async function loadPdfSafely(bytes) {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || 0);
  if (arr.length === 0) throw new Error('Uploaded PDF is empty.');
  try {
    return await PDFDocument.load(arr, { ignoreEncryption: false });
  } catch (err) {
    const msg = err && err.message ? err.message : '';
    if (/encrypt/i.test(msg)) {
      throw new Error('This PDF is encrypted or password-protected. Unlock it cleanly before modifying pages in the browser.');
    }
    throw new Error(`Invalid or corrupted PDF structure${msg ? `: ${msg}` : '.'}`);
  }
}

export async function verifyAndSavePdf(doc, saveOptions = {}) {
  const saved = await doc.save(saveOptions);
  const check = await PDFDocument.load(saved, { ignoreEncryption: true });
  return {
    bytes: saved,
    pageCount: check.getPageCount(),
    sizeBytes: saved.byteLength
  };
}

export async function mergePdfs(pdfBytesList) {
  if (!Array.isArray(pdfBytesList) || pdfBytesList.length < 2) {
    throw new Error('Upload at least 2 PDF files to merge.');
  }
  const merged = await PDFDocument.create();
  for (const bytes of pdfBytesList) {
    const src = await loadPdfSafely(bytes);
    const copied = await merged.copyPages(src, src.getPageIndices());
    copied.forEach((p) => merged.addPage(p));
  }
  return verifyAndSavePdf(merged, { useObjectStreams: true });
}

export async function splitPdf(bytes, rangeExpr = 'all') {
  const src = await loadPdfSafely(bytes);
  const total = src.getPageCount();
  const raw = String(rangeExpr || '').trim().toLowerCase();

  // Burst every page into separate PDFs + ZIP
  if (!raw || raw === 'all' || raw === 'burst') {
    const zip = new JSZip();
    const parts = [];
    for (let i = 0; i < total; i++) {
      const outDoc = await PDFDocument.create();
      const [pg] = await outDoc.copyPages(src, [i]);
      outDoc.addPage(pg);
      const res = await verifyAndSavePdf(outDoc);
      const name = `page-${String(i + 1).padStart(3, '0')}.pdf`;
      zip.file(name, res.bytes);
      parts.push({ name, ...res });
    }
    const zipBytes = await zip.generateAsync({ type: 'uint8array' });
    return { parts, zipBytes, mode: 'burst', totalPages: total };
  }

  // Otherwise split selected range into a PDF cleanly
  const indices = parsePageRange(raw, total);
  const outDoc = await PDFDocument.create();
  const copied = await outDoc.copyPages(src, indices);
  copied.forEach((p) => outDoc.addPage(p));
  const res = await verifyAndSavePdf(outDoc);
  return { parts: [{ name: 'split-selection.pdf', ...res }], zipBytes: null, mode: 'range', totalPages: total };
}

export async function compressPdf(bytes) {
  const src = await loadPdfSafely(bytes);
  const rebuilt = await PDFDocument.create();
  const copied = await rebuilt.copyPages(src, src.getPageIndices());
  copied.forEach((p) => rebuilt.addPage(p));
  rebuilt.setTitle('');
  rebuilt.setAuthor('');
  rebuilt.setSubject('');
  rebuilt.setProducer('EverydayKit Local Optimizer');
  rebuilt.setCreator('EverydayKit');
  return verifyAndSavePdf(rebuilt, { useObjectStreams: true, addDefaultPage: false });
}

export async function rotatePdfPages(bytes, angleDeg = 90, rangeExpr = 'all') {
  const angle = Number(angleDeg);
  if (![90, 180, 270, -90].includes(angle)) {
    throw new Error('Rotation angle must be 90, 180, 270, or -90 degrees.');
  }
  const doc = await loadPdfSafely(bytes);
  const indices = parsePageRange(rangeExpr, doc.getPageCount());
  for (const idx of indices) {
    const page = doc.getPage(idx);
    const current = page.getRotation().angle || 0;
    page.setRotation(degrees((current + angle + 360) % 360));
  }
  return verifyAndSavePdf(doc, { useObjectStreams: true });
}

export async function reorderPdfPages(bytes, sequenceExpr) {
  const src = await loadPdfSafely(bytes);
  const total = src.getPageCount();
  const tokens = String(sequenceExpr || '').split(',').map((s) => s.trim()).filter(Boolean);
  if (tokens.length === 0) throw new Error('Enter page order as comma-separated numbers (e.g. 2, 1, 3).');
  const indices = tokens.map((tok) => {
    if (!/^\d+$/.test(tok)) throw new Error(`Invalid page number "${tok}".`);
    const p = Number(tok);
    if (p < 1 || p > total) throw new Error(`Page ${p} exceeds document page count (${total}).`);
    return p - 1;
  });
  const outDoc = await PDFDocument.create();
  const copied = await outDoc.copyPages(src, indices);
  copied.forEach((p) => outDoc.addPage(p));
  return verifyAndSavePdf(outDoc, { useObjectStreams: true });
}

export async function extractPdfPages(bytes, rangeExpr) {
  const src = await loadPdfSafely(bytes);
  const indices = parsePageRange(rangeExpr, src.getPageCount());
  const outDoc = await PDFDocument.create();
  const copied = await outDoc.copyPages(src, indices);
  copied.forEach((p) => outDoc.addPage(p));
  return verifyAndSavePdf(outDoc, { useObjectStreams: true });
}

export async function addPdfWatermark(bytes, { text = 'CONFIDENTIAL', opacity = 0.22, fontSize = 42 } = {}) {
  const label = String(text || '').trim();
  if (!label) throw new Error('Watermark text cannot be empty.');
  const doc = await loadPdfSafely(bytes);
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const op = Math.max(0.05, Math.min(0.9, Number(opacity) || 0.22));
  const sz = Math.max(12, Math.min(120, Number(fontSize) || 42));

  for (const page of doc.getPages()) {
    const { width, height } = page.getSize();
    const textWidth = font.widthOfTextAtSize(label, sz);
    page.drawText(label, {
      x: Math.max(24, (width - textWidth * 0.7) / 2),
      y: height * 0.38,
      size: sz,
      font,
      color: rgb(0.45, 0.45, 0.55),
      opacity: op,
      rotate: degrees(38)
    });
  }
  return verifyAndSavePdf(doc, { useObjectStreams: true });
}

export async function addPdfPageNumbers(bytes, { template = 'Page {n} of {total}', startNumber = 1, fontSize = 10 } = {}) {
  const doc = await loadPdfSafely(bytes);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const total = doc.getPageCount();
  const start = Math.max(1, Math.floor(Number(startNumber) || 1));
  const sz = Math.max(8, Math.min(24, Number(fontSize) || 10));

  doc.getPages().forEach((page, idx) => {
    const { width } = page.getSize();
    const label = String(template || 'Page {n} of {total}')
      .replaceAll('{n}', String(start + idx))
      .replaceAll('{total}', String(start + total - 1));
    const w = font.widthOfTextAtSize(label, sz);
    page.drawText(label, {
      x: Math.max(16, (width - w) / 2),
      y: 22,
      size: sz,
      font,
      color: rgb(0.2, 0.22, 0.28)
    });
  });
  return verifyAndSavePdf(doc, { useObjectStreams: true });
}

export async function inspectPdfFormFields(bytes) {
  const doc = await loadPdfSafely(bytes);
  const form = doc.getForm();
  return form.getFields().map((f) => ({
    name: f.getName(),
    type: f.constructor ? f.constructor.name : 'PDFField'
  }));
}

export async function fillPdfFormFields(bytes, valuesMap = {}, flatten = false) {
  const doc = await loadPdfSafely(bytes);
  const form = doc.getForm();
  const fields = form.getFields();
  let updated = 0;

  for (const field of fields) {
    const name = field.getName();
    if (!(name in valuesMap)) continue;
    const val = valuesMap[name];
    try {
      if (typeof field.setText === 'function') {
        field.setText(String(val ?? ''));
        updated++;
      } else if (typeof field.check === 'function') {
        if (val === true || String(val).toLowerCase() === 'true' || String(val) === '1') field.check();
        else field.uncheck();
        updated++;
      } else if (typeof field.select === 'function') {
        field.select(String(val));
        updated++;
      }
    } catch {
      // skip incompatible field type safely
    }
  }
  if (flatten && fields.length > 0) {
    form.flatten();
  }
  const saved = await verifyAndSavePdf(doc);
  return { ...saved, totalFields: fields.length, updatedFields: updated };
}

export async function inspectAndScrubPdf(bytes, { stripMetadata = false, newTitle = '' } = {}) {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || 0);
  if (arr.length === 0) throw new Error('Uploaded PDF is empty.');
  const doc = await PDFDocument.load(arr, { ignoreEncryption: true });
  const info = {
    isEncrypted: Boolean(doc.isEncrypted),
    pageCount: doc.getPageCount(),
    title: doc.getTitle() || '',
    author: doc.getAuthor() || '',
    subject: doc.getSubject() || '',
    creator: doc.getCreator() || '',
    producer: doc.getProducer() || ''
  };
  if (doc.isEncrypted) {
    return { info, scrubbed: null };
  }
  if (stripMetadata) {
    doc.setTitle(newTitle || '');
    doc.setAuthor('');
    doc.setSubject('');
    doc.setKeywords([]);
    doc.setCreator('');
    doc.setProducer('');
    const saved = await verifyAndSavePdf(doc, { useObjectStreams: true });
    return { info, scrubbed: saved };
  }
  return { info, scrubbed: null };
}

export async function cropPdfPages(bytes, { marginPt = 24 } = {}) {
  const m = Math.max(0, Math.min(200, Number(marginPt) || 0));
  const doc = await loadPdfSafely(bytes);
  for (const page of doc.getPages()) {
    const { width, height } = page.getSize();
    const w = Math.max(72, width - m * 2);
    const h = Math.max(72, height - m * 2);
    page.setCropBox(m, m, w, h);
  }
  return verifyAndSavePdf(doc, { useObjectStreams: true });
}

export async function imagesToPdf(imageItems, { pageSize = 'a4' } = {}) {
  if (!Array.isArray(imageItems) || imageItems.length === 0) {
    throw new Error('Upload at least one PNG or JPG image.');
  }
  const doc = await PDFDocument.create();
  for (const item of imageItems) {
    const isPng = item.type === 'png' || item.mime === 'image/png';
    const embedded = isPng ? await doc.embedPng(item.bytes) : await doc.embedJpg(item.bytes);
    const iw = embedded.width;
    const ih = embedded.height;

    let pw = iw;
    let ph = ih;
    if (pageSize === 'a4') {
      pw = iw > ih ? 841.89 : 595.28;
      ph = iw > ih ? 595.28 : 841.89;
    }
    const page = doc.addPage([pw, ph]);
    const pad = pageSize === 'a4' ? 28 : 0;
    const maxW = pw - pad * 2;
    const maxH = ph - pad * 2;
    const scale = Math.min(maxW / iw, maxH / ih);
    const drawW = iw * scale;
    const drawH = ih * scale;
    page.drawImage(embedded, {
      x: (pw - drawW) / 2,
      y: (ph - drawH) / 2,
      width: drawW,
      height: drawH
    });
  }
  return verifyAndSavePdf(doc, { useObjectStreams: true });
}

/**
 * Lazy-loads vendored pdfjs-dist & extracts text per page in browser.
 */
export async function extractPdfTextWithPdfJs(bytes, workerSrcUrl = '') {
  const pdfjs = await import('../../assets/vendor/pdfjs.esm.js');
  if (workerSrcUrl && pdfjs.GlobalWorkerOptions) {
    pdfjs.GlobalWorkerOptions.workerSrc = workerSrcUrl;
  }
  const loadingTask = pdfjs.getDocument({ data: bytes, useWorkerFetch: false });
  const pdf = await loadingTask.promise;
  const pages = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const line = content.items.map((it) => it.str || '').join(' ').replace(/\s+/g, ' ').trim();
    pages.push(`--- Page ${i} ---\n${line}`);
  }
  return { pageCount: pdf.numPages, text: pages.join('\n\n') };
}

/**
 * Lazy-loads vendored pdfjs-dist & renders PDF pages to Canvas blobs cleanly in browser.
 */
export async function renderPdfPagesToImages(bytes, { workerSrcUrl = '', scale = 1.5, mimeType = 'image/png', quality = 0.92 } = {}) {
  const pdfjs = await import('../../assets/vendor/pdfjs.esm.js');
  if (workerSrcUrl && pdfjs.GlobalWorkerOptions) {
    pdfjs.GlobalWorkerOptions.workerSrc = workerSrcUrl;
  }
  const pdf = await pdfjs.getDocument({ data: bytes, useWorkerFetch: false }).promise;
  const outputs = [];
  const ext = mimeType === 'image/jpeg' ? 'jpg' : 'png';

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);
    const ctx = canvas.getContext('2d');
    await page.render({ canvasContext: ctx, viewport }).promise;
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, mimeType, quality));
    outputs.push({ name: `page-${String(i).padStart(3, '0')}.${ext}`, blob });
  }
  return outputs;
}
