import { resolvePath } from '../../js/router.js';
import { el, clearEl } from '../../js/utils/dom.js';
import JSZip from '../../assets/vendor/jszip.esm.js';
import { mountFileWorkspace } from '../file-engine/file-workspace.js';
import { formatFileSize } from '../file-engine/file-engine.js';
import {
  mergePdfs,
  splitPdf,
  compressPdf,
  rotatePdfPages,
  reorderPdfPages,
  extractPdfPages,
  addPdfWatermark,
  addPdfPageNumbers,
  inspectPdfFormFields,
  fillPdfFormFields,
  inspectAndScrubPdf,
  cropPdfPages,
  imagesToPdf,
  signAndStampPdf,
  flattenPdfWithRenderer,
  extractPdfTextWithPdfJs,
  renderPdfPagesToImages,
  loadPdfSafely,
  editPdfMetadata,
  insertBlankPdfPages,
  addPdfHeaderFooter,
  compareTwoPdfs,
  standardizePdfPageSize,
  extractOddOrEvenPdfPages
} from './pdf-engine.js';

function toPdfBlob(bytes) {
  return new Blob([bytes], { type: 'application/pdf' });
}

async function previewUploadedPdfs({ items, previewHost }) {
  if (!previewHost || !Array.isArray(items) || items.length === 0) return;
  const pdfItems = items.filter((it) => it.signature?.detectedType === 'pdf');
  if (pdfItems.length === 0) return;
  clearEl(previewHost);
  previewHost.hidden = false;

  const summaryWrap = el('div', { class: 'pdf-thumb-grid' });
  let totalPages = 0;
  for (const item of pdfItems.slice(0, 6)) {
    try {
      const doc = await loadPdfSafely(item.bytes);
      totalPages += doc.getPageCount();
      summaryWrap.appendChild(
        el('div', { class: 'pdf-thumb-badge-card' }, [
          el('strong', { textContent: item.file.name }),
          el('span', { textContent: `${doc.getPageCount()} page${doc.getPageCount() > 1 ? 's' : ''} · ${formatFileSize(item.file.size)}` })
        ])
      );
    } catch {
      summaryWrap.appendChild(
        el('div', { class: 'pdf-thumb-badge-card' }, [
          el('strong', { textContent: item.file.name }),
          el('span', { textContent: `Encrypted / Custom PDF · ${formatFileSize(item.file.size)}` })
        ])
      );
    }
  }
  const heading = el('div', {
    class: 'form-hint',
    textContent: `Loaded ${pdfItems.length} PDF${pdfItems.length > 1 ? 's' : ''}${totalPages ? ` (${totalPages} pages total)` : ''}`
  });
  previewHost.append(heading, summaryWrap);

  // Best-effort lightweight thumbnail preview of first 4 pages of primary PDF
  try {
    const workerUrl = resolvePath('assets/vendor/pdf.worker.min.mjs');
    const pdfjs = await import('../../assets/vendor/pdfjs.esm.js');
    if (workerUrl && pdfjs.GlobalWorkerOptions) {
      pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
    }
    const pdf = await pdfjs.getDocument({ data: pdfItems[0].bytes, useWorkerFetch: false }).promise;
    const count = Math.min(4, pdf.numPages);
    const thumbRow = el('div', { class: 'pdf-page-thumb-row' });
    for (let p = 1; p <= count; p++) {
      const page = await pdf.getPage(p);
      const viewport = page.getViewport({ scale: 0.28 });
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(60, Math.floor(viewport.width));
      canvas.height = Math.max(80, Math.floor(viewport.height));
      await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
      thumbRow.appendChild(
        el('div', { class: 'pdf-page-thumb-item' }, [
          canvas,
          el('span', { textContent: `Page ${p}` })
        ])
      );
    }
    previewHost.appendChild(thumbRow);
  } catch {
    // Graceful skip if encrypted or offline worker unavailable
  }
}

export const PDF_TOOL_SPECS = {
  'merge-pdf': {
    multiple: true,
    accept: '.pdf,application/pdf',
    allowedTypes: ['pdf'],
    requireUpload: true,
    outputExt: 'pdf',
    processLabel: 'Merge PDFs',
    fields: [
      { name: 'addNumbers', label: 'Stamp "Page X of Y" footer automatically after merging', type: 'checkbox', defaultValue: false }
    ],
    steps: ['Drop 2 or more non-encrypted PDF files in desired order.', 'Optionally enable automatic Page X of Y numbering.', 'Click Merge PDFs and download the combined document.'],
    execute: async ({ items, options }) => {
      let res = await mergePdfs(items.map((i) => i.bytes));
      if (options.addNumbers) {
        res = await addPdfPageNumbers(res.bytes, { template: 'Page {n} of {total}', startNumber: 1 });
      }
      return {
        blob: toPdfBlob(res.bytes),
        filename: 'merged-document.pdf',
        summaryStats: [
          { label: 'Input Files', value: items.length },
          { label: 'Total Pages', value: res.pageCount },
          { label: 'Output Size', value: formatFileSize(res.sizeBytes) }
        ]
      };
    }
  },
  'split-pdf': {
    accept: '.pdf,application/pdf',
    allowedTypes: ['pdf'],
    requireUpload: true,
    outputExt: 'zip',
    processLabel: 'Split PDF',
    fields: [
      { name: 'range', label: 'Page Range ("all" for every page ZIP, or "1-3, 5")', type: 'text', defaultValue: 'all', fullWidth: true }
    ],
    execute: async ({ items, options }) => {
      const res = await splitPdf(items[0].bytes, options.range);
      if (res.zipBytes) {
        return {
          blob: new Blob([res.zipBytes], { type: 'application/zip' }),
          filename: 'split-pages.zip',
          downloadList: res.parts.slice(0, 12).map((p) => ({ name: p.name, blob: toPdfBlob(p.bytes) })),
          summaryStats: [
            { label: 'Total Pages', value: res.totalPages },
            { label: 'Output Files', value: res.parts.length },
            { label: 'ZIP Size', value: formatFileSize(res.zipBytes.byteLength) }
          ]
        };
      }
      const single = res.parts[0];
      return {
        blob: toPdfBlob(single.bytes),
        filename: single.name,
        summaryStats: [
          { label: 'Extracted Pages', value: single.pageCount },
          { label: 'Output Size', value: formatFileSize(single.sizeBytes) }
        ]
      };
    }
  },
  'compress-pdf': {
    accept: '.pdf,application/pdf',
    allowedTypes: ['pdf'],
    requireUpload: true,
    outputExt: 'pdf',
    processLabel: 'Optimize PDF',
    disclaimer: 'Rebuilds object streams and strips redundant metadata locally. Heavily scanned raster PDFs may require downsampling via PDF to Images + Images to PDF.',
    execute: async ({ items }) => {
      const orig = items[0].bytes.byteLength;
      const res = await compressPdf(items[0].bytes);
      const savedPct = orig > 0 ? Math.max(0, Math.round(((orig - res.sizeBytes) / orig) * 100)) : 0;
      return {
        blob: toPdfBlob(res.bytes),
        filename: `optimized-${items[0].file.name}`,
        summaryStats: [
          { label: 'Original Size', value: formatFileSize(orig) },
          { label: 'Optimized Size', value: formatFileSize(res.sizeBytes) },
          { label: 'Reduction', value: `${savedPct}%` }
        ]
      };
    }
  },
  'rotate-pdf-pages': {
    accept: '.pdf,application/pdf',
    allowedTypes: ['pdf'],
    requireUpload: true,
    outputExt: 'pdf',
    processLabel: 'Rotate Pages',
    fields: [
      { name: 'angle', label: 'Rotation Angle', type: 'select', defaultValue: '90', options: [
        { value: '90', label: '90° Clockwise' },
        { value: '180', label: '180° Flip' },
        { value: '270', label: '270° (90° Counter-Clockwise)' }
      ] },
      { name: 'range', label: 'Pages ("all" or "1, 3-4")', type: 'text', defaultValue: 'all' }
    ],
    execute: async ({ items, options }) => {
      const res = await rotatePdfPages(items[0].bytes, options.angle, options.range);
      return {
        blob: toPdfBlob(res.bytes),
        filename: `rotated-${items[0].file.name}`,
        summaryStats: [
          { label: 'Pages Verified', value: res.pageCount },
          { label: 'Rotation', value: `${options.angle}°` }
        ]
      };
    }
  },
  'reorder-pdf-pages': {
    accept: '.pdf,application/pdf',
    allowedTypes: ['pdf'],
    requireUpload: true,
    outputExt: 'pdf',
    processLabel: 'Reorder Pages',
    fields: [
      { name: 'sequence', label: 'New Page Order (comma-separated, e.g. 3, 1, 2)', type: 'text', defaultValue: '1', fullWidth: true }
    ],
    execute: async ({ items, options }) => {
      const res = await reorderPdfPages(items[0].bytes, options.sequence);
      return {
        blob: toPdfBlob(res.bytes),
        filename: `reordered-${items[0].file.name}`,
        summaryStats: [
          { label: 'Output Pages', value: res.pageCount },
          { label: 'Output Size', value: formatFileSize(res.sizeBytes) }
        ]
      };
    }
  },
  'extract-pdf-pages': {
    accept: '.pdf,application/pdf',
    allowedTypes: ['pdf'],
    requireUpload: true,
    outputExt: 'pdf',
    processLabel: 'Extract Pages',
    fields: [
      { name: 'range', label: 'Pages to Extract (e.g. "1-2, 4")', type: 'text', defaultValue: '1', fullWidth: true }
    ],
    execute: async ({ items, options }) => {
      const res = await extractPdfPages(items[0].bytes, options.range);
      return {
        blob: toPdfBlob(res.bytes),
        filename: `extracted-${items[0].file.name}`,
        summaryStats: [
          { label: 'Extracted Pages', value: res.pageCount },
          { label: 'Output Size', value: formatFileSize(res.sizeBytes) }
        ]
      };
    }
  },
  'watermark-pdf': {
    accept: '.pdf,application/pdf',
    allowedTypes: ['pdf'],
    requireUpload: true,
    outputExt: 'pdf',
    processLabel: 'Add Watermark',
    fields: [
      { name: 'text', label: 'Watermark Text', type: 'text', defaultValue: 'CONFIDENTIAL' },
      { name: 'position', label: 'Placement', type: 'select', defaultValue: 'diagonal', options: [
        { value: 'diagonal', label: 'Diagonal Center' },
        { value: 'center', label: 'Horizontal Center' },
        { value: 'top', label: 'Top Header Band' },
        { value: 'bottom', label: 'Bottom Footer Band' }
      ] },
      { name: 'colorPreset', label: 'Ink Color', type: 'select', defaultValue: 'slate', options: [
        { value: 'slate', label: 'Slate Gray' },
        { value: 'indigo', label: 'Indigo Accent' },
        { value: 'crimson', label: 'Crimson Red' },
        { value: 'emerald', label: 'Emerald Green' }
      ] },
      { name: 'opacity', label: 'Opacity (0.05 – 0.9)', type: 'text', defaultValue: '0.22' },
      { name: 'fontSize', label: 'Font Size (pt)', type: 'text', defaultValue: '42' }
    ],
    execute: async ({ items, options }) => {
      const res = await addPdfWatermark(items[0].bytes, options);
      return {
        blob: toPdfBlob(res.bytes),
        filename: `watermarked-${items[0].file.name}`,
        summaryStats: [
          { label: 'Stamped Pages', value: res.pageCount },
          { label: 'Output Size', value: formatFileSize(res.sizeBytes) }
        ]
      };
    }
  },
  'page-numbers-pdf': {
    accept: '.pdf,application/pdf',
    allowedTypes: ['pdf'],
    requireUpload: true,
    outputExt: 'pdf',
    processLabel: 'Add Page Numbers',
    fields: [
      { name: 'template', label: 'Number Format ({n} & {total})', type: 'text', defaultValue: 'Page {n} of {total}' },
      { name: 'startNumber', label: 'Start Number', type: 'text', defaultValue: '1' },
      { name: 'position', label: 'Placement', type: 'select', defaultValue: 'bottom-center', options: [
        { value: 'bottom-center', label: 'Bottom Center' },
        { value: 'bottom-right', label: 'Bottom Right' },
        { value: 'bottom-left', label: 'Bottom Left' },
        { value: 'top-center', label: 'Top Center' },
        { value: 'top-right', label: 'Top Right' }
      ] }
    ],
    execute: async ({ items, options }) => {
      const res = await addPdfPageNumbers(items[0].bytes, options);
      return {
        blob: toPdfBlob(res.bytes),
        filename: `numbered-${items[0].file.name}`,
        summaryStats: [
          { label: 'Numbered Pages', value: res.pageCount },
          { label: 'Output Size', value: formatFileSize(res.sizeBytes) }
        ]
      };
    }
  },
  'fill-pdf-forms': {
    accept: '.pdf,application/pdf',
    allowedTypes: ['pdf'],
    requireUpload: true,
    outputExt: 'pdf',
    processLabel: 'Inspect / Fill AcroForm',
    fields: [
      { name: 'valuesJson', label: 'Field Values JSON (leave "{}" first to discover field names)', type: 'textarea', defaultValue: '{}', fullWidth: true },
      { name: 'flatten', label: 'Flatten filled fields into static PDF text', type: 'checkbox', defaultValue: false }
    ],
    execute: async ({ items, options }) => {
      const discovered = await inspectPdfFormFields(items[0].bytes);
      const valuesMap = JSON.parse(options.valuesJson || '{}');
      const hasEdits = Object.keys(valuesMap).length > 0;
      if (!hasEdits) {
        return {
          previewText: discovered.length > 0
            ? JSON.stringify({ detectedFields: discovered, sampleFillJson: Object.fromEntries(discovered.map((d) => [d.name, 'Sample Value'])) }, null, 2)
            : 'No interactive AcroForm fields were found in this PDF.',
          summaryStats: [{ label: 'Detected Fields', value: discovered.length }]
        };
      }
      const filled = await fillPdfFormFields(items[0].bytes, valuesMap, options.flatten);
      return {
        blob: toPdfBlob(filled.bytes),
        filename: `filled-${items[0].file.name}`,
        previewText: JSON.stringify({ updatedFields: filled.updatedFields, totalFields: filled.totalFields }, null, 2),
        summaryStats: [
          { label: 'Detected Fields', value: filled.totalFields },
          { label: 'Updated Fields', value: filled.updatedFields }
        ]
      };
    }
  },
  'protect-pdf-metadata': {
    accept: '.pdf,application/pdf',
    allowedTypes: ['pdf'],
    requireUpload: true,
    outputExt: 'pdf',
    processLabel: 'Inspect / Scrub PDF Metadata',
    disclaimer: 'Pure client-side JS inspects encryption flags and scrubs identifying Author/Producer/Title metadata safely without uploading; strong AES stream encryption requires native qpdf/server tools.',
    fields: [
      { name: 'stripMetadata', label: 'Scrub identifying Title, Author, Creator & Producer metadata', type: 'checkbox', defaultValue: true },
      { name: 'newTitle', label: 'Optional Clean Replacement Title', type: 'text', defaultValue: '' }
    ],
    execute: async ({ items, options }) => {
      const res = await inspectAndScrubPdf(items[0].bytes, options);
      if (res.info.isEncrypted) {
        return {
          previewText: JSON.stringify({ status: 'Encrypted PDF detected', ...res.info }, null, 2),
          summaryStats: [{ label: 'Encrypted', value: 'Yes' }, { label: 'Pages', value: res.info.pageCount }]
        };
      }
      return {
        blob: res.scrubbed ? toPdfBlob(res.scrubbed.bytes) : null,
        filename: `scrubbed-${items[0].file.name}`,
        previewText: JSON.stringify({ originalMetadata: res.info, metadataScrubbed: Boolean(res.scrubbed) }, null, 2),
        summaryStats: [
          { label: 'Encrypted', value: 'No' },
          { label: 'Pages', value: res.info.pageCount }
        ]
      };
    }
  },
  'extract-pdf-text': {
    accept: '.pdf,application/pdf',
    allowedTypes: ['pdf'],
    requireUpload: true,
    outputExt: 'txt',
    processLabel: 'Extract PDF Text',
    execute: async ({ items }) => {
      const workerUrl = resolvePath('assets/vendor/pdf.worker.min.mjs');
      const res = await extractPdfTextWithPdfJs(items[0].bytes, workerUrl);
      const words = res.text.trim() ? res.text.trim().split(/\s+/).length : 0;
      return {
        blob: new Blob([res.text], { type: 'text/plain;charset=utf-8' }),
        filename: `${items[0].file.name.replace(/\.pdf$/i, '')}-text.txt`,
        previewText: res.text || '(No selectable text found — PDF may contain scanned images.)',
        summaryStats: [
          { label: 'Pages', value: res.pageCount },
          { label: 'Words Extracted', value: words }
        ]
      };
    }
  },
  'pdf-to-images': {
    accept: '.pdf,application/pdf',
    allowedTypes: ['pdf'],
    requireUpload: true,
    outputExt: 'zip',
    processLabel: 'Render PDF to Images',
    fields: [
      { name: 'format', label: 'Output Image Format', type: 'select', defaultValue: 'image/png', options: [
        { value: 'image/png', label: 'PNG (Lossless)' },
        { value: 'image/jpeg', label: 'JPEG (Compact)' }
      ] },
      { name: 'scale', label: 'Render Scale (DPI Multiplier)', type: 'select', defaultValue: '1.5', options: [
        { value: '1', label: '1x (72 DPI Preview)' },
        { value: '1.5', label: '1.5x (Balanced)' },
        { value: '2', label: '2x (High Resolution)' }
      ] }
    ],
    execute: async ({ items, options }) => {
      const workerUrl = resolvePath('assets/vendor/pdf.worker.min.mjs');
      const outputs = await renderPdfPagesToImages(items[0].bytes, {
        workerSrcUrl: workerUrl,
        scale: Number(options.scale) || 1.5,
        mimeType: options.format || 'image/png'
      });
      const zip = new JSZip();
      outputs.forEach((o) => zip.file(o.name, o.blob));
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      return {
        blob: zipBlob,
        filename: `${items[0].file.name.replace(/\.pdf$/i, '')}-images.zip`,
        downloadList: outputs.slice(0, 10),
        summaryStats: [
          { label: 'Rendered Pages', value: outputs.length },
          { label: 'ZIP Size', value: formatFileSize(zipBlob.size) }
        ]
      };
    }
  },
  'images-to-pdf': {
    multiple: true,
    accept: '.png,.jpg,.jpeg,image/png,image/jpeg',
    allowedTypes: ['png', 'jpg'],
    requireUpload: true,
    outputExt: 'pdf',
    processLabel: 'Convert Images to PDF',
    fields: [
      { name: 'pageSize', label: 'Page Sizing', type: 'select', defaultValue: 'a4', options: [
        { value: 'a4', label: 'Fit to A4 Pages (Auto Portrait/Landscape)' },
        { value: 'fit', label: 'Match Original Image Dimensions' }
      ] }
    ],
    execute: async ({ items, options }) => {
      const res = await imagesToPdf(
        items.map((i) => ({ bytes: i.bytes, type: i.signature.detectedType, mime: i.signature.mime })),
        { pageSize: options.pageSize }
      );
      return {
        blob: toPdfBlob(res.bytes),
        filename: 'images-bundle.pdf',
        summaryStats: [
          { label: 'Pages Created', value: res.pageCount },
          { label: 'PDF Size', value: formatFileSize(res.sizeBytes) }
        ]
      };
    }
  },
  'crop-pdf-pages': {
    accept: '.pdf,application/pdf',
    allowedTypes: ['pdf'],
    requireUpload: true,
    outputExt: 'pdf',
    processLabel: 'Crop Margins',
    fields: [
      { name: 'marginPt', label: 'Trim Margin (Points from all 4 sides, e.g. 24)', type: 'text', defaultValue: '24' }
    ],
    execute: async ({ items, options }) => {
      const res = await cropPdfPages(items[0].bytes, options);
      return {
        blob: toPdfBlob(res.bytes),
        filename: `cropped-${items[0].file.name}`,
        summaryStats: [
          { label: 'Cropped Pages', value: res.pageCount },
          { label: 'Output Size', value: formatFileSize(res.sizeBytes) }
        ]
      };
    }
  },
  'sign-stamp-pdf': {
    accept: '.pdf,application/pdf',
    allowedTypes: ['pdf'],
    requireUpload: true,
    outputExt: 'pdf',
    processLabel: 'Apply Sign & Stamp',
    fields: [
      { name: 'stampText', label: 'Stamp Label', type: 'select', defaultValue: 'APPROVED', options: ['APPROVED', 'SIGNED', 'VERIFIED', 'PAID', 'CONFIDENTIAL'] },
      { name: 'signatoryName', label: 'Signatory Name', type: 'text', defaultValue: 'Authorized Signatory' },
      { name: 'dateText', label: 'Date Stamp', type: 'text', defaultValue: '2026-12-11' },
      { name: 'pageRange', label: 'Target Pages ("last", "all", or "1-2")', type: 'text', defaultValue: 'last' },
      { name: 'corner', label: 'Corner Placement', type: 'select', defaultValue: 'bottom-right', options: [
        { value: 'bottom-right', label: 'Bottom Right' },
        { value: 'bottom-left', label: 'Bottom Left' },
        { value: 'top-right', label: 'Top Right' },
        { value: 'top-left', label: 'Top Left' }
      ] },
      { name: 'colorPreset', label: 'Ink Color', type: 'select', defaultValue: 'indigo', options: ['indigo', 'emerald', 'crimson', 'slate'] }
    ],
    execute: async ({ items, options }) => {
      const res = await signAndStampPdf(items[0].bytes, options);
      return {
        blob: toPdfBlob(res.bytes),
        filename: `signed-${items[0].file.name}`,
        summaryStats: [
          { label: 'Total Pages', value: res.pageCount },
          { label: 'Output Size', value: formatFileSize(res.sizeBytes) }
        ]
      };
    }
  },
  'flatten-pdf-pages': {
    accept: '.pdf,application/pdf',
    allowedTypes: ['pdf'],
    requireUpload: true,
    outputExt: 'pdf',
    processLabel: 'Flatten & Lock PDF',
    disclaimer: 'Renders every page into an immutable JPEG-backed PDF page locally so forms, layers, and annotations cannot be altered easily.',
    fields: [
      { name: 'scale', label: 'Raster Resolution (DPI Multiplier)', type: 'select', defaultValue: '1.5', options: [
        { value: '1', label: '1x (Standard / Smallest)' },
        { value: '1.5', label: '1.5x (Balanced Quality)' },
        { value: '2', label: '2x (Sharp Print Quality)' }
      ] }
    ],
    execute: async ({ items, options }) => {
      const workerUrl = resolvePath('assets/vendor/pdf.worker.min.mjs');
      const res = await flattenPdfWithRenderer(items[0].bytes, { workerSrcUrl: workerUrl, scale: options.scale });
      return {
        blob: toPdfBlob(res.bytes),
        filename: `flattened-${items[0].file.name}`,
        summaryStats: [
          { label: 'Flattened Pages', value: res.pageCount },
          { label: 'Output Size', value: formatFileSize(res.sizeBytes) }
        ]
      };
    }
  },
  'pdf-metadata-editor': {
    accept: '.pdf,application/pdf',
    allowedTypes: ['pdf'],
    requireUpload: true,
    outputExt: 'pdf',
    processLabel: 'Update PDF Metadata',
    fields: [
      { name: 'title', label: 'Document Title', type: 'text', defaultValue: '' },
      { name: 'author', label: 'Author Name', type: 'text', defaultValue: '' },
      { name: 'subject', label: 'Subject / Summary', type: 'text', defaultValue: '' },
      { name: 'keywords', label: 'Keywords (comma-separated)', type: 'text', defaultValue: '' },
      { name: 'creator', label: 'Creator Application', type: 'text', defaultValue: 'EverydayKit PDF Studio' }
    ],
    execute: async ({ items, options }) => {
      const res = await editPdfMetadata(items[0].bytes, options);
      return {
        blob: toPdfBlob(res.bytes),
        filename: `meta-${items[0].file.name}`,
        previewText: JSON.stringify(res.metadata, null, 2),
        summaryStats: [
          { label: 'Pages', value: res.pageCount },
          { label: 'Output Size', value: formatFileSize(res.sizeBytes) }
        ]
      };
    }
  },
  'pdf-blank-page-inserter': {
    accept: '.pdf,application/pdf',
    allowedTypes: ['pdf'],
    requireUpload: true,
    outputExt: 'pdf',
    processLabel: 'Insert Blank Pages',
    fields: [
      { name: 'afterPage', label: 'Insert After Page # (0 = beginning)', type: 'text', defaultValue: '1' },
      { name: 'count', label: 'Number of Blank Pages (1–20)', type: 'text', defaultValue: '1' },
      { name: 'pageSize', label: 'Blank Page Dimensions', type: 'select', defaultValue: 'match', options: [
        { value: 'match', label: 'Match Neighboring Page Size' },
        { value: 'a4', label: 'A4 Portrait (595 × 842 pt)' },
        { value: 'letter', label: 'US Letter (612 × 792 pt)' }
      ] }
    ],
    execute: async ({ items, options }) => {
      const res = await insertBlankPdfPages(items[0].bytes, options);
      return {
        blob: toPdfBlob(res.bytes),
        filename: `with-blanks-${items[0].file.name}`,
        summaryStats: [
          { label: 'Total Output Pages', value: res.pageCount },
          { label: 'Output Size', value: formatFileSize(res.sizeBytes) }
        ]
      };
    }
  },
  'pdf-header-footer-stamping': {
    accept: '.pdf,application/pdf',
    allowedTypes: ['pdf'],
    requireUpload: true,
    outputExt: 'pdf',
    processLabel: 'Stamp Header & Footer',
    fields: [
      { name: 'headerLeft', label: 'Top-Left Header Text', type: 'text', defaultValue: 'INTERNAL BRIEF' },
      { name: 'headerRight', label: 'Top-Right Header Text', type: 'text', defaultValue: '2026-12-11' },
      { name: 'footerText', label: 'Bottom Footer ({n} and {total} supported)', type: 'text', defaultValue: 'Confidential · Page {n} of {total}', fullWidth: true },
      { name: 'pageRange', label: 'Pages ("all" or "1-3")', type: 'text', defaultValue: 'all' },
      { name: 'colorPreset', label: 'Text Color', type: 'select', defaultValue: 'slate', options: ['slate', 'indigo', 'emerald', 'crimson'] }
    ],
    execute: async ({ items, options }) => {
      const res = await addPdfHeaderFooter(items[0].bytes, options);
      return {
        blob: toPdfBlob(res.bytes),
        filename: `stamped-${items[0].file.name}`,
        summaryStats: [
          { label: 'Stamped Pages', value: res.pageCount },
          { label: 'Output Size', value: formatFileSize(res.sizeBytes) }
        ]
      };
    }
  },
  'pdf-compare-inspector': {
    multiple: true,
    accept: '.pdf,application/pdf',
    allowedTypes: ['pdf'],
    requireUpload: true,
    processLabel: 'Compare 2 PDFs',
    steps: ['Drop or select 2 PDF files to compare.', 'Click Compare 2 PDFs to inspect page counts, size delta, dimensions, and metadata differences.'],
    execute: async ({ items }) => {
      if (items.length < 2) throw new Error('Upload at least 2 PDF files to compare side by side.');
      const diff = await compareTwoPdfs(items[0].bytes, items[1].bytes, items[0].file.name, items[1].file.name);
      return {
        previewText: JSON.stringify(diff, null, 2),
        summaryStats: [
          { label: 'File A Pages', value: diff.fileA.pageCount },
          { label: 'File B Pages', value: diff.fileB.pageCount },
          { label: 'Page Delta', value: `${diff.pageCountDelta >= 0 ? '+' : ''}${diff.pageCountDelta}` },
          { label: 'Size Delta', value: `${diff.sizeDeltaBytes >= 0 ? '+' : '-'}${formatFileSize(Math.abs(diff.sizeDeltaBytes))}` }
        ]
      };
    }
  },
  'pdf-standardize-pages': {
    accept: '.pdf,application/pdf',
    allowedTypes: ['pdf'],
    requireUpload: true,
    outputExt: 'pdf',
    processLabel: 'Standardize Page Sizes',
    fields: [
      { name: 'targetSize', label: 'Uniform Target Paper Size', type: 'select', defaultValue: 'a4-portrait', options: [
        { value: 'a4-portrait', label: 'A4 Portrait (210 × 297 mm)' },
        { value: 'a4-landscape', label: 'A4 Landscape (297 × 210 mm)' },
        { value: 'letter-portrait', label: 'US Letter Portrait (8.5 × 11 in)' },
        { value: 'letter-landscape', label: 'US Letter Landscape (11 × 8.5 in)' }
      ] }
    ],
    execute: async ({ items, options }) => {
      const res = await standardizePdfPageSize(items[0].bytes, options);
      return {
        blob: toPdfBlob(res.bytes),
        filename: `uniform-${items[0].file.name}`,
        summaryStats: [
          { label: 'Standardized Pages', value: res.pageCount },
          { label: 'Output Size', value: formatFileSize(res.sizeBytes) }
        ]
      };
    }
  },
  'pdf-odd-even-extractor': {
    accept: '.pdf,application/pdf',
    allowedTypes: ['pdf'],
    requireUpload: true,
    outputExt: 'pdf',
    processLabel: 'Extract Odd / Even Pages',
    fields: [
      { name: 'parity', label: 'Pages to Keep', type: 'select', defaultValue: 'odd', options: [
        { value: 'odd', label: 'Odd Pages Only (1, 3, 5...)' },
        { value: 'even', label: 'Even Pages Only (2, 4, 6...)' }
      ] }
    ],
    execute: async ({ items, options }) => {
      const res = await extractOddOrEvenPdfPages(items[0].bytes, options);
      return {
        blob: toPdfBlob(res.bytes),
        filename: `${options.parity || 'odd'}-pages-${items[0].file.name}`,
        summaryStats: [
          { label: 'Extracted Pages', value: res.pageCount },
          { label: 'Output Size', value: formatFileSize(res.sizeBytes) }
        ]
      };
    }
  }
};

export function mountPdfTool(toolId) {
  const spec = PDF_TOOL_SPECS[toolId];
  if (!spec) return;
  mountFileWorkspace(toolId, {
    ...spec,
    onFilesSelected: spec.allowedTypes?.includes('pdf') ? previewUploadedPdfs : undefined
  });
}
