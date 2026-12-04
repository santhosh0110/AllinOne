import { PDFDocument, StandardFonts, rgb } from '../../assets/vendor/pdf-lib.esm.js';
import JSZip from '../../assets/vendor/jszip.esm.js';
import { formatMoney } from './preview-engine.js';
import { parsePageRange } from './export-verifier.js';

function escXml(val) {
  return String(val ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function toWinAnsiSafe(val) {
  return String(val ?? '')
    .replaceAll('₹', 'Rs.')
    .replaceAll('€', 'EUR ')
    .replaceAll('£', 'GBP ')
    .replaceAll('—', '-')
    .replaceAll('–', '-')
    .replaceAll('→', '->')
    .replaceAll('·', '|')
    .replaceAll('•', '*')
    .replaceAll('…', '...')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, '');
}

function wrapText(text, maxChars = 84) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const w of words) {
    if ((line ? `${line} ${w}` : w).length > maxChars) {
      if (line) lines.push(line);
      line = w;
    } else {
      line = line ? `${line} ${w}` : w;
    }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [''];
}

/**
 * Extracts normalized metadata, tabular rows, and narrative sections across all 22 document schemas.
 */
export function extractDocumentExportModel({ schema, state = {}, computed = {} }) {
  const title = schema.documentTitle || schema.name || 'EverydayKit Document';
  const docNo = state.documentNumber || 'DRAFT';
  const currency = state.currency || 'INR';

  const metaPairs = [];
  const skipKeys = new Set([
    'items', 'earnings', 'deductions', 'sections', 'experiences', 'steps',
    'agenda', 'clauses', 'findings', 'businessLogo', 'notes', 'terms'
  ]);

  for (const sec of schema.sections || []) {
    for (const f of sec.fields || []) {
      if (skipKeys.has(f.name) || f.type === 'repeater' || f.type === 'file') continue;
      const val = state[f.name];
      if (val !== undefined && val !== null && String(val).trim() !== '') {
        metaPairs.push({ label: f.label, value: String(val) });
      }
    }
  }

  let tableHeaders = [];
  let tableRows = [];
  if (Array.isArray(state.items) && state.items.length > 0) {
    tableHeaders = ['Item / Description', 'Qty', 'Unit Price', 'Tax %', 'Line Total'];
    const rowItems = Array.isArray(computed.items) ? computed.items : state.items;
    tableRows = rowItems.map((it) => {
      const qty = Number(it.quantity ?? it.qty ?? 1);
      const rate = Number(it.unitPrice ?? it.rate ?? 0);
      const tax = Number(it.taxRate ?? 0);
      const total = it.lineTotal !== undefined ? it.lineTotal : qty * rate * (1 + tax / 100);
      return [
        String(it.description || it.name || 'Line item'),
        String(qty),
        formatMoney(rate, currency),
        `${tax}%`,
        formatMoney(total, currency)
      ];
    });
  } else if (Array.isArray(state.earnings) || Array.isArray(state.deductions)) {
    tableHeaders = ['Pay Component', 'Type', 'Amount'];
    for (const e of state.earnings || []) {
      tableRows.push([String(e.label || 'Earning'), 'Earning', formatMoney(Number(e.amount || 0), currency)]);
    }
    for (const d of state.deductions || []) {
      tableRows.push([String(d.label || 'Deduction'), 'Deduction', formatMoney(Number(d.amount || 0), currency)]);
    }
  } else {
    // Check structured list fields (experiences, steps, agenda, sections, clauses, findings)
    for (const listKey of ['sections', 'experiences', 'steps', 'agenda', 'clauses', 'findings']) {
      if (Array.isArray(state[listKey]) && state[listKey].length > 0) {
        tableHeaders = ['Section / Entry', 'Owner / Role', 'Details'];
        tableRows = state[listKey].map((row, idx) => [
          String(row.title || row.heading || row.role || row.step || `Entry ${idx + 1}`),
          String(row.owner || row.company || row.period || ''),
          String(row.body || row.summary || row.detail || row.notes || '')
        ]);
        break;
      }
    }
  }

  const summaryRows = [];
  if (computed.subtotal !== undefined) summaryRows.push(['Subtotal', formatMoney(computed.subtotal, currency)]);
  if (computed.taxTotal !== undefined) summaryRows.push(['Total Tax', formatMoney(computed.taxTotal, currency)]);
  if (computed.finalTotal !== undefined) summaryRows.push(['Grand Total', formatMoney(computed.finalTotal, currency)]);
  if (computed.netPay !== undefined) summaryRows.push(['Net Pay', formatMoney(computed.netPay, currency)]);
  if (computed.amountInWords) summaryRows.push(['Amount in Words', String(computed.amountInWords)]);

  return {
    title,
    docNo,
    currency,
    metaPairs,
    tableHeaders,
    tableRows,
    summaryRows,
    notes: String(state.notes || ''),
    terms: String(state.terms || '')
  };
}

/**
 * Generates a real multi-page vector PDF via pdf-lib with optional selected-page slicing.
 */
export async function generateDocumentPdfBytes({ schema, state, computed, pageRange = 'all' }) {
  const model = extractDocumentExportModel({ schema, state, computed });
  const fullPdf = await PDFDocument.create();
  const font = await fullPdf.embedFont(StandardFonts.Helvetica);
  const bold = await fullPdf.embedFont(StandardFonts.HelveticaBold);

  const W = 595;
  const H = 842;
  const margin = 44;
  let page = fullPdf.addPage([W, H]);
  let y = H - margin;

  const ensureSpace = (needed = 24) => {
    if (y - needed < margin + 28) {
      page = fullPdf.addPage([W, H]);
      y = H - margin;
    }
  };

  // Header band
  page.drawText(toWinAnsiSafe(model.title.toUpperCase()), { x: margin, y, size: 17, font: bold, color: rgb(0.11, 0.12, 0.16) });
  page.drawText(toWinAnsiSafe(`#${model.docNo}`), { x: W - margin - 110, y, size: 12, font: bold, color: rgb(0.42, 0.31, 0.92) });
  y -= 24;
  page.drawLine({ start: { x: margin, y }, end: { x: W - margin, y }, thickness: 1.2, color: rgb(0.55, 0.45, 0.97) });
  y -= 18;

  // Metadata pairs
  for (const m of model.metaPairs) {
    const valLines = wrapText(`${m.label}: ${m.value}`, 86);
    for (const ln of valLines) {
      ensureSpace(16);
      page.drawText(toWinAnsiSafe(ln), { x: margin, y, size: 10, font, color: rgb(0.18, 0.2, 0.25) });
      y -= 14;
    }
  }

  // Table rows
  if (model.tableRows.length > 0) {
    y -= 10;
    ensureSpace(28);
    page.drawText(toWinAnsiSafe(model.tableHeaders.join('   |   ')), { x: margin, y, size: 10, font: bold, color: rgb(0.1, 0.11, 0.14) });
    y -= 14;
    page.drawLine({ start: { x: margin, y }, end: { x: W - margin, y }, thickness: 0.7, color: rgb(0.8, 0.82, 0.86) });
    y -= 12;

    for (const row of model.tableRows) {
      const wrapped = wrapText(row.filter(Boolean).join('  -  '), 84);
      for (const ln of wrapped) {
        ensureSpace(16);
        page.drawText(toWinAnsiSafe(ln), { x: margin, y, size: 9.5, font, color: rgb(0.16, 0.18, 0.22) });
        y -= 14;
      }
    }
  }

  // Summary block
  if (model.summaryRows.length > 0) {
    y -= 10;
    ensureSpace(20 * model.summaryRows.length);
    page.drawLine({ start: { x: margin, y }, end: { x: W - margin, y }, thickness: 0.9, color: rgb(0.55, 0.45, 0.97) });
    y -= 16;
    for (const [k, v] of model.summaryRows) {
      ensureSpace(18);
      page.drawText(toWinAnsiSafe(`${k}: ${v}`), { x: margin, y, size: k === 'Grand Total' || k === 'Net Pay' ? 11.5 : 10, font: bold, color: rgb(0.1, 0.11, 0.15) });
      y -= 16;
    }
  }

  if (model.notes) {
    y -= 8;
    for (const ln of wrapText(`Notes: ${model.notes}`, 84)) {
      ensureSpace(16);
      page.drawText(toWinAnsiSafe(ln), { x: margin, y, size: 9.5, font, color: rgb(0.3, 0.32, 0.38) });
      y -= 13;
    }
  }

  // Page numbers footer
  const totalPages = fullPdf.getPageCount();
  for (let i = 0; i < totalPages; i++) {
    const p = fullPdf.getPage(i);
    p.drawText(toWinAnsiSafe(`Page ${i + 1} of ${totalPages} | Generated locally by EverydayKit`), {
      x: margin,
      y: 22,
      size: 8.5,
      font,
      color: rgb(0.45, 0.48, 0.55)
    });
  }

  const selectedIndices = parsePageRange(pageRange, totalPages);
  if (selectedIndices.length > 0 && selectedIndices.length < totalPages) {
    const sliced = await PDFDocument.create();
    const copied = await sliced.copyPages(fullPdf, selectedIndices);
    for (const cp of copied) sliced.addPage(cp);
    return new Uint8Array(await sliced.save());
  }
  return new Uint8Array(await fullPdf.save());
}

/**
 * Generates a real OOXML Word (.docx) document archive via JSZip.
 */
export async function generateDocxBytes({ schema, state, computed }) {
  const model = extractDocumentExportModel({ schema, state, computed });
  const zip = new JSZip();

  zip.file('[Content_Types].xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
    `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
    `<Default Extension="xml" ContentType="application/xml"/>` +
    `<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>` +
    `</Types>`
  );

  zip.file('_rels/.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
    `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>` +
    `</Relationships>`
  );

  const p = (txt, bold = false) =>
    `<w:p><w:r>${bold ? '<w:rPr><w:b/></w:rPr>' : ''}<w:t xml:space="preserve">${escXml(txt)}</w:t></w:r></w:p>`;

  const bodyParts = [
    p(`${model.title} (#${model.docNo})`, true),
    ...model.metaPairs.map((m) => p(`${m.label}: ${m.value}`)),
    ...(model.tableRows.length ? [p(''), p(model.tableHeaders.join(' | '), true)] : []),
    ...model.tableRows.map((r) => p(r.filter(Boolean).join(' | '))),
    ...(model.summaryRows.length ? [p('')] : []),
    ...model.summaryRows.map(([k, v]) => p(`${k}: ${v}`, true)),
    ...(model.notes ? [p(''), p(`Notes: ${model.notes}`)] : [])
  ];

  zip.file('word/document.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${bodyParts.join('')}</w:body></w:document>`
  );

  return await zip.generateAsync({ type: 'uint8array' });
}

/**
 * Generates a real OOXML Excel (.xlsx) workbook archive via JSZip.
 */
export async function generateXlsxBytes({ schema, state, computed }) {
  const model = extractDocumentExportModel({ schema, state, computed });
  const zip = new JSZip();

  zip.file('[Content_Types].xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
    `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
    `<Default Extension="xml" ContentType="application/xml"/>` +
    `<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>` +
    `<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>` +
    `</Types>`
  );

  zip.file('_rels/.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
    `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>` +
    `</Relationships>`
  );

  zip.file('xl/_rels/workbook.xml.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
    `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>` +
    `</Relationships>`
  );

  zip.file('xl/workbook.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">` +
    `<sheets><sheet name="Document" sheetId="1" r:id="rId1"/></sheets></workbook>`
  );

  const rows = [
    [model.title, `#${model.docNo}`],
    ...model.metaPairs.map((m) => [m.label, m.value]),
    [],
    ...(model.tableRows.length ? [model.tableHeaders, ...model.tableRows] : []),
    [],
    ...model.summaryRows
  ];

  const colLetter = (idx) => String.fromCharCode(65 + (idx % 26));
  const xmlRows = rows.map((cols, rIdx) => {
    const cells = cols.map((val, cIdx) => {
      const ref = `${colLetter(cIdx)}${rIdx + 1}`;
      return `<c r="${ref}" t="inlineStr"><is><t>${escXml(val)}</t></is></c>`;
    }).join('');
    return `<row r="${rIdx + 1}">${cells}</row>`;
  }).join('');

  zip.file('xl/worksheets/sheet1.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${xmlRows}</sheetData></worksheet>`
  );

  return await zip.generateAsync({ type: 'uint8array' });
}

/**
 * Generates a real OOXML PowerPoint (.pptx) presentation deck via JSZip.
 */
export async function generatePptxBytes({ schema, state, computed }) {
  const model = extractDocumentExportModel({ schema, state, computed });
  const zip = new JSZip();

  zip.file('[Content_Types].xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
    `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
    `<Default Extension="xml" ContentType="application/xml"/>` +
    `<Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>` +
    `<Override PartName="/ppt/slides/slide1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>` +
    `<Override PartName="/ppt/slides/slide2.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>` +
    `</Types>`
  );

  zip.file('_rels/.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
    `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>` +
    `</Relationships>`
  );

  zip.file('ppt/_rels/presentation.xml.rels',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
    `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide1.xml"/>` +
    `<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide2.xml"/>` +
    `</Relationships>`
  );

  zip.file('ppt/presentation.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<p:presentation xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">` +
    `<p:sldIdLst><p:sldId id="256" r:id="rId1"/><p:sldId id="257" r:id="rId2"/></p:sldIdLst>` +
    `<p:sldSz cx="9144000" cy="6858000" type="screen4x3"/></p:presentation>`
  );

  const makeSlide = (heading, lines) => {
    const paras = [heading, ...lines].map((l) =>
      `<a:p><a:r><a:t>${escXml(l)}</a:t></a:r></a:p>`
    ).join('');
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">` +
      `<p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>` +
      `<p:sp><p:nvSpPr><p:cNvPr id="2" name="Content"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>` +
      `<p:spPr><a:xfrm><a:off x="457200" y="457200"/><a:ext cx="8229600" cy="5943600"/></a:xfrm></p:spPr>` +
      `<p:txBody><a:bodyPr/><a:lstStyle/>${paras}</p:txBody></p:sp>` +
      `</p:spTree></p:cSld></p:sld>`;
  };

  zip.file('ppt/slides/slide1.xml', makeSlide(`${model.title} (#${model.docNo})`, model.metaPairs.slice(0, 8).map((m) => `${m.label}: ${m.value}`)));
  zip.file('ppt/slides/slide2.xml', makeSlide('Summary & Items', [
    ...model.tableRows.slice(0, 8).map((r) => r.filter(Boolean).join(' — ')),
    ...model.summaryRows.map(([k, v]) => `${k}: ${v}`)
  ]));

  return await zip.generateAsync({ type: 'uint8array' });
}

/**
 * Generates a high-resolution PNG snapshot of the document via HTML5 Canvas.
 */
export async function generateDocumentPngBytes({ schema, state, computed }) {
  const model = extractDocumentExportModel({ schema, state, computed });
  const canvas = document.createElement('canvas');
  canvas.width = 1000;
  canvas.height = 1320;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#8B72F8';
  ctx.fillRect(0, 0, canvas.width, 16);

  ctx.fillStyle = '#111318';
  ctx.font = 'bold 34px Inter, sans-serif';
  ctx.fillText(model.title, 48, 80);

  ctx.fillStyle = '#6D51F2';
  ctx.font = 'bold 20px monospace';
  ctx.fillText(`#${model.docNo}`, 48, 114);

  let y = 164;
  ctx.font = '18px Inter, sans-serif';
  ctx.fillStyle = '#242731';
  for (const m of model.metaPairs.slice(0, 10)) {
    ctx.fillText(`${m.label}: ${m.value}`.slice(0, 86), 48, y);
    y += 30;
  }
  y += 20;
  ctx.font = 'bold 18px Inter, sans-serif';
  if (model.tableRows.length) {
    ctx.fillText(model.tableHeaders.join('  |  '), 48, y);
    y += 32;
    ctx.font = '17px Inter, sans-serif';
    for (const r of model.tableRows.slice(0, 12)) {
      ctx.fillText(r.filter(Boolean).join('  —  ').slice(0, 92), 48, y);
      y += 28;
    }
  }
  y += 24;
  ctx.font = 'bold 22px Inter, sans-serif';
  for (const [k, v] of model.summaryRows) {
    ctx.fillText(`${k}: ${v}`.slice(0, 74), 48, y);
    y += 34;
  }

  const blob = await new Promise((res) => canvas.toBlob(res, 'image/png'));
  return new Uint8Array(await blob.arrayBuffer());
}
