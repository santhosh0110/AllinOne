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

export async function addPdfWatermark(bytes, {
  text = 'CONFIDENTIAL',
  opacity = 0.22,
  fontSize = 42,
  position = 'diagonal',
  colorPreset = 'slate'
} = {}) {
  const label = String(text || '').trim();
  if (!label) throw new Error('Watermark text cannot be empty.');
  const doc = await loadPdfSafely(bytes);
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const op = Math.max(0.05, Math.min(0.9, Number(opacity) || 0.22));
  const sz = Math.max(12, Math.min(120, Number(fontSize) || 42));
  const palette = {
    slate: rgb(0.42, 0.46, 0.54),
    indigo: rgb(0.31, 0.27, 0.9),
    crimson: rgb(0.82, 0.16, 0.24),
    emerald: rgb(0.05, 0.58, 0.42)
  };
  const ink = palette[colorPreset] || palette.slate;

  for (const page of doc.getPages()) {
    const { width, height } = page.getSize();
    const textWidth = font.widthOfTextAtSize(label, sz);
    const centeredX = Math.max(20, (width - textWidth) / 2);
    if (position === 'top') {
      page.drawText(label, { x: centeredX, y: Math.max(24, height - 48), size: sz, font, color: ink, opacity: op });
    } else if (position === 'bottom') {
      page.drawText(label, { x: centeredX, y: 28, size: sz, font, color: ink, opacity: op });
    } else if (position === 'center') {
      page.drawText(label, { x: centeredX, y: height * 0.48, size: sz, font, color: ink, opacity: op });
    } else {
      page.drawText(label, {
        x: Math.max(24, (width - textWidth * 0.72) / 2),
        y: height * 0.38,
        size: sz,
        font,
        color: ink,
        opacity: op,
        rotate: degrees(38)
      });
    }
  }
  return verifyAndSavePdf(doc, { useObjectStreams: true });
}

export async function addPdfPageNumbers(bytes, {
  template = 'Page {n} of {total}',
  startNumber = 1,
  fontSize = 10,
  position = 'bottom-center'
} = {}) {
  const doc = await loadPdfSafely(bytes);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const total = doc.getPageCount();
  const start = Math.max(1, Math.floor(Number(startNumber) || 1));
  const sz = Math.max(8, Math.min(24, Number(fontSize) || 10));

  doc.getPages().forEach((page, idx) => {
    const { width, height } = page.getSize();
    const label = String(template || 'Page {n} of {total}')
      .replaceAll('{n}', String(start + idx))
      .replaceAll('{total}', String(start + total - 1));
    const w = font.widthOfTextAtSize(label, sz);
    let x = Math.max(16, (width - w) / 2);
    let y = 22;
    if (position === 'bottom-right') x = Math.max(16, width - w - 24);
    else if (position === 'bottom-left') x = 24;
    else if (position === 'top-center') y = Math.max(24, height - 26);
    else if (position === 'top-right') {
      x = Math.max(16, width - w - 24);
      y = Math.max(24, height - 26);
    }
    page.drawText(label, {
      x,
      y,
      size: sz,
      font,
      color: rgb(0.2, 0.22, 0.28)
    });
  });
  return verifyAndSavePdf(doc, { useObjectStreams: true });
}

export async function signAndStampPdf(bytes, {
  stampText = 'APPROVED',
  signatoryName = '',
  dateText = '',
  pageRange = 'last',
  corner = 'bottom-right',
  colorPreset = 'indigo'
} = {}) {
  const doc = await loadPdfSafely(bytes);
  const total = doc.getPageCount();
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const palette = {
    indigo: rgb(0.31, 0.27, 0.9),
    emerald: rgb(0.05, 0.58, 0.42),
    crimson: rgb(0.8, 0.16, 0.24),
    slate: rgb(0.22, 0.25, 0.32)
  };
  const ink = palette[colorPreset] || palette.indigo;

  const normalized = String(pageRange || 'last').trim().toLowerCase();
  const indices = normalized === 'last'
    ? [total - 1]
    : parsePageRange(normalized, total);

  const label = String(stampText || 'APPROVED').trim().slice(0, 28) || 'APPROVED';
  const sig = String(signatoryName || '').trim().slice(0, 40);
  const dt = String(dateText || '').trim().slice(0, 24);

  for (const idx of indices) {
    const page = doc.getPage(idx);
    const { width, height } = page.getSize();
    const boxW = Math.max(150, Math.min(230, Math.max(bold.widthOfTextAtSize(label, 11), regular.widthOfTextAtSize(sig, 9.5)) + 28));
    const boxH = sig || dt ? 56 : 32;
    const x = corner.includes('left') ? 28 : Math.max(24, width - boxW - 28);
    const y = corner.includes('top') ? Math.max(28, height - boxH - 28) : 28;

    page.drawRectangle({
      x,
      y,
      width: boxW,
      height: boxH,
      borderWidth: 1.5,
      borderColor: ink,
      color: rgb(0.98, 0.99, 1),
      opacity: 0.92
    });
    page.drawText(label, { x: x + 10, y: y + boxH - 16, size: 11, font: bold, color: ink });
    if (sig) {
      page.drawText(`Signed: ${sig}`, { x: x + 10, y: y + 19, size: 8.5, font: regular, color: rgb(0.15, 0.18, 0.24) });
    }
    if (dt) {
      page.drawText(dt, { x: x + 10, y: y + 7, size: 7.5, font: regular, color: rgb(0.38, 0.42, 0.5) });
    }
  }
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

export async function flattenPdfWithRenderer(bytes, { workerSrcUrl = '', scale = 1.5 } = {}) {
  const rendered = await renderPdfPagesToImages(bytes, {
    workerSrcUrl,
    scale: Math.max(1, Math.min(2.5, Number(scale) || 1.5)),
    mimeType: 'image/jpeg',
    quality: 0.9
  });
  const items = [];
  for (const part of rendered) {
    items.push({
      bytes: new Uint8Array(await part.blob.arrayBuffer()),
      type: 'jpg',
      mime: 'image/jpeg'
    });
  }
  return imagesToPdf(items, { pageSize: 'fit' });
}

export async function editPdfMetadata(bytes, { title = '', author = '', subject = '', keywords = '', creator = '' } = {}) {
  const doc = await loadPdfSafely(bytes);
  if (title !== undefined && String(title).trim() !== '') doc.setTitle(String(title).trim());
  if (author !== undefined && String(author).trim() !== '') doc.setAuthor(String(author).trim());
  if (subject !== undefined && String(subject).trim() !== '') doc.setSubject(String(subject).trim());
  if (creator !== undefined && String(creator).trim() !== '') doc.setCreator(String(creator).trim());
  const kwList = String(keywords || '')
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean);
  if (kwList.length > 0) doc.setKeywords(kwList);

  const saved = await verifyAndSavePdf(doc, { useObjectStreams: true });
  return {
    ...saved,
    metadata: {
      title: doc.getTitle() || '',
      author: doc.getAuthor() || '',
      subject: doc.getSubject() || '',
      creator: doc.getCreator() || '',
      keywords: doc.getKeywords() || ''
    }
  };
}

export async function insertBlankPdfPages(bytes, { afterPage = 0, pageSize = 'match', count = 1 } = {}) {
  const doc = await loadPdfSafely(bytes);
  const total = doc.getPageCount();
  const insertPos = Math.max(0, Math.min(total, Math.floor(Number(afterPage) || 0)));
  const insertCount = Math.max(1, Math.min(20, Math.floor(Number(count) || 1)));
  const refPage = doc.getPage(Math.min(Math.max(0, insertPos - 1), total - 1));
  const refSize = refPage.getSize();

  const dims = pageSize === 'a4'
    ? [595.28, 841.89]
    : (pageSize === 'letter' ? [612, 792] : [refSize.width, refSize.height]);

  for (let i = 0; i < insertCount; i++) {
    doc.insertPage(insertPos + i, dims);
  }
  return verifyAndSavePdf(doc, { useObjectStreams: true });
}

export async function addPdfHeaderFooter(bytes, {
  headerLeft = '',
  headerRight = '',
  footerText = '',
  pageRange = 'all',
  colorPreset = 'slate'
} = {}) {
  const doc = await loadPdfSafely(bytes);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const pages = doc.getPages();
  const indices = parsePageRange(pageRange, pages.length);

  const palette = {
    slate: rgb(0.35, 0.4, 0.48),
    indigo: rgb(0.31, 0.27, 0.9),
    emerald: rgb(0.02, 0.47, 0.34),
    crimson: rgb(0.75, 0.09, 0.25)
  };
  const ink = palette[colorPreset] || palette.slate;
  const hLeft = String(headerLeft || '').trim();
  const hRight = String(headerRight || '').trim();
  const fTxt = String(footerText || '').trim();

  if (!hLeft && !hRight && !fTxt) {
    throw new Error('Enter at least one header or footer text value.');
  }

  for (const idx of indices) {
    const page = pages[idx];
    const { width, height } = page.getSize();
    if (hLeft) {
      page.drawText(hLeft, { x: 36, y: height - 26, size: 9, font, color: ink });
    }
    if (hRight) {
      const rw = font.widthOfTextAtSize(hRight, 9);
      page.drawText(hRight, { x: Math.max(36, width - rw - 36), y: height - 26, size: 9, font, color: ink });
    }
    if (fTxt) {
      const resolvedFooter = fTxt.replace(/\{n\}/g, String(idx + 1)).replace(/\{total\}/g, String(pages.length));
      const fw = font.widthOfTextAtSize(resolvedFooter, 9);
      page.drawText(resolvedFooter, { x: Math.max(36, (width - fw) / 2), y: 20, size: 9, font, color: ink });
    }
  }
  return verifyAndSavePdf(doc, { useObjectStreams: true });
}

export async function compareTwoPdfs(bytesA, bytesB, nameA = 'Document A.pdf', nameB = 'Document B.pdf') {
  const docA = await loadPdfSafely(bytesA);
  const docB = await loadPdfSafely(bytesB);
  const pagesA = docA.getPages().map((p, i) => {
    const { width, height } = p.getSize();
    return { page: i + 1, widthPt: Math.round(width), heightPt: Math.round(height) };
  });
  const pagesB = docB.getPages().map((p, i) => {
    const { width, height } = p.getSize();
    return { page: i + 1, widthPt: Math.round(width), heightPt: Math.round(height) };
  });

  const maxP = Math.max(pagesA.length, pagesB.length);
  const dimensionMismatches = [];
  for (let i = 0; i < maxP; i++) {
    const a = pagesA[i];
    const b = pagesB[i];
    if (!a || !b || Math.abs(a.widthPt - b.widthPt) > 2 || Math.abs(a.heightPt - b.heightPt) > 2) {
      dimensionMismatches.push({
        page: i + 1,
        a: a ? `${a.widthPt}x${a.heightPt}pt` : 'missing',
        b: b ? `${b.widthPt}x${b.heightPt}pt` : 'missing'
      });
    }
  }

  return {
    fileA: { name: nameA, pageCount: pagesA.length, bytes: bytesA.byteLength, title: docA.getTitle() || '', author: docA.getAuthor() || '' },
    fileB: { name: nameB, pageCount: pagesB.length, bytes: bytesB.byteLength, title: docB.getTitle() || '', author: docB.getAuthor() || '' },
    pageCountDelta: pagesB.length - pagesA.length,
    sizeDeltaBytes: bytesB.byteLength - bytesA.byteLength,
    dimensionMismatches
  };
}

export async function standardizePdfPageSize(bytes, { targetSize = 'a4-portrait' } = {}) {
  const srcDoc = await loadPdfSafely(bytes);
  const outDoc = await PDFDocument.create();
  const dimMap = {
    'a4-portrait': [595.28, 841.89],
    'a4-landscape': [841.89, 595.28],
    'letter-portrait': [612, 792],
    'letter-landscape': [792, 612]
  };
  const [targetW, targetH] = dimMap[targetSize] || dimMap['a4-portrait'];
  const count = srcDoc.getPageCount();
  for (let i = 0; i < count; i++) {
    const srcPage = srcDoc.getPage(i);
    if (!srcPage.node.Contents()) {
      outDoc.addPage([targetW, targetH]);
      continue;
    }
    const [embedded] = await outDoc.embedPdf(srcDoc, [i]);
    const scale = Math.min(targetW / embedded.width, targetH / embedded.height);
    const dw = embedded.width * scale;
    const dh = embedded.height * scale;
    const page = outDoc.addPage([targetW, targetH]);
    page.drawPage(embedded, {
      x: (targetW - dw) / 2,
      y: (targetH - dh) / 2,
      width: dw,
      height: dh
    });
  }
  return verifyAndSavePdf(outDoc, { useObjectStreams: true });
}

export async function extractOddOrEvenPdfPages(bytes, { parity = 'odd' } = {}) {
  const srcDoc = await loadPdfSafely(bytes);
  const total = srcDoc.getPageCount();
  const indices = [];
  for (let i = 0; i < total; i++) {
    const pageNum = i + 1;
    if (parity === 'even' && pageNum % 2 === 0) indices.push(i);
    else if (parity !== 'even' && pageNum % 2 === 1) indices.push(i);
  }
  if (indices.length === 0) {
    throw new Error(`This PDF has only ${total} page(s); no ${parity} pages found.`);
  }
  const outDoc = await PDFDocument.create();
  const copied = await outDoc.copyPages(srcDoc, indices);
  copied.forEach((p) => outDoc.addPage(p));
  return verifyAndSavePdf(outDoc, { useObjectStreams: true });
}
