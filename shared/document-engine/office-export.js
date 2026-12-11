import { PDFDocument, StandardFonts, rgb, degrees } from '../../assets/vendor/pdf-lib.esm.js';
import JSZip from '../../assets/vendor/jszip.esm.js';
import { formatMoney } from './preview-engine.js';
import { parsePageRange } from './export-verifier.js';

function decodeImageDataUrl(dataUrl) {
  const s = String(dataUrl || '');
  if (!s.startsWith('data:image/')) return null;
  const b64 = s.split(',')[1];
  if (!b64 || typeof atob !== 'function') return null;
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  if (s.startsWith('data:image/png')) return { kind: 'png', bytes };
  if (s.startsWith('data:image/jpeg') || s.startsWith('data:image/jpg')) return { kind: 'jpg', bytes };
  return null;
}

async function embedImageFromDataUrl(pdfDoc, dataUrl) {
  const decoded = decodeImageDataUrl(dataUrl);
  if (!decoded) return null;
  try {
    return decoded.kind === 'png'
      ? await pdfDoc.embedPng(decoded.bytes)
      : await pdfDoc.embedJpg(decoded.bytes);
  } catch {
    return null;
  }
}

function getFontConfig(fontStyle) {
  if (fontStyle === 'serif') {
    return {
      regular: StandardFonts.TimesRoman,
      bold: StandardFonts.TimesRomanBold,
      css: 'Georgia, "Times New Roman", Times, serif'
    };
  }
  if (fontStyle === 'mono') {
    return {
      regular: StandardFonts.Courier,
      bold: StandardFonts.CourierBold,
      css: '"Courier New", Consolas, monospace'
    };
  }
  return {
    regular: StandardFonts.Helvetica,
    bold: StandardFonts.HelveticaBold,
    css: 'Inter, system-ui, -apple-system, Segoe UI, Roboto, sans-serif'
  };
}

function getStampMeta(stamp) {
  const s = String(stamp || 'none').toLowerCase();
  if (s === 'none' || !s) return null;
  const labels = {
    draft: { label: 'DRAFT', pdfRgb: [0.45, 0.48, 0.56], hex: '#64748B' },
    paid: { label: 'PAID', pdfRgb: [0.06, 0.58, 0.42], hex: '#059669' },
    approved: { label: 'APPROVED', pdfRgb: [0.22, 0.44, 0.86], hex: '#2563EB' },
    confidential: { label: 'CONFIDENTIAL', pdfRgb: [0.80, 0.18, 0.24], hex: '#DC2626' },
    urgent: { label: 'URGENT', pdfRgb: [0.82, 0.44, 0.08], hex: '#D97706' }
  };
  return labels[s] || null;
}

function escXml(val) {
  return String(val ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function escHtml(val) {
  return String(val ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function toWinAnsiSafe(val) {
  return String(val ?? '')
    .replaceAll('₹', 'Rs.')
    .replaceAll('€', 'EUR ')
    .replaceAll('£', 'GBP ')
    .replaceAll('¥', 'JPY ')
    .replaceAll('—', '-')
    .replaceAll('–', '-')
    .replaceAll('→', '->')
    .replaceAll('←', '<-')
    .replaceAll('·', '|')
    .replaceAll('•', '*')
    .replaceAll('…', '...')
    .replaceAll('’', "'")
    .replaceAll('‘', "'")
    .replaceAll('“', '"')
    .replaceAll('”', '"')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, '');
}

function wrapText(text, maxChars = 84) {
  const rawParagraphs = String(text ?? '').split(/\r?\n/);
  const out = [];
  for (const para of rawParagraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      out.push('');
      continue;
    }
    let line = '';
    for (const w of words) {
      if ((line ? `${line} ${w}` : w).length > maxChars) {
        if (line) out.push(line);
        if (w.length > maxChars) {
          for (let i = 0; i < w.length; i += maxChars) {
            out.push(w.slice(i, i + maxChars));
          }
          line = '';
        } else {
          line = w;
        }
      } else {
        line = line ? `${line} ${w}` : w;
      }
    }
    if (line) out.push(line);
  }
  return out.length ? out : [''];
}

const TEMPLATE_COLORS = Object.freeze({
  modern: { rgb: [0.31, 0.27, 0.9], hex: '#4F46E5' },
  classic: { rgb: [0.06, 0.09, 0.16], hex: '#0F172A' },
  emerald: { rgb: [0.02, 0.47, 0.34], hex: '#059669' },
  crimson: { rgb: [0.75, 0.09, 0.25], hex: '#BE123C' },
  minimal: { rgb: [0.28, 0.33, 0.41], hex: '#475569' },
  thermal: { rgb: [0.12, 0.16, 0.23], hex: '#1E293B' }
});

function getAccentPalette(templateId = 'modern') {
  return TEMPLATE_COLORS[templateId] || TEMPLATE_COLORS.modern;
}

/**
 * Extracts normalized issuer, parties, metadata, narrative blocks, itemized rows,
 * HSN summaries, totals, notes, terms, and signatory across all 22 document schemas.
 */
export function extractDocumentExportModel({ schema = {}, state = {}, computed = {}, layout = {} }) {
  const title = typeof schema.resolveTitle === 'function'
    ? schema.resolveTitle(state)
    : (schema.documentTitle || schema.name || 'EverydayKit Document');
  const docNo = state.documentNumber || 'DRAFT';
  const currency = state.currency || 'INR';

  const issuer = {
    name: String(state.businessName || state.employerName || '').trim(),
    address: String(state.businessAddress || '').trim(),
    phone: String(state.businessPhone || '').trim(),
    email: String(state.businessEmail || '').trim(),
    gstin: String(state.businessGstin || '').trim(),
    state: String(state.businessState || '').trim(),
    reverseCharge: Boolean(state.reverseCharge),
    logoDataUrl: typeof state.businessLogo === 'string' && state.businessLogo.startsWith('data:image/')
      ? state.businessLogo
      : ''
  };

  const parties = [];
  for (const party of schema.parties || []) {
    const lines = [];
    for (const f of party.fields || []) {
      const val = state[f.field];
      if (val !== undefined && val !== null && String(val).trim() !== '') {
        lines.push(f.prefix ? `${f.prefix}${val}` : String(val).trim());
      }
    }
    if (lines.length > 0) {
      parties.push({ title: party.title, lines });
    }
  }

  const seenMetaFields = new Set([
    'businessName', 'employerName', 'businessLogo', 'businessAddress',
    'businessPhone', 'businessEmail', 'businessGstin', 'businessState',
    'documentNumber', 'notes', 'terms', 'signatoryName', 'reverseCharge'
  ]);
  for (const p of schema.parties || []) {
    for (const f of p.fields || []) seenMetaFields.add(f.field);
  }

  const metaPairs = [];
  if (Array.isArray(schema.previewMeta) && schema.previewMeta.length > 0) {
    for (const m of schema.previewMeta) {
      const val = state[m.field];
      if (val !== undefined && val !== null && String(val).trim() !== '') {
        metaPairs.push({ label: m.label, value: String(val).trim() });
        seenMetaFields.add(m.field);
      }
    }
  }

  const narrativeSkipKeys = new Set([
    'items', 'earnings', 'deductions', 'sections', 'experience', 'experiences',
    'docSteps', 'sopSteps', 'clauses', 'actionItems', 'findings', 'milestones',
    'executiveSummary', 'scopeDetails', 'openingHook', 'bodyDetails', 'closingNote',
    'paragraphOne', 'paragraphTwo', 'summary', 'overview', 'prerequisites',
    'procedureTitle', 'scope', 'purpose', 'agendaSummary', 'executiveOverview',
    'recommendation', 'citationText', 'goalSummary', 'customParagraph'
  ]);

  if (metaPairs.length === 0) {
    for (const sec of schema.sections || []) {
      if (typeof sec.visibleWhen === 'function' && !sec.visibleWhen(state)) continue;
      for (const f of sec.fields || []) {
        if (typeof f.visibleWhen === 'function' && !f.visibleWhen(state)) continue;
        if (seenMetaFields.has(f.name) || narrativeSkipKeys.has(f.name) || f.type === 'repeater' || f.type === 'logo' || f.type === 'file') continue;
        const val = state[f.name];
        if (val !== undefined && val !== null && String(val).trim() !== '') {
          metaPairs.push({ label: f.label, value: String(val).trim() });
        }
      }
    }
  }

  // Narrative Blocks for Letters, Structured Docs (Resume, SOP, Policy, MoM, Cert, Report, Tech Docs, Proposals)
  const narrativeBlocks = [];
  if (schema.kind === 'letter' && typeof schema.buildLetterParagraphs === 'function') {
    const paragraphs = schema.buildLetterParagraphs(state).filter(Boolean);
    if (paragraphs.length > 0) {
      narrativeBlocks.push({ heading: '', body: '', items: [], paragraphs });
    }
  } else if (schema.kind === 'structured-doc' && typeof schema.buildSections === 'function') {
    for (const blk of schema.buildSections(state)) {
      if (!blk) continue;
      narrativeBlocks.push({
        heading: blk.heading || '',
        body: blk.body ? String(blk.body) : '',
        items: Array.isArray(blk.items) ? blk.items.map((x) => String(x)) : [],
        paragraphs: []
      });
    }
  } else if (schema.kind === 'proposal') {
    if (state.executiveSummary) {
      narrativeBlocks.push({ heading: 'Executive Summary', body: String(state.executiveSummary), items: [], paragraphs: [] });
    }
    if (state.scopeDetails) {
      narrativeBlocks.push({ heading: 'Scope & Approach', body: String(state.scopeDetails), items: [], paragraphs: [] });
    }
  }

  // Tabular Items & HSN Summary
  let tableHeaders = [];
  let tableRows = [];
  const showHsn = Boolean(schema.showHsn);
  const showTax = schema.showTax !== false;
  const showDiscount = schema.showDiscount !== false;
  const showPricing = schema.showPricing !== false;

  if (schema.kind === 'salary-slip' && (Array.isArray(state.earnings) || Array.isArray(state.deductions))) {
    tableHeaders = ['Pay Component', 'Category', 'Amount'];
    for (const e of computed.earnings || state.earnings || []) {
      tableRows.push([String(e.label || 'Earning'), 'Earning', formatMoney(Number(e.amount || 0), currency)]);
    }
    for (const d of computed.deductions || state.deductions || []) {
      tableRows.push([String(d.label || 'Deduction'), 'Deduction', formatMoney(Number(d.amount || 0), currency)]);
    }
  } else if (Array.isArray(computed.lines) && computed.lines.length > 0) {
    tableHeaders = ['#', 'Description'];
    if (showHsn) tableHeaders.push('HSN/SAC');
    tableHeaders.push('Qty', 'Unit');
    if (showPricing) tableHeaders.push('Rate');
    if (showPricing && showDiscount) tableHeaders.push('Disc %');
    if (showPricing && showTax) tableHeaders.push('Tax %');
    if (showPricing) tableHeaders.push('Amount');

    tableRows = computed.lines.map((line) => {
      const cells = [String(line.index), String(line.description || '-')];
      if (showHsn) cells.push(String(line.hsn || '-'));
      cells.push(String(line.qty), String(line.unit || 'pcs'));
      if (showPricing) cells.push(formatMoney(line.unitPrice, currency));
      if (showPricing && showDiscount) cells.push(`${line.discountPct}%`);
      if (showPricing && showTax) cells.push(`${line.taxPct}%`);
      if (showPricing) cells.push(formatMoney(line.lineTotal, currency));
      return cells;
    });
  } else if (Array.isArray(state.items) && state.items.length > 0) {
    tableHeaders = ['#', 'Description'];
    if (showHsn) tableHeaders.push('HSN/SAC');
    tableHeaders.push('Qty', 'Unit');
    if (showPricing) tableHeaders.push('Rate');
    if (showPricing && showDiscount) tableHeaders.push('Disc %');
    if (showPricing && showTax) tableHeaders.push('Tax %');
    if (showPricing) tableHeaders.push('Amount');

    tableRows = state.items.map((it, idx) => {
      const qty = Number(it.qty ?? it.quantity ?? 1);
      const rate = Number(it.unitPrice ?? it.rate ?? 0);
      const discPct = Number(it.discountPct ?? 0);
      const taxPct = Number(it.taxPct ?? it.taxRate ?? 0);
      const net = qty * rate * (1 - discPct / 100);
      const total = it.lineTotal !== undefined ? it.lineTotal : net * (1 + taxPct / 100);
      const cells = [String(idx + 1), String(it.description || it.name || 'Line item')];
      if (showHsn) cells.push(String(it.hsn || '-'));
      cells.push(String(qty), String(it.unit || 'pcs'));
      if (showPricing) cells.push(formatMoney(rate, currency));
      if (showPricing && showDiscount) cells.push(`${discPct}%`);
      if (showPricing && showTax) cells.push(`${taxPct}%`);
      if (showPricing) cells.push(formatMoney(total, currency));
      return cells;
    });
  }

  let hsnSummaryHeaders = [];
  let hsnSummaryRows = [];
  if (showHsn && Array.isArray(computed.hsnSummary) && computed.hsnSummary.some((h) => h.hsn !== 'N/A')) {
    const isInter = Boolean(computed.supply && computed.supply.isInterState);
    hsnSummaryHeaders = isInter
      ? ['HSN/SAC', 'Taxable', 'IGST', 'Total Tax']
      : ['HSN/SAC', 'Taxable', 'CGST', 'SGST', 'Total Tax'];
    hsnSummaryRows = computed.hsnSummary.map((h) =>
      isInter
        ? [h.hsn, formatMoney(h.taxable, currency), formatMoney(h.igst, currency), formatMoney(h.totalTax, currency)]
        : [h.hsn, formatMoney(h.taxable, currency), formatMoney(h.cgst, currency), formatMoney(h.sgst, currency), formatMoney(h.totalTax, currency)]
    );
  }

  // Detailed Financial / Totals Summary
  const summaryRows = [];
  if (schema.kind === 'salary-slip' && computed.netPay !== undefined) {
    if (computed.grossEarnings !== undefined) summaryRows.push(['Gross Earnings', formatMoney(computed.grossEarnings, currency)]);
    if (computed.totalDeductions !== undefined) summaryRows.push(['Total Deductions', formatMoney(computed.totalDeductions, currency)]);
    summaryRows.push(['Net Payable', formatMoney(computed.netPay, currency)]);
    if (computed.netPayInWords) summaryRows.push(['Net Pay in Words', String(computed.netPayInWords)]);
  } else if (schema.kind === 'receipt-simple') {
    const amt = Number(state.amountReceived || 0);
    summaryRows.push(['Amount Received', formatMoney(amt, currency)]);
    if (computed.amountInWords) summaryRows.push(['Received Amount in Words', String(computed.amountInWords)]);
  } else if (
    showPricing &&
    schema.kind !== 'structured-doc' &&
    schema.kind !== 'letter' &&
    computed &&
    (Array.isArray(computed.lines) || (computed.finalTotal ?? 0) > 0)
  ) {
    if (computed.lineSubtotal !== undefined) summaryRows.push(['Line Subtotal', formatMoney(computed.lineSubtotal, currency)]);
    else if (computed.subtotal !== undefined) summaryRows.push(['Subtotal', formatMoney(computed.subtotal, currency)]);

    if (computed.itemDiscountTotal > 0) summaryRows.push(['Item Discounts', `-${formatMoney(computed.itemDiscountTotal, currency)}`]);
    if (computed.overallDiscount > 0) summaryRows.push(['Overall Discount', `-${formatMoney(computed.overallDiscount, currency)}`]);
    if (computed.taxableAmount !== undefined) summaryRows.push(['Taxable Amount', formatMoney(computed.taxableAmount, currency)]);

    if (showTax && computed.totalTax > 0) {
      if (computed.supply && computed.supply.isInterState) {
        summaryRows.push(['IGST', formatMoney(computed.igstTotal, currency)]);
      } else {
        summaryRows.push(['CGST', formatMoney(computed.cgstTotal, currency)]);
        summaryRows.push(['SGST', formatMoney(computed.sgstTotal, currency)]);
      }
    } else if (computed.taxTotal !== undefined) {
      summaryRows.push(['Total Tax', formatMoney(computed.taxTotal, currency)]);
    }

    if (computed.additionalCharges > 0) summaryRows.push(['Additional Charges', formatMoney(computed.additionalCharges, currency)]);
    if (computed.roundOff && computed.roundOff !== 0) {
      summaryRows.push(['Round Off', `${computed.roundOff > 0 ? '+' : ''}${formatMoney(computed.roundOff, currency)}`]);
    }
    if (computed.finalTotal !== undefined) summaryRows.push(['Grand Total', formatMoney(computed.finalTotal, currency)]);
    if (computed.amountInWords) summaryRows.push(['Amount in Words', String(computed.amountInWords)]);
  }

  return {
    title,
    docNo,
    currency,
    issuer,
    parties,
    metaPairs,
    narrativeBlocks,
    tableHeaders,
    tableRows,
    hsnSummaryHeaders,
    hsnSummaryRows,
    summaryRows,
    notes: String(state.notes || '').trim(),
    terms: String(state.terms || '').trim(),
    signatoryName: String(state.signatoryName || '').trim(),
    signatureImage: typeof state.signatureImage === 'string' && state.signatureImage.startsWith('data:image/') ? state.signatureImage : '',
    qrDataUrl: typeof state.qrDataUrl === 'string' && state.qrDataUrl.startsWith('data:image/') ? state.qrDataUrl : '',
    qrCaption: String(state.qrCaption || '').trim(),
    layout: {
      template: layout.template || schema.defaultTemplate || 'modern',
      pageSize: layout.pageSize || schema.defaultPageSize || 'a4',
      orientation: layout.orientation || 'portrait',
      fontStyle: layout.fontStyle || 'sans',
      stamp: layout.stamp || 'none'
    }
  };
}

function estimateColumnWidths(headers, rows, totalWidth) {
  const count = headers.length;
  if (count === 0) return [];
  const weights = headers.map((h, idx) => {
    const headerLen = String(h).length;
    let maxRowLen = headerLen;
    for (const r of rows.slice(0, 25)) {
      maxRowLen = Math.max(maxRowLen, Math.min(40, String(r[idx] ?? '').length));
    }
    if (/description|item|component/i.test(String(h))) return Math.max(18, maxRowLen * 1.4);
    if (String(h) === '#') return 4;
    return Math.max(7, maxRowLen * 0.9);
  });
  const totalWeight = weights.reduce((a, b) => a + b, 0) || count;
  return weights.map((w) => (w / totalWeight) * totalWidth);
}

/**
 * Generates a real multi-page vector PDF via pdf-lib supporting Portrait/Landscape,
 * 80mm Receipt width, logo embedding, structured docs, tables, HSN summary & selected-page slicing.
 */
export async function generateDocumentPdfBytes({ schema, state, computed, layout = {}, pageRange = 'all' }) {
  const model = extractDocumentExportModel({ schema, state, computed, layout });
  const fullPdf = await PDFDocument.create();
  const fontCfg = getFontConfig(model.layout.fontStyle);
  const stampMeta = getStampMeta(model.layout.stamp);
  const font = await fullPdf.embedFont(fontCfg.regular);
  const bold = await fullPdf.embedFont(fontCfg.bold);

  const isReceipt = model.layout.pageSize === 'receipt';
  const isLandscape = !isReceipt && model.layout.orientation === 'landscape';
  const W = isReceipt ? 260 : (isLandscape ? 842 : 595);
  const H = isReceipt ? 842 : (isLandscape ? 595 : 842);
  const margin = isReceipt ? 16 : 30;
  const contentWidth = W - margin * 2;
  const wrapChars = isReceipt ? 38 : (isLandscape ? 132 : 92);
  const bottomLimit = isReceipt ? 28 : 34;
  const [ar, ag, ab] = getAccentPalette(model.layout.template).rgb;
  const accentColor = rgb(ar, ag, ab);

  const embeddedLogo = await embedImageFromDataUrl(fullPdf, model.issuer.logoDataUrl);
  const embeddedSignature = await embedImageFromDataUrl(fullPdf, model.signatureImage);
  const embeddedQr = await embedImageFromDataUrl(fullPdf, model.qrDataUrl);

  let page = fullPdf.addPage([W, H]);
  let y = H - margin;

  const drawWatermarkIfNeeded = (targetPage) => {
    if (!stampMeta) return;
    const [sr, sg, sb] = stampMeta.pdfRgb;
    const tint = rgb(0.75 + sr * 0.2, 0.75 + sg * 0.2, 0.75 + sb * 0.2);
    const labelSize = isReceipt ? 22 : 46;
    const tw = bold.widthOfTextAtSize(stampMeta.label, labelSize);
    targetPage.drawText(stampMeta.label, {
      x: Math.max(margin, (W - tw * 0.85) / 2),
      y: H * 0.44,
      size: labelSize,
      font: bold,
      color: tint,
      rotate: degrees(-18)
    });
  };
  drawWatermarkIfNeeded(page);

  const ensureSpace = (needed = 20) => {
    if (y - needed < bottomLimit) {
      page = fullPdf.addPage([W, H]);
      drawWatermarkIfNeeded(page);
      y = H - margin;
    }
  };

  // Top Header Band
  const logoOffset = embeddedLogo ? 40 : 0;
  if (embeddedLogo) {
    const dims = embeddedLogo.scaleToFit(32, 32);
    page.drawImage(embeddedLogo, { x: margin, y: y - dims.height + 8, width: dims.width, height: dims.height });
  }

  const titleText = toWinAnsiSafe(model.title.toUpperCase());
  const docNoText = toWinAnsiSafe(`#${model.docNo}`);
  const titleSize = isReceipt ? 11.5 : 15;
  const docNoSize = isReceipt ? 9 : 10.5;
  const docNoWidth = bold.widthOfTextAtSize(docNoText, docNoSize);

  page.drawText(titleText, { x: margin + logoOffset, y, size: titleSize, font: bold, color: rgb(0.08, 0.1, 0.14) });
  if (!isReceipt) {
    page.drawText(docNoText, { x: Math.max(margin, W - margin - docNoWidth), y, size: docNoSize, font: bold, color: accentColor });
    if (stampMeta) {
      const [sr, sg, sb] = stampMeta.pdfRgb;
      const badgeW = Math.min(104, bold.widthOfTextAtSize(stampMeta.label, 7.5) + 12);
      const badgeX = W - margin - badgeW;
      page.drawRectangle({ x: badgeX, y: y - 19, width: badgeW, height: 14, borderWidth: 1, borderColor: rgb(sr, sg, sb) });
      page.drawText(stampMeta.label, { x: badgeX + 6, y: y - 15.5, size: 7.5, font: bold, color: rgb(sr, sg, sb) });
    }
  } else {
    y -= 13;
    page.drawText(docNoText, { x: margin, y, size: docNoSize, font: bold, color: accentColor });
  }
  y -= 15;

  // Issuer block
  if (model.issuer.name) {
    page.drawText(toWinAnsiSafe(model.issuer.name), { x: margin + logoOffset, y, size: isReceipt ? 9 : 10.5, font: bold, color: accentColor });
    y -= 12.5;
  }
  const issuerSub = [
    ...wrapText(model.issuer.address, isReceipt ? wrapChars : Math.floor(wrapChars * 0.72)),
    [model.issuer.phone, model.issuer.email].filter(Boolean).join(' | '),
    [
      model.issuer.gstin ? `GSTIN: ${model.issuer.gstin}` : '',
      model.issuer.state ? `State: ${model.issuer.state}` : '',
      model.issuer.reverseCharge ? 'Reverse Charge Applicable' : ''
    ].filter(Boolean).join(' | ')
  ].filter(Boolean);

  for (const line of issuerSub) {
    ensureSpace(12);
    page.drawText(toWinAnsiSafe(line), { x: margin, y, size: isReceipt ? 7.8 : 8.5, font, color: rgb(0.32, 0.36, 0.44) });
    y -= 10.5;
  }

  y -= 3;
  page.drawLine({ start: { x: margin, y }, end: { x: W - margin, y }, thickness: 1.2, color: accentColor });
  y -= 11;

  // Parties (2-column side-by-side grid on A4, stacked on 80mm Receipt)
  if (!isReceipt && model.parties.length >= 2) {
    const colGap = 14;
    const colW = (contentWidth - colGap) / 2;
    const colWrap = Math.max(28, Math.floor(colW / 4.8));
    for (let i = 0; i < model.parties.length; i += 2) {
      const leftParty = model.parties[i];
      const rightParty = model.parties[i + 1];
      const buildLines = (p) => {
        if (!p) return [];
        const out = [{ text: p.title.toUpperCase(), isTitle: true }];
        for (const pl of p.lines) {
          for (const w of wrapText(pl, colWrap)) out.push({ text: w, isTitle: false });
        }
        return out;
      };
      const lLines = buildLines(leftParty);
      const rLines = buildLines(rightParty);
      const maxRows = Math.max(lLines.length, rLines.length);
      ensureSpace(maxRows * 10.5 + 8);
      for (let r = 0; r < maxRows; r++) {
        const ly = y - r * 10.5;
        if (lLines[r]) {
          page.drawText(toWinAnsiSafe(lLines[r].text), {
            x: margin,
            y: ly,
            size: lLines[r].isTitle ? 8 : 8.8,
            font: lLines[r].isTitle ? bold : font,
            color: lLines[r].isTitle ? accentColor : rgb(0.14, 0.16, 0.22)
          });
        }
        if (rLines[r]) {
          page.drawText(toWinAnsiSafe(rLines[r].text), {
            x: margin + colW + colGap,
            y: ly,
            size: rLines[r].isTitle ? 8 : 8.8,
            font: rLines[r].isTitle ? bold : font,
            color: rLines[r].isTitle ? accentColor : rgb(0.14, 0.16, 0.22)
          });
        }
      }
      y -= maxRows * 10.5 + 5;
    }
  } else {
    for (const party of model.parties) {
      ensureSpace(20);
      page.drawText(toWinAnsiSafe(party.title.toUpperCase()), { x: margin, y, size: 8, font: bold, color: accentColor });
      y -= 10.5;
      for (const pLine of party.lines) {
        for (const wrapped of wrapText(pLine, wrapChars)) {
          ensureSpace(12);
          page.drawText(toWinAnsiSafe(wrapped), { x: margin, y, size: isReceipt ? 8 : 8.8, font, color: rgb(0.14, 0.16, 0.22) });
          y -= 10.5;
        }
      }
      y -= 3;
    }
  }

  // Metadata (compact 2-column key-value grid on A4)
  if (model.metaPairs.length > 0) {
    if (!isReceipt && model.metaPairs.length >= 2) {
      const colW = (contentWidth - 14) / 2;
      const metaWrap = Math.max(28, Math.floor(colW / 4.8));
      for (let i = 0; i < model.metaPairs.length; i += 2) {
        const leftM = model.metaPairs[i];
        const rightM = model.metaPairs[i + 1];
        const lText = wrapText(`${leftM.label}: ${leftM.value}`, metaWrap);
        const rText = rightM ? wrapText(`${rightM.label}: ${rightM.value}`, metaWrap) : [];
        const rowsNeeded = Math.max(lText.length, rText.length);
        ensureSpace(rowsNeeded * 10.5 + 4);
        for (let r = 0; r < rowsNeeded; r++) {
          if (lText[r]) {
            page.drawText(toWinAnsiSafe(lText[r]), { x: margin, y: y - r * 10.5, size: 8.5, font, color: rgb(0.18, 0.2, 0.25) });
          }
          if (rText[r]) {
            page.drawText(toWinAnsiSafe(rText[r]), { x: margin + colW + 14, y: y - r * 10.5, size: 8.5, font, color: rgb(0.18, 0.2, 0.25) });
          }
        }
        y -= rowsNeeded * 10.5;
      }
      y -= 4;
    } else {
      for (const m of model.metaPairs) {
        for (const ln of wrapText(`${m.label}: ${m.value}`, wrapChars)) {
          ensureSpace(12);
          page.drawText(toWinAnsiSafe(ln), { x: margin, y, size: isReceipt ? 8 : 8.8, font, color: rgb(0.18, 0.2, 0.25) });
          y -= 10.5;
        }
      }
      y -= 4;
    }
  }

  // Narrative Blocks (Letters, Resumes, SOPs, Policies, Certificates, MoM, Proposals)
  for (const blk of model.narrativeBlocks) {
    if (blk.heading) {
      ensureSpace(22);
      page.drawText(toWinAnsiSafe(blk.heading.toUpperCase()), { x: margin, y, size: 10, font: bold, color: accentColor });
      y -= 14;
    }
    if (blk.body) {
      for (const ln of wrapText(blk.body, wrapChars)) {
        ensureSpace(14);
        page.drawText(toWinAnsiSafe(ln), { x: margin, y, size: 9.8, font, color: rgb(0.14, 0.16, 0.22) });
        y -= 13.5;
      }
      y -= 4;
    }
    for (const para of blk.paragraphs || []) {
      for (const ln of wrapText(para, wrapChars)) {
        ensureSpace(14);
        page.drawText(toWinAnsiSafe(ln), { x: margin, y, size: 10, font, color: rgb(0.14, 0.16, 0.22) });
        y -= 14;
      }
      y -= 6;
    }
    for (const item of blk.items || []) {
      for (const ln of wrapText(`* ${item}`, wrapChars)) {
        ensureSpace(14);
        page.drawText(toWinAnsiSafe(ln), { x: margin + 6, y, size: 9.5, font, color: rgb(0.16, 0.18, 0.24) });
        y -= 13.5;
      }
    }
    if (blk.heading || blk.items?.length) y -= 6;
  }

  // Itemized / Salary Table helper
  const drawTable = (headers, rows, titleLabel = '') => {
    if (!rows.length || !headers.length) return;
    y -= 6;
    if (titleLabel) {
      ensureSpace(24);
      page.drawText(toWinAnsiSafe(titleLabel.toUpperCase()), { x: margin, y, size: 9, font: bold, color: accentColor });
      y -= 13;
    }
    if (isReceipt) {
      for (const row of rows) {
        const line = row.filter(Boolean).join(' | ');
        for (const ln of wrapText(line, wrapChars)) {
          ensureSpace(13);
          page.drawText(toWinAnsiSafe(ln), { x: margin, y, size: 8, font, color: rgb(0.14, 0.16, 0.22) });
          y -= 11;
        }
      }
      return;
    }

    const colWidths = estimateColumnWidths(headers, rows, contentWidth);
    const drawHeaderRow = () => {
      ensureSpace(20);
      page.drawRectangle({ x: margin, y: y - 3.5, width: contentWidth, height: 15, color: rgb(0.95, 0.96, 0.98) });
      let cx = margin + 4;
      for (let i = 0; i < headers.length; i++) {
        const txt = toWinAnsiSafe(headers[i]).slice(0, Math.max(4, Math.floor(colWidths[i] / 4.8)));
        page.drawText(txt, { x: cx, y, size: 8, font: bold, color: rgb(0.08, 0.1, 0.14) });
        cx += colWidths[i];
      }
      y -= 14;
    };

    drawHeaderRow();

    for (const row of rows) {
      const wrappedCols = row.map((cell, i) => {
        const maxCh = Math.max(6, Math.floor((colWidths[i] - 5) / 4.7));
        return wrapText(cell ?? '', maxCh);
      });
      const maxLines = Math.max(...wrappedCols.map((c) => c.length));
      const rowHeight = maxLines * 10 + 4;
      if (y - rowHeight < bottomLimit) {
        page = fullPdf.addPage([W, H]);
        drawWatermarkIfNeeded(page);
        y = H - margin;
        drawHeaderRow();
      }
      let cx = margin + 4;
      for (let i = 0; i < wrappedCols.length; i++) {
        let cy = y;
        for (const ln of wrappedCols[i]) {
          page.drawText(toWinAnsiSafe(ln), { x: cx, y: cy, size: 8, font, color: rgb(0.16, 0.18, 0.24) });
          cy -= 10;
        }
        cx += colWidths[i];
      }
      y -= rowHeight;
      page.drawLine({ start: { x: margin, y: y + 3 }, end: { x: W - margin, y: y + 3 }, thickness: 0.35, color: rgb(0.88, 0.9, 0.93) });
    }
  };

  drawTable(model.tableHeaders, model.tableRows);
  drawTable(model.hsnSummaryHeaders, model.hsnSummaryRows, 'HSN / SAC Tax Summary');

  // Summary Totals + Notes/Terms Row (Side-by-side on A4, stacked on Receipt)
  if (!isReceipt && (model.summaryRows.length > 0 || model.notes || model.terms)) {
    const leftW = contentWidth * 0.49;
    const rightX = margin + contentWidth * 0.53;
    const rightW = contentWidth * 0.47;
    const leftWrap = Math.max(28, Math.floor(leftW / 4.7));
    const rightWrap = Math.max(26, Math.floor(rightW / 5));

    const leftOps = [];
    if (model.notes) {
      leftOps.push({ text: 'NOTES', isHead: true });
      for (const ln of wrapText(model.notes, leftWrap)) leftOps.push({ text: ln, isHead: false });
    }
    if (model.terms) {
      if (leftOps.length) leftOps.push({ text: '', isSpacer: true });
      leftOps.push({ text: 'TERMS & CONDITIONS', isHead: true });
      for (const ln of wrapText(model.terms, leftWrap)) leftOps.push({ text: ln, isHead: false });
    }

    const rightOps = [];
    for (const [k, v] of model.summaryRows) {
      const isGrand = /total|net payable/i.test(k);
      for (const ln of wrapText(`${k}: ${v}`, rightWrap)) {
        rightOps.push({ text: ln, isGrand, isBold: isGrand || k.includes('GST') || k.includes('Subtotal') });
      }
    }

    const blockHeight = Math.max(leftOps.length * 11, rightOps.length * 13 + 8);
    y -= 8;
    ensureSpace(blockHeight + 8);
    const topY = y;

    if (rightOps.length > 0) {
      page.drawLine({ start: { x: rightX, y: topY + 2 }, end: { x: W - margin, y: topY + 2 }, thickness: 0.9, color: accentColor });
    }

    let ly = topY - 8;
    for (const op of leftOps) {
      if (op.isSpacer) { ly -= 4; continue; }
      page.drawText(toWinAnsiSafe(op.text), {
        x: margin,
        y: ly,
        size: op.isHead ? 8 : 8.4,
        font: op.isHead ? bold : font,
        color: op.isHead ? accentColor : rgb(0.28, 0.31, 0.38)
      });
      ly -= 11;
    }

    let ry = topY - 10;
    for (const op of rightOps) {
      page.drawText(toWinAnsiSafe(op.text), {
        x: rightX,
        y: ry,
        size: op.isGrand ? 10.5 : 9,
        font: op.isBold ? bold : font,
        color: op.isGrand ? accentColor : rgb(0.12, 0.14, 0.19)
      });
      ry -= op.isGrand ? 14 : 12;
    }

    y = Math.min(ly, ry) - 4;
  } else {
    if (model.summaryRows.length > 0) {
      y -= 8;
      ensureSpace(20);
      page.drawLine({ start: { x: margin, y }, end: { x: W - margin, y }, thickness: 1, color: accentColor });
      y -= 13;
      for (const [k, v] of model.summaryRows) {
        const isGrand = /total|net payable/i.test(k);
        for (const ln of wrapText(`${k}: ${v}`, wrapChars)) {
          ensureSpace(14);
          page.drawText(toWinAnsiSafe(ln), {
            x: margin,
            y,
            size: isGrand ? 9.5 : 8.2,
            font: isGrand || k.includes('GST') || k.includes('Subtotal') ? bold : font,
            color: isGrand ? accentColor : rgb(0.12, 0.14, 0.19)
          });
          y -= isGrand ? 14 : 11.5;
        }
      }
    }
    if (model.notes) {
      y -= 6;
      ensureSpace(18);
      page.drawText('NOTES', { x: margin, y, size: 8, font: bold, color: accentColor });
      y -= 10.5;
      for (const ln of wrapText(model.notes, wrapChars)) {
        ensureSpace(12);
        page.drawText(toWinAnsiSafe(ln), { x: margin, y, size: 8, font, color: rgb(0.28, 0.31, 0.38) });
        y -= 10.5;
      }
    }
    if (model.terms) {
      y -= 5;
      ensureSpace(18);
      page.drawText('TERMS & CONDITIONS', { x: margin, y, size: 8, font: bold, color: accentColor });
      y -= 10.5;
      for (const ln of wrapText(model.terms, wrapChars)) {
        ensureSpace(12);
        page.drawText(toWinAnsiSafe(ln), { x: margin, y, size: 8, font, color: rgb(0.28, 0.31, 0.38) });
        y -= 10.5;
      }
    }
  }

  if (stampMeta && isReceipt) {
    const [sr, sg, sb] = stampMeta.pdfRgb;
    ensureSpace(20);
    const badgeW = Math.min(100, bold.widthOfTextAtSize(stampMeta.label, 8) + 12);
    page.drawRectangle({ x: margin, y: y - 4, width: badgeW, height: 15, borderWidth: 1, borderColor: rgb(sr, sg, sb) });
    page.drawText(stampMeta.label, { x: margin + 6, y, size: 8, font: bold, color: rgb(sr, sg, sb) });
    y -= 18;
  }

  if (embeddedQr || embeddedSignature || model.signatoryName) {
    const blockNeed = Math.max(embeddedQr ? 64 : 0, (embeddedSignature ? 36 : 0) + (model.signatoryName ? 20 : 0), 36);
    ensureSpace(blockNeed + 10);
    const blockTop = y - 4;
    if (embeddedQr) {
      const qrDims = embeddedQr.scaleToFit(50, 50);
      page.drawImage(embeddedQr, { x: margin, y: blockTop - qrDims.height, width: qrDims.width, height: qrDims.height });
      if (model.qrCaption) {
        page.drawText(toWinAnsiSafe(model.qrCaption.slice(0, 42)), {
          x: margin,
          y: blockTop - qrDims.height - 9,
          size: 7.2,
          font,
          color: rgb(0.32, 0.36, 0.44)
        });
      }
    }
    if (embeddedSignature || model.signatoryName) {
      const sigX = isReceipt ? (embeddedQr ? margin + 64 : margin) : Math.max(margin, W - margin - 168);
      let sigY = blockTop;
      if (embeddedSignature) {
        const sigDims = embeddedSignature.scaleToFit(116, 32);
        page.drawImage(embeddedSignature, { x: sigX, y: sigY - sigDims.height, width: sigDims.width, height: sigDims.height });
        sigY -= sigDims.height + 5;
      } else {
        sigY -= 14;
      }
      page.drawLine({ start: { x: sigX, y: sigY }, end: { x: Math.min(W - margin, sigX + 162), y: sigY }, thickness: 0.8, color: rgb(0.3, 0.34, 0.42) });
      sigY -= 11;
      if (model.signatoryName) {
        page.drawText(toWinAnsiSafe(model.signatoryName), { x: sigX, y: sigY, size: 9, font: bold, color: rgb(0.12, 0.14, 0.2) });
      }
    }
    y = blockTop - blockNeed;
  }

  // Clean subtle page numbering only on multi-page exports (no promotional footer)
  const totalPages = fullPdf.getPageCount();
  if (totalPages > 1) {
    for (let i = 0; i < totalPages; i++) {
      const p = fullPdf.getPage(i);
      p.drawText(toWinAnsiSafe(`Page ${i + 1} of ${totalPages}`), {
        x: margin,
        y: 13,
        size: 7.8,
        font,
        color: rgb(0.45, 0.48, 0.55)
      });
    }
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
 * Generates a real OOXML Word (.docx) document archive with tables, parties, narrative & summary via JSZip.
 */
export async function generateDocxBytes({ schema, state, computed, layout = {} }) {
  const model = extractDocumentExportModel({ schema, state, computed, layout });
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

  const p = (txt, bold = false, sizeHalfPts = 22) =>
    `<w:p><w:r><w:rPr>${bold ? '<w:b/>' : ''}<w:sz w:val="${sizeHalfPts}"/></w:rPr><w:t xml:space="preserve">${escXml(txt)}</w:t></w:r></w:p>`;

  const makeTable = (headers, rows) => {
    if (!headers.length || !rows.length) return '';
    const mkRow = (cells, isHead = false) =>
      `<w:tr>${cells.map((c) => `<w:tc><w:p><w:r>${isHead ? '<w:rPr><w:b/></w:rPr>' : ''}<w:t xml:space="preserve">${escXml(c)}</w:t></w:r></w:p></w:tc>`).join('')}</w:tr>`;
    return `<w:tbl><w:tblPr><w:tblBorders>` +
      `<w:top w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>` +
      `<w:bottom w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>` +
      `<w:insideH w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/>` +
      `</w:tblBorders></w:tblPr>${mkRow(headers, true)}${rows.map((r) => mkRow(r, false)).join('')}</w:tbl>`;
  };

  const parts = [p(`${model.title} (#${model.docNo})`, true, 32)];
  if (model.issuer.name) parts.push(p(model.issuer.name, true, 24));
  if (model.issuer.address) parts.push(p(model.issuer.address));
  const issuerContact = [model.issuer.phone, model.issuer.email, model.issuer.gstin ? `GSTIN: ${model.issuer.gstin}` : ''].filter(Boolean).join(' | ');
  if (issuerContact) parts.push(p(issuerContact));

  for (const party of model.parties) {
    parts.push(p(''));
    parts.push(p(party.title, true, 22));
    for (const ln of party.lines) parts.push(p(ln));
  }

  if (model.metaPairs.length) {
    parts.push(p(''));
    for (const m of model.metaPairs) parts.push(p(`${m.label}: ${m.value}`));
  }

  for (const blk of model.narrativeBlocks) {
    parts.push(p(''));
    if (blk.heading) parts.push(p(blk.heading, true, 24));
    if (blk.body) parts.push(p(blk.body));
    for (const para of blk.paragraphs || []) parts.push(p(para));
    for (const item of blk.items || []) parts.push(p(`• ${item}`));
  }

  if (model.tableRows.length) {
    parts.push(p(''));
    parts.push(makeTable(model.tableHeaders, model.tableRows));
  }
  if (model.hsnSummaryRows.length) {
    parts.push(p(''));
    parts.push(p('HSN / SAC Tax Summary', true, 22));
    parts.push(makeTable(model.hsnSummaryHeaders, model.hsnSummaryRows));
  }

  if (model.summaryRows.length) {
    parts.push(p(''));
    for (const [k, v] of model.summaryRows) parts.push(p(`${k}: ${v}`, true, 22));
  }

  if (model.notes) parts.push(p(''), p(`Notes: ${model.notes}`));
  if (model.terms) parts.push(p(`Terms: ${model.terms}`));
  if (model.signatoryName) parts.push(p(''), p(`Authorized Signatory: ${model.signatoryName}`, true));

  zip.file('word/document.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${parts.join('')}</w:body></w:document>`
  );

  return await zip.generateAsync({ type: 'uint8array' });
}

/**
 * Generates a real OOXML Excel (.xlsx) workbook archive via JSZip.
 */
export async function generateXlsxBytes({ schema, state, computed, layout = {} }) {
  const model = extractDocumentExportModel({ schema, state, computed, layout });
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
    ...(model.issuer.name ? [['Issuer', model.issuer.name]] : []),
    ...(model.issuer.gstin ? [['GSTIN', model.issuer.gstin]] : []),
    ...model.parties.map((party) => [party.title, party.lines.join(' | ')]),
    ...model.metaPairs.map((m) => [m.label, m.value]),
    ...model.narrativeBlocks.flatMap((b) => [
      ...(b.heading ? [[b.heading, b.body || '']] : b.body ? [['Section', b.body]] : []),
      ...(b.paragraphs || []).map((pr, idx) => [`Paragraph ${idx + 1}`, pr]),
      ...(b.items || []).map((it, idx) => [`Item ${idx + 1}`, it])
    ]),
    [],
    ...(model.tableRows.length ? [model.tableHeaders, ...model.tableRows] : []),
    ...(model.hsnSummaryRows.length ? [[], ['HSN / SAC Summary'], model.hsnSummaryHeaders, ...model.hsnSummaryRows] : []),
    [],
    ...model.summaryRows,
    ...(model.notes ? [['Notes', model.notes]] : []),
    ...(model.terms ? [['Terms', model.terms]] : []),
    ...(model.signatoryName ? [['Authorized Signatory', model.signatoryName]] : [])
  ];

  const colLetter = (idx) => {
    let n = idx + 1;
    let out = '';
    while (n > 0) {
      const rem = (n - 1) % 26;
      out = String.fromCharCode(65 + rem) + out;
      n = Math.floor((n - 1) / 26);
    }
    return out;
  };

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
 * Generates a multi-slide OOXML PowerPoint (.pptx) presentation deck via JSZip.
 */
export async function generatePptxBytes({ schema, state, computed, layout = {} }) {
  const model = extractDocumentExportModel({ schema, state, computed, layout });
  const zip = new JSZip();

  const slides = [];
  slides.push({
    heading: `${model.title} (#${model.docNo})`,
    lines: [
      model.issuer.name ? `Issuer: ${model.issuer.name}` : '',
      ...model.parties.map((p) => `${p.title}: ${p.lines.join(', ')}`),
      ...model.metaPairs.map((m) => `${m.label}: ${m.value}`)
    ].filter(Boolean)
  });

  if (model.narrativeBlocks.length > 0) {
    const nLines = [];
    for (const blk of model.narrativeBlocks) {
      if (blk.heading) nLines.push(blk.heading.toUpperCase());
      if (blk.body) nLines.push(blk.body);
      for (const para of blk.paragraphs || []) nLines.push(para);
      for (const it of blk.items || []) nLines.push(`• ${it}`);
    }
    for (let i = 0; i < nLines.length; i += 8) {
      slides.push({ heading: i === 0 ? 'Document Sections' : 'Document Sections (cont.)', lines: nLines.slice(i, i + 8) });
    }
  }

  if (model.tableRows.length > 0) {
    for (let i = 0; i < model.tableRows.length; i += 8) {
      slides.push({
        heading: i === 0 ? `Line Items (${model.tableHeaders.slice(0, 4).join(' / ')})` : 'Line Items (cont.)',
        lines: model.tableRows.slice(i, i + 8).map((r) => r.filter(Boolean).join(' — '))
      });
    }
  }

  const finalLines = [
    ...model.summaryRows.map(([k, v]) => `${k}: ${v}`),
    ...(model.notes ? [`Notes: ${model.notes}`] : []),
    ...(model.terms ? [`Terms: ${model.terms}`] : [])
  ];
  if (finalLines.length > 0 || slides.length < 2) {
    slides.push({ heading: 'Totals & Notes', lines: finalLines.length ? finalLines : ['No additional summary items.'] });
  }

  const slideOverrides = slides.map((_, idx) =>
    `<Override PartName="/ppt/slides/slide${idx + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`
  ).join('');

  zip.file('[Content_Types].xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
    `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
    `<Default Extension="xml" ContentType="application/xml"/>` +
    `<Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>` +
    slideOverrides +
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
    slides.map((_, idx) =>
      `<Relationship Id="rId${idx + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide${idx + 1}.xml"/>`
    ).join('') +
    `</Relationships>`
  );

  zip.file('ppt/presentation.xml',
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<p:presentation xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">` +
    `<p:sldIdLst>${slides.map((_, idx) => `<p:sldId id="${256 + idx}" r:id="rId${idx + 1}"/>`).join('')}</p:sldIdLst>` +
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

  slides.forEach((s, idx) => {
    zip.file(`ppt/slides/slide${idx + 1}.xml`, makeSlide(s.heading, s.lines));
  });

  return await zip.generateAsync({ type: 'uint8array' });
}

/**
 * Generates a UTF-8 CSV file (Excel/Google Sheets friendly) for document items & summary.
 */
export async function generateDocumentCsvBytes({ schema, state, computed, layout = {} }) {
  const model = extractDocumentExportModel({ schema, state, computed, layout });
  const csvCell = (val) => {
    const str = String(val ?? '');
    return /[",\r\n]/.test(str) ? `"${str.replaceAll('"', '""')}"` : str;
  };
  const lines = [
    [model.title, `#${model.docNo}`],
    ...(model.issuer.name ? [['Issuer', model.issuer.name]] : []),
    ...model.parties.map((p) => [p.title, p.lines.join(' | ')]),
    ...model.metaPairs.map((m) => [m.label, m.value]),
    [],
    ...(model.tableRows.length ? [model.tableHeaders, ...model.tableRows] : []),
    ...(model.summaryRows.length ? [[], ...model.summaryRows] : [])
  ].map((row) => row.map(csvCell).join(','));

  const text = `\uFEFF${lines.join('\r\n')}\r\n`;
  return new TextEncoder().encode(text);
}

/**
 * Generates a standalone self-contained printable HTML document.
 */
export async function generateDocumentHtmlBytes({ schema, state, computed, layout = {} }) {
  const model = extractDocumentExportModel({ schema, state, computed, layout });
  const accentHex = getAccentPalette(model.layout.template).hex;
  const fontCss = getFontConfig(model.layout.fontStyle).css;
  const stampMeta = getStampMeta(model.layout.stamp);
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${escHtml(model.title)} #${escHtml(model.docNo)}</title>
  <style>
    body{font-family:${fontCss};background:#f8fafc;color:#0f172a;margin:0;padding:24px}
    .sheet{position:relative;max-width:820px;margin:0 auto;background:#fff;padding:32px;border-radius:10px;box-shadow:0 6px 24px rgba(15,23,42,.08);overflow:hidden}
    .stamp-wm{position:absolute;top:42%;left:50%;transform:translate(-50%,-50%) rotate(-18deg);font-size:64px;font-weight:800;letter-spacing:.12em;color:${stampMeta ? stampMeta.hex : '#64748b'};opacity:.11;pointer-events:none;border:4px solid ${stampMeta ? stampMeta.hex : '#64748b'};padding:8px 24px;border-radius:10px}
    .stamp-badge{display:inline-block;margin-top:6px;padding:3px 10px;border:1.5px solid ${stampMeta ? stampMeta.hex : '#64748b'};color:${stampMeta ? stampMeta.hex : '#64748b'};border-radius:6px;font-size:11px;font-weight:800;letter-spacing:.08em}
    .head{display:flex;justify-content:space-between;gap:16px;border-bottom:3px solid ${accentHex};padding-bottom:14px;margin-bottom:18px}
    h1{margin:0;font-size:22px;color:#0f172a} .badge{color:${accentHex};font-weight:700;font-size:15px;text-align:right}
    .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin-bottom:16px}
    .box{background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:10px 12px;font-size:13px}
    table{width:100%;border-collapse:collapse;margin:14px 0;font-size:13px}
    th,td{padding:8px 10px;border-bottom:1px solid #e2e8f0;text-align:left} th{background:#f1f5f9}
    .tot{margin-top:14px;padding:12px;background:#f8fafc;border-radius:8px;border:1px solid #e2e8f0}
    .tot div{display:flex;justify-content:space-between;padding:3px 0;font-size:13.5px}
    .foot{margin-top:20px;font-size:12.5px;color:#475569;border-top:1px solid #e2e8f0;padding-top:12px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:16px;align-items:flex-end}
    .qr-img{width:84px;height:84px;border:1px solid #cbd5e1;border-radius:6px;display:block}
    .sig-img{max-width:160px;max-height:56px;display:block;margin-bottom:6px;border-bottom:1px solid #475569}
    @media print{body{background:#fff;padding:0}.sheet{box-shadow:none;padding:0}}
  </style>
</head>
<body>
  <article class="sheet">
    ${stampMeta ? `<div class="stamp-wm">${escHtml(stampMeta.label)}</div>` : ''}
    <header class="head">
      <div>
        <h1>${escHtml(model.title)}</h1>
        ${model.issuer.name ? `<strong>${escHtml(model.issuer.name)}</strong><br>` : ''}
        ${model.issuer.address ? `<span>${escHtml(model.issuer.address)}</span><br>` : ''}
        ${model.issuer.gstin ? `<span>GSTIN: ${escHtml(model.issuer.gstin)}</span>` : ''}
      </div>
      <div class="badge">
        <div>#${escHtml(model.docNo)}</div>
        ${stampMeta ? `<span class="stamp-badge">${escHtml(stampMeta.label)}</span>` : ''}
      </div>
    </header>
    <div class="grid">
      ${model.parties.map((p) => `<div class="box"><strong>${escHtml(p.title)}</strong><br>${p.lines.map(escHtml).join('<br>')}</div>`).join('')}
      ${model.metaPairs.length ? `<div class="box">${model.metaPairs.map((m) => `<div><strong>${escHtml(m.label)}:</strong> ${escHtml(m.value)}</div>`).join('')}</div>` : ''}
    </div>
    ${model.narrativeBlocks.map((b) => `<section>${b.heading ? `<h3>${escHtml(b.heading)}</h3>` : ''}${b.body ? `<p>${escHtml(b.body)}</p>` : ''}${(b.paragraphs || []).map((pr) => `<p>${escHtml(pr)}</p>`).join('')}${b.items?.length ? `<ul>${b.items.map((it) => `<li>${escHtml(it)}</li>`).join('')}</ul>` : ''}</section>`).join('')}
    ${model.tableRows.length ? `<table><thead><tr>${model.tableHeaders.map((h) => `<th>${escHtml(h)}</th>`).join('')}</tr></thead><tbody>${model.tableRows.map((r) => `<tr>${r.map((c) => `<td>${escHtml(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>` : ''}
    ${model.summaryRows.length ? `<div class="tot">${model.summaryRows.map(([k, v]) => `<div><span>${escHtml(k)}</span><strong>${escHtml(v)}</strong></div>`).join('')}</div>` : ''}
    <footer class="foot">
      <div>
        ${model.notes ? `<p><strong>Notes:</strong> ${escHtml(model.notes)}</p>` : ''}
        ${model.terms ? `<p><strong>Terms:</strong> ${escHtml(model.terms)}</p>` : ''}
        ${model.qrDataUrl ? `<div><img class="qr-img" src="${escHtml(model.qrDataUrl)}" alt="Document QR">${model.qrCaption ? `<small>${escHtml(model.qrCaption)}</small>` : ''}</div>` : ''}
      </div>
      ${(model.signatureImage || model.signatoryName) ? `<div>${model.signatureImage ? `<img class="sig-img" src="${escHtml(model.signatureImage)}" alt="Signature">` : ''}${model.signatoryName ? `<div><strong>Signatory:</strong> ${escHtml(model.signatoryName)}</div>` : ''}</div>` : ''}
    </footer>
  </article>
</body>
</html>`;
  return new TextEncoder().encode(html);
}

async function loadCanvasImage(dataUrl) {
  if (!dataUrl || typeof Image === 'undefined') return null;
  return new Promise((resolve) => {
    const img = new Image();
    const timer = setTimeout(() => resolve(null), 1500);
    img.onload = () => { clearTimeout(timer); resolve(img); };
    img.onerror = () => { clearTimeout(timer); resolve(null); };
    img.src = dataUrl;
  });
}

/**
 * Generates a full-height high-resolution PNG snapshot via Canvas (zero truncation + toDataURL fallback).
 */
export async function generateDocumentPngBytes({ schema, state, computed, layout = {} }) {
  const model = extractDocumentExportModel({ schema, state, computed, layout });
  const isReceipt = model.layout.pageSize === 'receipt';
  const isLandscape = !isReceipt && model.layout.orientation === 'landscape';
  const width = isReceipt ? 620 : (isLandscape ? 1360 : 1080);
  const pad = isReceipt ? 28 : 52;
  const maxChars = isReceipt ? 48 : (isLandscape ? 118 : 88);
  const accentHex = getAccentPalette(model.layout.template).hex;

  // Pre-build draw queue so canvas height fits 100% of content cleanly
  const ops = [];
  let y = 74;
  ops.push({ type: 'text', text: model.title.toUpperCase(), x: pad, y, size: isReceipt ? 24 : 32, bold: true, color: '#0F172A' });
  ops.push({ type: 'text', text: `#${model.docNo}`, x: pad, y: y + 32, size: 18, bold: true, color: accentHex });
  y += 58;

  if (model.issuer.name) {
    ops.push({ type: 'text', text: model.issuer.name, x: pad, y, size: 20, bold: true, color: '#0F172A' });
    y += 26;
  }
  for (const ln of wrapText([model.issuer.address, [model.issuer.phone, model.issuer.email].filter(Boolean).join(' · '), model.issuer.gstin ? `GSTIN: ${model.issuer.gstin}` : ''].filter(Boolean).join('\n'), maxChars)) {
    ops.push({ type: 'text', text: ln, x: pad, y, size: 16, bold: false, color: '#475569' });
    y += 22;
  }

  y += 8;
  ops.push({ type: 'line', y, color: accentHex });
  y += 24;

  for (const party of model.parties) {
    ops.push({ type: 'text', text: party.title.toUpperCase(), x: pad, y, size: 14, bold: true, color: accentHex });
    y += 20;
    for (const pLine of party.lines) {
      for (const ln of wrapText(pLine, maxChars)) {
        ops.push({ type: 'text', text: ln, x: pad, y, size: 16, bold: false, color: '#1E293B' });
        y += 22;
      }
    }
    y += 8;
  }

  for (const m of model.metaPairs) {
    for (const ln of wrapText(`${m.label}: ${m.value}`, maxChars)) {
      ops.push({ type: 'text', text: ln, x: pad, y, size: 16, bold: false, color: '#334155' });
      y += 22;
    }
  }

  for (const blk of model.narrativeBlocks) {
    y += 8;
    if (blk.heading) {
      ops.push({ type: 'text', text: blk.heading.toUpperCase(), x: pad, y, size: 16, bold: true, color: accentHex });
      y += 24;
    }
    if (blk.body) {
      for (const ln of wrapText(blk.body, maxChars)) {
        ops.push({ type: 'text', text: ln, x: pad, y, size: 16, bold: false, color: '#1E293B' });
        y += 22;
      }
    }
    for (const para of blk.paragraphs || []) {
      for (const ln of wrapText(para, maxChars)) {
        ops.push({ type: 'text', text: ln, x: pad, y, size: 16, bold: false, color: '#1E293B' });
        y += 22;
      }
      y += 6;
    }
    for (const it of blk.items || []) {
      for (const ln of wrapText(`• ${it}`, maxChars)) {
        ops.push({ type: 'text', text: ln, x: pad + 10, y, size: 16, bold: false, color: '#1E293B' });
        y += 22;
      }
    }
  }

  if (model.tableRows.length) {
    y += 14;
    ops.push({ type: 'text', text: model.tableHeaders.join('  |  '), x: pad, y, size: 15, bold: true, color: '#0F172A' });
    y += 26;
    for (const r of model.tableRows) {
      for (const ln of wrapText(r.filter(Boolean).join('  —  '), maxChars)) {
        ops.push({ type: 'text', text: ln, x: pad, y, size: 15, bold: false, color: '#1E293B' });
        y += 22;
      }
    }
  }

  if (model.summaryRows.length) {
    y += 12;
    ops.push({ type: 'line', y, color: accentHex });
    y += 26;
    for (const [k, v] of model.summaryRows) {
      const isGrand = /total|net payable/i.test(k);
      for (const ln of wrapText(`${k}: ${v}`, maxChars)) {
        ops.push({ type: 'text', text: ln, x: pad, y, size: isGrand ? 22 : 17, bold: true, color: isGrand ? accentHex : '#0F172A' });
        y += isGrand ? 30 : 24;
      }
    }
  }

  if (model.notes) {
    y += 10;
    for (const ln of wrapText(`Notes: ${model.notes}`, maxChars)) {
      ops.push({ type: 'text', text: ln, x: pad, y, size: 14, bold: false, color: '#475569' });
      y += 20;
    }
  }
  if (model.terms) {
    for (const ln of wrapText(`Terms: ${model.terms}`, maxChars)) {
      ops.push({ type: 'text', text: ln, x: pad, y, size: 14, bold: false, color: '#475569' });
      y += 20;
    }
  }
  if (model.signatoryName) {
    y += 24;
    ops.push({ type: 'text', text: `Authorized Signatory: ${model.signatoryName}`, x: pad, y, size: 16, bold: true, color: '#0F172A' });
    y += 24;
  }

  const sigImg = await loadCanvasImage(model.signatureImage);
  const qrImg = await loadCanvasImage(model.qrDataUrl);
  const stampMeta = getStampMeta(model.layout.stamp);
  const fontCss = getFontConfig(model.layout.fontStyle).css;

  const extraFooterH = (sigImg ? 78 : 0) + (qrImg ? 116 : 0);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = Math.max(720, y + extraFooterH + 56);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, canvas.width, 14);

  if (stampMeta) {
    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height * 0.45);
    ctx.rotate(-0.3);
    ctx.globalAlpha = 0.14;
    ctx.fillStyle = stampMeta.hex;
    ctx.font = `bold ${isReceipt ? 48 : 88}px ${fontCss}`;
    ctx.textAlign = 'center';
    ctx.fillText(stampMeta.label, 0, 0);
    ctx.restore();
    ctx.textAlign = 'left';
  }

  for (const op of ops) {
    if (op.type === 'line') {
      ctx.fillStyle = op.color;
      ctx.fillRect(pad, op.y, width - pad * 2, 2);
    } else {
      ctx.fillStyle = op.color;
      ctx.font = `${op.bold ? 'bold ' : ''}${op.size}px ${fontCss}`;
      ctx.fillText(op.text, op.x, op.y);
    }
  }

  let footerY = y + 8;
  if (qrImg) {
    ctx.drawImage(qrImg, pad, footerY, 88, 88);
    if (model.qrCaption) {
      ctx.fillStyle = '#475569';
      ctx.font = `12px ${fontCss}`;
      ctx.fillText(model.qrCaption.slice(0, 36), pad, footerY + 104);
    }
  }
  if (sigImg) {
    const sx = isReceipt && qrImg ? pad + 108 : Math.max(pad, width - pad - 180);
    ctx.drawImage(sigImg, sx, footerY, 150, 56);
  }

  const blob = await new Promise((res) => canvas.toBlob(res, 'image/png'));
  if (blob) {
    return new Uint8Array(await blob.arrayBuffer());
  }
  // Fallback via toDataURL if canvas.toBlob returned null
  const dataUrl = canvas.toDataURL('image/png');
  const b64 = dataUrl.split(',')[1] || '';
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

/**
 * Generates an all-in-one ZIP pack containing PDF, DOCX, XLSX, CSV, HTML (and PNG in browser).
 */
export async function generateDocumentBundleZipBytes({ schema, state, computed, layout = {}, pageRange = 'all', baseName = 'document' }) {
  const safeBase = String(baseName || 'document').replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/^-|-$/g, '') || 'document';
  const zip = new JSZip();

  const [pdfBytes, docxBytes, xlsxBytes, csvBytes, htmlBytes] = await Promise.all([
    generateDocumentPdfBytes({ schema, state, computed, layout, pageRange }),
    generateDocxBytes({ schema, state, computed, layout }),
    generateXlsxBytes({ schema, state, computed, layout }),
    generateDocumentCsvBytes({ schema, state, computed, layout }),
    generateDocumentHtmlBytes({ schema, state, computed, layout })
  ]);

  zip.file(`${safeBase}.pdf`, pdfBytes);
  zip.file(`${safeBase}.docx`, docxBytes);
  zip.file(`${safeBase}.xlsx`, xlsxBytes);
  zip.file(`${safeBase}.csv`, csvBytes);
  zip.file(`${safeBase}.html`, htmlBytes);

  if (typeof document !== 'undefined') {
    try {
      const pngBytes = await generateDocumentPngBytes({ schema, state, computed, layout });
      zip.file(`${safeBase}.png`, pngBytes);
    } catch {
      // Optional PNG skipped if canvas unavailable
    }
  }

  zip.file('README.txt',
    `EverydayKit Document Bundle\n` +
    `Document: ${schema.documentTitle || safeBase}\n` +
    `Template: ${layout.template || schema.defaultTemplate || 'modern'}\n` +
    `Font: ${layout.fontStyle || 'sans'}\n` +
    `Stamp: ${layout.stamp || 'none'}\n` +
    `Generated locally in your browser with zero server uploads.\n`
  );

  return await zip.generateAsync({ type: 'uint8array' });
}
