import { mountToolShell, createErrorBanner, setErrorBanner } from '../../js/components/tool-shell.js';
import { safeStorage } from '../../js/storage.js';
import { el, clearEl, showToast } from '../../js/utils/dom.js';
import { icon } from '../../js/utils/icons.js';
import { generateDocumentNumber, incrementDocumentCounter } from './document-number.js';
import { validateDocumentState } from './validation-engine.js';
import { calculateDocumentTotals, calculateSalarySlip, amountToWords } from './calculation-engine.js';
import { DOCUMENT_TEMPLATES, PAGE_SIZES, PAGE_ORIENTATIONS, DOCUMENT_FONTS, DOCUMENT_STAMPS } from './template-engine.js';
import { mountDynamicForm } from './form-engine.js';
import { renderDocumentPreview, formatMoney } from './preview-engine.js';
import { printOrSavePdf, exportDocumentJson, copyDocumentSummary } from './pdf-engine.js';
import QRCode from '../../assets/vendor/qrcode.esm.js';
import {
  generateDocumentPdfBytes,
  generateDocxBytes,
  generateXlsxBytes,
  generatePptxBytes,
  generateDocumentPngBytes,
  generateDocumentCsvBytes,
  generateDocumentHtmlBytes,
  generateDocumentBundleZipBytes,
  extractDocumentExportModel
} from './office-export.js';
import { verifyGeneratedDocument, parsePageRange } from './export-verifier.js';
import { ObjectUrlRegistry, triggerBlobDownload, formatFileSize } from '../file-engine/file-engine.js';

function safeExportBasename(title, docNo, fallbackId) {
  const raw = `${title || fallbackId || 'document'}-${docNo || 'doc'}`.trim();
  const cleaned = raw
    .replace(/[\\/:*?"<>|#%]+/g, '-')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 72);
  return cleaned || `${fallbackId || 'everydaykit'}-document`;
}

function bumpDocNumberValue(currentVal, prefix) {
  const s = String(currentVal || '').trim();
  const m = s.match(/^(.*?)(\d+)$/);
  if (m) {
    const nextNum = String(Number(m[2]) + 1).padStart(m[2].length, '0');
    return `${m[1]}${nextNum}`;
  }
  return prefix ? incrementDocumentCounter(prefix) : `${s || 'DOC'}-2`;
}

function cloneDefaults(schema) {
  const base = JSON.parse(JSON.stringify(schema.defaults || {}));
  if (schema.numberPrefix && !base.documentNumber) {
    base.documentNumber = generateDocumentNumber(schema.numberPrefix);
  }
  const today = new Date().toISOString().slice(0, 10);
  for (const key of ['invoiceDate', 'issueDate', 'quotationDate', 'estimateDate', 'poDate', 'receiptDate', 'challanDate', 'voucherDate', 'proposalDate']) {
    if (key in base && !base[key]) base[key] = today;
  }
  return base;
}

export function mountDocumentGenerator(toolId, schema) {
  const tool = mountToolShell(toolId, {
    exampleText: schema.exampleText || '',
    steps: schema.steps || [
      'Fill in business/issuer, party, and document details on the left panel.',
      'Add, edit, or remove line items — totals, GST split (CGST/SGST vs. IGST), and amount in words update in real time.',
      'Switch templates, paper size (A4 or 80mm Receipt), or orientation, then click Print / Save PDF or Export JSON.'
    ],
    disclaimer: schema.disclaimer || 'Generated documents are formatted from your entered data for convenience; verify statutory tax/legal compliance with your advisor.'
  });

  const root = document.getElementById('tool-workspace');
  if (!root) return;
  clearEl(root);

  const draftKey = `everydaykit_doc_draft_${toolId}`;
  const saved = safeStorage.getJSON(draftKey, null);
  let state = saved && typeof saved === 'object' ? { ...cloneDefaults(schema), ...saved } : cloneDefaults(schema);

  const layout = {
    template: schema.defaultTemplate || 'modern',
    pageSize: schema.defaultPageSize || 'a4',
    orientation: 'portrait',
    fontStyle: 'sans',
    stamp: 'none'
  };

  const errorBanner = createErrorBanner();
  const formHost = el('div', { class: 'doc-form-panel' });
  const previewHost = el('div', { class: 'doc-preview-canvas' });
  const workspaceGrid = el('div', { class: 'doc-two-panel' });

  // Mobile Edit / Preview Tabs
  let mobileTab = 'edit';
  const tabEditBtn = el('button', { type: 'button', class: 'btn btn-primary btn-sm', textContent: 'Edit Form' });
  const tabPrevBtn = el('button', { type: 'button', class: 'btn btn-secondary btn-sm', textContent: 'Live Preview' });

  function syncMobileTab() {
    tabEditBtn.className = mobileTab === 'edit' ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm';
    tabPrevBtn.className = mobileTab === 'preview' ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm';
    workspaceGrid.dataset.mobileTab = mobileTab;
  }

  tabEditBtn.addEventListener('click', () => { mobileTab = 'edit'; syncMobileTab(); });
  tabPrevBtn.addEventListener('click', () => { mobileTab = 'preview'; syncMobileTab(); });

  const mobileTabsBar = el('div', { class: 'doc-mobile-tabs' }, [tabEditBtn, tabPrevBtn]);

  // Template / Size / Orientation Controls
  const tplSel = el('select', { class: 'select', 'aria-label': 'Document template' },
    DOCUMENT_TEMPLATES.map((t) => el('option', { value: t.id, selected: t.id === layout.template, textContent: t.name }))
  );
  const sizeSel = el('select', { class: 'select', 'aria-label': 'Page size' },
    PAGE_SIZES.map((s) => el('option', { value: s.id, selected: s.id === layout.pageSize, textContent: s.name }))
  );
  const orientSel = el('select', { class: 'select', 'aria-label': 'Orientation' },
    PAGE_ORIENTATIONS.map((o) => el('option', { value: o.id, selected: o.id === layout.orientation, textContent: o.name }))
  );
  const fontSel = el('select', { class: 'select', 'aria-label': 'Typography font' },
    DOCUMENT_FONTS.map((f) => el('option', { value: f.id, selected: f.id === layout.fontStyle, textContent: f.name }))
  );
  const stampSel = el('select', { class: 'select', 'aria-label': 'Status stamp' },
    DOCUMENT_STAMPS.map((st) => el('option', { value: st.id, selected: st.id === layout.stamp, textContent: st.name }))
  );

  function computeCurrent() {
    if (schema.kind === 'salary-slip') {
      return calculateSalarySlip({
        earnings: state.earnings,
        deductions: state.deductions,
        currency: state.currency || 'INR'
      });
    }
    if (schema.kind === 'receipt-simple') {
      return {
        finalTotal: Number(state.amountReceived || 0),
        amountInWords: amountToWords(Number(state.amountReceived || 0), state.currency || 'INR')
      };
    }
    if (schema.kind === 'letter' || schema.kind === 'structured-doc') {
      return {};
    }
    return calculateDocumentTotals({
      items: state.items,
      overallDiscountType: state.overallDiscountType || 'percent',
      overallDiscountValue: state.overallDiscountValue || 0,
      additionalCharges: state.additionalCharges || 0,
      enableRoundOff: state.enableRoundOff !== false,
      businessState: state.businessState || '',
      placeOfSupply: state.placeOfSupply || state.customerState || '',
      businessGstin: state.businessGstin || '',
      customerGstin: state.customerGstin || '',
      currency: state.currency || 'INR',
      taxMode: state.taxMode || 'exclusive'
    });
  }

  function saveDraftSafe() {
    const toStore = { ...state };
    // Avoid exceeding localStorage quota with large uploaded image data URLs
    if (typeof toStore.businessLogo === 'string' && toStore.businessLogo.length > 120000) {
      delete toStore.businessLogo;
    }
    if (typeof toStore.signatureImage === 'string' && toStore.signatureImage.length > 120000) {
      delete toStore.signatureImage;
    }
    safeStorage.setJSON(draftKey, toStore);
  }

  function updatePreview() {
    const validation = validateDocumentState(schema, state);
    if (!validation.valid) {
      setErrorBanner(errorBanner, validation.errors[0].message);
    } else {
      setErrorBanner(errorBanner, '');
    }
    const computed = computeCurrent();
    renderDocumentPreview(previewHost, { schema, state, computed, layout });
    const sizeLabel = layout.pageSize === 'receipt' ? '80mm Receipt' : String(layout.pageSize || 'a4').toUpperCase();
    const orientLabel = layout.orientation === 'landscape' ? 'Landscape' : 'Portrait';
    const exportModel = extractDocumentExportModel({ schema, state, computed, layout });
    const approxRows = exportModel.tableRows.length + exportModel.narrativeBlocks.reduce((n, b) => n + (b.items?.length || 0) + (b.paragraphs?.length || 1), 0);
    const estPages = Math.max(1, Math.ceil(approxRows / (layout.pageSize === 'receipt' ? 14 : 18)));
    previewMetaBadge.textContent = `${sizeLabel} · ${orientLabel} · ~${estPages} Page${estPages > 1 ? 's' : ''}`;
    syncZoomClass();
    saveDraftSafe();
    return { validation, computed };
  }

  tplSel.addEventListener('change', () => { layout.template = tplSel.value; updatePreview(); });
  sizeSel.addEventListener('change', () => { layout.pageSize = sizeSel.value; updatePreview(); });
  orientSel.addEventListener('change', () => { layout.orientation = orientSel.value; updatePreview(); });
  fontSel.addEventListener('change', () => { layout.fontStyle = fontSel.value; updatePreview(); });
  stampSel.addEventListener('change', () => { layout.stamp = stampSel.value; updatePreview(); });

  const printBtn = el('button', {
    type: 'button',
    class: 'btn btn-primary btn-sm',
    onClick: () => {
      const { validation } = updatePreview();
      if (!validation.valid) {
        showToast('Fix highlighted required fields before printing');
        return;
      }
      if (schema.numberPrefix) incrementDocumentCounter(schema.numberPrefix);
      if (tool) {
        window.dispatchEvent(new CustomEvent('everydaykit:analytics-event', {
          detail: { name: 'tool_completed', props: { toolId: tool.id, sectorId: tool.sectorId, subcategoryId: tool.subcategoryId } }
        }));
      }
      printOrSavePdf(`${schema.documentTitle || toolId}-${state.documentNumber || 'doc'}`);
    }
  }, [icon('Download', { size: 15 }), 'Print / Save PDF']);

  const copyBtn = el('button', {
    type: 'button',
    class: 'btn btn-secondary btn-sm',
    onClick: () => {
      const computed = computeCurrent();
      const total = computed && computed.finalTotal !== undefined
        ? formatMoney(computed.finalTotal, state.currency || 'INR')
        : (computed && computed.netPay !== undefined ? formatMoney(computed.netPay, state.currency || 'INR') : '');
      const summary = [
        `${schema.documentTitle || 'Document'} #${state.documentNumber || ''}`,
        `Issuer: ${state.businessName || state.employerName || ''}`,
        total ? `Total: ${total}` : ''
      ].filter(Boolean).join(' | ');
      copyDocumentSummary(summary);
    }
  }, [icon('Copy', { size: 15 }), 'Copy Summary']);

  const pageRangeIn = el('input', {
    id: `doc-pages-${toolId}`,
    type: 'text',
    class: 'input input-mono',
    value: 'all',
    placeholder: 'all or 1-2',
    'aria-label': 'Selected PDF page range',
    title: 'Selected pages to export for PDF (all or e.g. 1-2)'
  });

  const zoomSel = el('select', {
    class: 'select doc-zoom-select',
    'aria-label': 'Document preview zoom'
  }, [
    el('option', { value: 'fit', selected: true, textContent: 'Fit Width' }),
    el('option', { value: '100', textContent: '100%' }),
    el('option', { value: '85', textContent: '85%' }),
    el('option', { value: '75', textContent: '75%' }),
    el('option', { value: '65', textContent: '65%' })
  ]);

  const previewMetaBadge = el('span', { class: 'badge doc-preview-badge', textContent: 'A4 · Portrait' });

  function syncZoomClass() {
    previewHost.classList.remove('doc-zoom-50', 'doc-zoom-65', 'doc-zoom-75', 'doc-zoom-85', 'doc-zoom-100');
    let cls = 'doc-zoom-100';
    const mode = zoomSel.value;
    if (mode === 'fit') {
      const panelW = previewColumn ? previewColumn.clientWidth - 36 : 794;
      const targetPaperW = layout.pageSize === 'receipt' ? 340 : (layout.orientation === 'landscape' ? 1040 : 794);
      const ratio = panelW > 0 ? panelW / targetPaperW : 1;
      if (ratio < 0.65) cls = 'doc-zoom-50';
      else if (ratio < 0.75) cls = 'doc-zoom-65';
      else if (ratio < 0.85) cls = 'doc-zoom-75';
      else if (ratio < 1.0) cls = 'doc-zoom-85';
      else cls = 'doc-zoom-100';
    } else {
      cls = `doc-zoom-${mode}`;
    }
    previewHost.classList.add(cls);
  }

  const exportUrlRegistry = new ObjectUrlRegistry();
  const lastExportHost = el('div', { id: 'doc-last-export', class: 'doc-export-verified-bar', hidden: true });

  async function runVerifiedExport(fmt, mime, generatorFn, triggerBtn = null) {
    const { validation, computed } = updatePreview();
    if (!validation.valid) {
      showToast('Fix highlighted required fields before exporting');
      return;
    }
    if (triggerBtn) {
      triggerBtn.disabled = true;
      triggerBtn.setAttribute('aria-busy', 'true');
    }
    try {
      const bytes = await generatorFn({
        schema,
        state,
        computed,
        layout,
        pageRange: pageRangeIn.value
      });
      const check = await verifyGeneratedDocument(bytes, fmt);
      if (!check.ok) {
        setErrorBanner(errorBanner, check.error);
        if (tool) {
          window.dispatchEvent(new CustomEvent('everydaykit:analytics-event', {
            detail: { name: 'tool_failed', props: { toolId: tool.id, format: fmt } }
          }));
        }
        return;
      }
      if (schema.numberPrefix) incrementDocumentCounter(schema.numberPrefix);
      const resolvedTitle = typeof schema.resolveTitle === 'function'
        ? schema.resolveTitle(state)
        : (schema.documentTitle || toolId);
      const baseName = safeExportBasename(resolvedTitle, state.documentNumber, toolId);
      const fullFilename = `${baseName}.${fmt}`;

      exportUrlRegistry.revokeAll();
      const blob = new Blob([bytes], { type: mime });
      const blobUrl = triggerBlobDownload(blob, fullFilename, exportUrlRegistry);

      // Update verified export banner with manual fallback download anchor
      clearEl(lastExportHost);
      lastExportHost.hidden = false;
      const metaDetail = check.pageCount
        ? `${check.pageCount} page${check.pageCount > 1 ? 's' : ''}`
        : formatFileSize(check.sizeBytes || bytes.length);

      lastExportHost.append(
        el('div', { class: 'doc-export-verified-info' }, [
          icon('CheckCircle2', { size: 15 }),
          el('span', { textContent: `Ready: ${fullFilename} (${metaDetail} verified)` })
        ]),
        el('a', {
          href: blobUrl,
          download: fullFilename,
          rel: 'noopener',
          class: 'btn btn-secondary btn-sm',
          textContent: `Save ${fmt.toUpperCase()}`
        })
      );

      if (tool) {
        window.dispatchEvent(new CustomEvent('everydaykit:analytics-event', {
          detail: { name: 'tool_completed', props: { toolId: tool.id, sectorId: tool.sectorId, format: fmt } }
        }));
      }
      showToast(`Exported ${fullFilename} (${metaDetail})`);
    } catch (err) {
      setErrorBanner(errorBanner, `Export failed: ${err.message || 'Unknown error'}`);
      if (tool) {
        window.dispatchEvent(new CustomEvent('everydaykit:analytics-event', {
          detail: { name: 'tool_failed', props: { toolId: tool.id, format: fmt } }
        }));
      }
    } finally {
      if (triggerBtn) {
        triggerBtn.disabled = false;
        triggerBtn.removeAttribute('aria-busy');
      }
    }
  }

  const verifiedPdfBtn = el('button', {
    type: 'button',
    class: 'btn btn-secondary btn-sm',
    onClick: (e) => runVerifiedExport('pdf', 'application/pdf', generateDocumentPdfBytes, e.currentTarget)
  }, [icon('FileText', { size: 15 }), 'Export PDF']);

  const docxBtn = el('button', {
    type: 'button',
    class: 'btn btn-secondary btn-sm',
    onClick: (e) => runVerifiedExport('docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', generateDocxBytes, e.currentTarget)
  }, [icon('FileText', { size: 15 }), 'DOCX']);

  const xlsxBtn = el('button', {
    type: 'button',
    class: 'btn btn-secondary btn-sm',
    onClick: (e) => runVerifiedExport('xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', generateXlsxBytes, e.currentTarget)
  }, [icon('FileSpreadsheet', { size: 15 }), 'XLSX']);

  const pptxBtn = el('button', {
    type: 'button',
    class: 'btn btn-secondary btn-sm',
    onClick: (e) => runVerifiedExport('pptx', 'application/vnd.openxmlformats-officedocument.presentationml.presentation', generatePptxBytes, e.currentTarget)
  }, [icon('Layers', { size: 15 }), 'PPTX']);

  const pngBtn = el('button', {
    type: 'button',
    class: 'btn btn-secondary btn-sm',
    onClick: (e) => runVerifiedExport('png', 'image/png', generateDocumentPngBytes, e.currentTarget)
  }, [icon('Image', { size: 15 }), 'PNG']);

  const csvBtn = el('button', {
    type: 'button',
    class: 'btn btn-secondary btn-sm',
    onClick: (e) => runVerifiedExport('csv', 'text/csv;charset=utf-8', generateDocumentCsvBytes, e.currentTarget)
  }, [icon('Table', { size: 15 }), 'CSV']);

  const htmlBtn = el('button', {
    type: 'button',
    class: 'btn btn-secondary btn-sm',
    onClick: (e) => runVerifiedExport('html', 'text/html;charset=utf-8', generateDocumentHtmlBytes, e.currentTarget)
  }, [icon('Code2', { size: 15 }), 'HTML']);

  const bundleBtn = el('button', {
    type: 'button',
    class: 'btn btn-secondary btn-sm',
    title: 'Download all formats (PDF, DOCX, XLSX, CSV, HTML, PNG) in one ZIP pack',
    onClick: (e) => runVerifiedExport('zip', 'application/zip', (args) => {
      const resolvedTitle = typeof schema.resolveTitle === 'function'
        ? schema.resolveTitle(state)
        : (schema.documentTitle || toolId);
      const baseName = safeExportBasename(resolvedTitle, state.documentNumber, toolId);
      return generateDocumentBundleZipBytes({ ...args, baseName });
    }, e.currentTarget)
  }, [icon('Archive', { size: 15 }), 'Bundle ZIP']);

  const jsonBtn = el('button', {
    type: 'button',
    class: 'btn btn-secondary btn-sm',
    onClick: () => {
      const computed = computeCurrent();
      const baseName = safeExportBasename(schema.documentTitle || toolId, state.documentNumber, toolId);
      exportDocumentJson(`${baseName}.json`, state, computed);
    }
  }, [icon('FileCode', { size: 15 }), 'JSON']);

  const importJsonInput = el('input', {
    type: 'file',
    accept: '.json,application/json',
    class: 'sr-only',
    'aria-label': 'Import saved document JSON'
  });
  importJsonInput.addEventListener('change', async () => {
    const file = importJsonInput.files && importJsonInput.files[0];
    importJsonInput.value = '';
    if (!file) return;
    try {
      const raw = await file.text();
      const parsed = JSON.parse(raw);
      const loadedFields = parsed && typeof parsed === 'object' && parsed.fields && typeof parsed.fields === 'object'
        ? parsed.fields
        : parsed;
      if (!loadedFields || typeof loadedFields !== 'object') {
        throw new Error('Invalid JSON structure.');
      }
      state = { ...cloneDefaults(schema), ...loadedFields };
      mountForm();
      updatePreview();
      showToast(`Imported ${file.name}`);
    } catch (err) {
      setErrorBanner(errorBanner, `Could not import JSON: ${err.message || 'Invalid JSON file.'}`);
    }
  });

  const importBtn = el('button', {
    type: 'button',
    class: 'btn btn-secondary btn-sm',
    onClick: () => importJsonInput.click()
  }, [icon('Upload', { size: 15 }), 'Import JSON']);

  const nextNoBtn = el('button', {
    type: 'button',
    class: 'btn btn-secondary btn-sm',
    title: 'Keep details and increment document number for the next issue',
    onClick: () => {
      state.documentNumber = bumpDocNumberValue(state.documentNumber, schema.numberPrefix);
      mountForm();
      updatePreview();
      showToast(`Document # updated to ${state.documentNumber}`);
    }
  }, [icon('Plus', { size: 15 }), 'Next #']);

  const sampleBtn = el('button', {
    type: 'button',
    class: 'btn btn-secondary btn-sm',
    onClick: () => {
      state = cloneDefaults(schema);
      if (schema.sampleOverrides) Object.assign(state, JSON.parse(JSON.stringify(schema.sampleOverrides)));
      mountForm();
      updatePreview();
      showToast('Sample data loaded');
    }
  }, 'Load Sample');

  const resetBtn = el('button', {
    type: 'button',
    class: 'btn btn-ghost btn-sm',
    onClick: () => {
      safeStorage.removeItem(draftKey);
      state = cloneDefaults(schema);
      lastExportHost.hidden = true;
      clearEl(lastExportHost);
      mountForm();
      updatePreview();
      showToast('Form reset');
    }
  }, [icon('RotateCcw', { size: 15 }), 'Reset']);

  const BUSINESS_PROFILE_KEY = 'everydaykit_doc_business_profile';
  const DOC_ARCHIVE_KEY = 'everydaykit_doc_archive';
  const PROFILE_KEYS = [
    'businessName', 'businessAddress', 'businessPhone', 'businessEmail',
    'businessGstin', 'businessState', 'employerName', 'employerAddress',
    'employerGstin', 'senderName', 'senderAddress', 'currency',
    'signatoryName', 'signatureImage', 'businessLogo'
  ];

  const archiveSel = el('select', {
    class: 'select doc-studio-archive-select',
    'aria-label': 'Saved document snapshots'
  });

  function refreshArchiveOptions() {
    clearEl(archiveSel);
    const items = safeStorage.getJSON(DOC_ARCHIVE_KEY, []);
    const list = Array.isArray(items) ? items : [];
    if (!list.length) {
      archiveSel.appendChild(el('option', { value: '', textContent: 'No saved snapshots yet' }));
      return;
    }
    archiveSel.appendChild(el('option', { value: '', textContent: `Saved docs (${list.length})...` }));
    for (const entry of list) {
      archiveSel.appendChild(el('option', {
        value: entry.id,
        textContent: `${entry.title || entry.toolId} #${entry.docNo || ''}`
      }));
    }
  }

  function buildStudioStrip() {
    const saveProfileBtn = el('button', {
      type: 'button',
      class: 'btn btn-secondary btn-sm',
      title: 'Save your issuer details & signature for reuse across all 22 document tools',
      onClick: () => {
        const profile = {};
        for (const k of PROFILE_KEYS) {
          if (state[k]) {
            if (typeof state[k] === 'string' && state[k].length > 100000) continue;
            profile[k] = state[k];
          }
        }
        safeStorage.setJSON(BUSINESS_PROFILE_KEY, profile);
        showToast('Business profile saved across all document tools');
      }
    }, [icon('Save', { size: 15 }), 'Save Profile']);

    const applyProfileBtn = el('button', {
      type: 'button',
      class: 'btn btn-secondary btn-sm',
      onClick: () => {
        const profile = safeStorage.getJSON(BUSINESS_PROFILE_KEY, null);
        if (!profile || typeof profile !== 'object') {
          showToast('No saved business profile found yet');
          return;
        }
        for (const k of PROFILE_KEYS) {
          if (profile[k] && (k === 'signatureImage' || Object.prototype.hasOwnProperty.call(state, k))) {
            state[k] = profile[k];
          }
        }
        mountForm();
        updatePreview();
        showToast('Applied saved business profile');
      }
    }, [icon('Check', { size: 15 }), 'Apply Profile']);

    const saveSnapBtn = el('button', {
      type: 'button',
      class: 'btn btn-secondary btn-sm',
      onClick: () => {
        const existing = safeStorage.getJSON(DOC_ARCHIVE_KEY, []);
        const list = Array.isArray(existing) ? existing : [];
        const resolvedTitle = typeof schema.resolveTitle === 'function'
          ? schema.resolveTitle(state)
          : (schema.documentTitle || toolId);
        const snapState = { ...state };
        if (typeof snapState.businessLogo === 'string' && snapState.businessLogo.length > 80000) delete snapState.businessLogo;
        const entry = {
          id: `${toolId}-${Date.now()}`,
          toolId,
          title: resolvedTitle,
          docNo: state.documentNumber || '',
          savedAt: new Date().toISOString(),
          state: snapState,
          layout: { ...layout }
        };
        const updated = [entry, ...list].slice(0, 10);
        safeStorage.setJSON(DOC_ARCHIVE_KEY, updated);
        refreshArchiveOptions();
        archiveSel.value = entry.id;
        showToast(`Snapshot saved (${resolvedTitle})`);
      }
    }, [icon('BookmarkPlus', { size: 15 }), 'Save Snapshot']);

    const loadSnapBtn = el('button', {
      type: 'button',
      class: 'btn btn-secondary btn-sm',
      onClick: () => {
        const id = archiveSel.value;
        if (!id) {
          showToast('Select a saved snapshot first');
          return;
        }
        const list = safeStorage.getJSON(DOC_ARCHIVE_KEY, []);
        const found = Array.isArray(list) ? list.find((item) => item.id === id) : null;
        if (!found || !found.state) {
          showToast('Saved snapshot could not be loaded');
          return;
        }
        state = { ...cloneDefaults(schema), ...found.state };
        if (found.layout) {
          Object.assign(layout, found.layout);
          tplSel.value = layout.template || 'modern';
          sizeSel.value = layout.pageSize || 'a4';
          orientSel.value = layout.orientation || 'portrait';
          fontSel.value = layout.fontStyle || 'sans';
          stampSel.value = layout.stamp || 'none';
        }
        mountForm();
        updatePreview();
        showToast(`Loaded snapshot ${found.title} #${found.docNo || ''}`);
      }
    }, 'Load');

    refreshArchiveOptions();
    return el('div', { class: 'card doc-studio-strip' }, [
      el('div', { class: 'tool-action-bar' }, [saveProfileBtn, applyProfileBtn, saveSnapBtn]),
      el('div', { class: 'tool-action-bar' }, [archiveSel, loadSnapBtn])
    ]);
  }

  function mountDocumentStudioExtras() {
    const padCanvas = el('canvas', {
      class: 'doc-sig-pad-canvas',
      width: 340,
      height: 104,
      'aria-label': 'Draw e-signature pad'
    });
    const ctx = padCanvas.getContext('2d');
    if (ctx) {
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#0F172A';
      if (state.signatureImage) {
        const img = new Image();
        img.onload = () => ctx.drawImage(img, 0, 0, padCanvas.width, padCanvas.height);
        img.src = state.signatureImage;
      }
    }

    let drawing = false;
    const getPoint = (evt) => {
      const rect = padCanvas.getBoundingClientRect();
      return {
        x: (evt.clientX - rect.left) * (padCanvas.width / Math.max(1, rect.width)),
        y: (evt.clientY - rect.top) * (padCanvas.height / Math.max(1, rect.height))
      };
    };

    padCanvas.addEventListener('pointerdown', (e) => {
      if (!ctx) return;
      drawing = true;
      padCanvas.setPointerCapture(e.pointerId);
      const pt = getPoint(e);
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y);
    });
    padCanvas.addEventListener('pointermove', (e) => {
      if (!drawing || !ctx) return;
      const pt = getPoint(e);
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
    });
    const commitSignature = () => {
      if (!drawing) return;
      drawing = false;
      state.signatureImage = padCanvas.toDataURL('image/png');
      updatePreview();
    };
    padCanvas.addEventListener('pointerup', commitSignature);
    padCanvas.addEventListener('pointercancel', commitSignature);

    const clearSigBtn = el('button', {
      type: 'button',
      class: 'btn btn-ghost btn-sm',
      onClick: () => {
        if (ctx) ctx.clearRect(0, 0, padCanvas.width, padCanvas.height);
        state.signatureImage = '';
        updatePreview();
        showToast('Signature cleared');
      }
    }, 'Clear Signature');

    const qrInput = el('input', {
      type: 'text',
      class: 'input',
      value: state.qrInput || '',
      placeholder: 'UPI ID (e.g. name@upi), invoice link, or verification text',
      'aria-label': 'QR payload or UPI ID'
    });
    qrInput.addEventListener('input', () => { state.qrInput = qrInput.value; });

    const qrCaptionInput = el('input', {
      type: 'text',
      class: 'input',
      value: state.qrCaption || '',
      placeholder: 'QR caption (e.g. Scan to Pay / Verify)',
      'aria-label': 'QR code caption'
    });
    qrCaptionInput.addEventListener('input', () => {
      state.qrCaption = qrCaptionInput.value;
      if (state.qrDataUrl) updatePreview();
    });

    const genQrBtn = el('button', {
      type: 'button',
      class: 'btn btn-secondary btn-sm',
      onClick: async () => {
        const raw = String(qrInput.value || '').trim()
          || `${schema.documentTitle || 'Document'} #${state.documentNumber || '1'}`;
        qrInput.value = raw;
        state.qrInput = raw;
        let payload = raw;
        // Convert bare UPI VPA (user@bank) into standard upi://pay intent with computed total if available
        if (/^[a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+$/.test(raw) && !raw.includes(' ')) {
          const computed = computeCurrent();
          const amount = computed && computed.finalTotal ? Number(computed.finalTotal).toFixed(2) : '';
          const pn = encodeURIComponent(state.businessName || 'Merchant');
          const tn = encodeURIComponent(`${schema.documentTitle || 'Payment'} ${state.documentNumber || ''}`.trim());
          payload = `upi://pay?pa=${encodeURIComponent(raw)}&pn=${pn}&cu=INR&tn=${tn}${amount ? `&am=${amount}` : ''}`;
          if (!state.qrCaption) {
            state.qrCaption = 'Scan with any UPI app to Pay';
            qrCaptionInput.value = state.qrCaption;
          }
        } else if (!state.qrCaption) {
          state.qrCaption = 'Scan to Verify';
          qrCaptionInput.value = state.qrCaption;
        }
        try {
          state.qrDataUrl = await QRCode.toDataURL(payload, { width: 180, margin: 1 });
          updatePreview();
          showToast('QR code added to document');
        } catch (err) {
          setErrorBanner(errorBanner, `QR generation failed: ${err.message || 'Invalid text'}`);
        }
      }
    }, [icon('QrCode', { size: 15 }), 'Attach QR Code']);

    const clearQrBtn = el('button', {
      type: 'button',
      class: 'btn btn-ghost btn-sm',
      onClick: () => {
        state.qrDataUrl = '';
        updatePreview();
        showToast('QR code removed');
      }
    }, 'Remove QR');

    const extrasCard = el('section', { class: 'doc-form-section card' }, [
      el('h3', { class: 'doc-form-section-title', textContent: 'E-Signature & Payment / Verification QR' }),
      el('div', { class: 'field-group' }, [
        el('label', { class: 'field-label', textContent: 'Draw Handwritten E-Signature (Included in PDF, PNG & HTML)' }),
        padCanvas,
        el('div', { class: 'tool-action-bar' }, [clearSigBtn])
      ]),
      el('div', { class: 'doc-form-grid' }, [
        el('div', { class: 'field-group' }, [
          el('label', { class: 'field-label', textContent: 'UPI ID or Verification URL' }),
          qrInput
        ]),
        el('div', { class: 'field-group' }, [
          el('label', { class: 'field-label', textContent: 'QR Label / Caption' }),
          qrCaptionInput
        ])
      ]),
      el('div', { class: 'tool-action-bar' }, [genQrBtn, clearQrBtn])
    ]);

    formHost.appendChild(extrasCard);
  }

  function mountForm() {
    mountDynamicForm(formHost, schema, state, {
      onChange: () => updatePreview(),
      onError: (msg) => setErrorBanner(errorBanner, msg)
    });
    mountDocumentStudioExtras();
  }

  const studioStrip = buildStudioStrip();

  const toolbar = el('div', { class: 'doc-toolbar card' }, [
    el('div', { class: 'doc-toolbar-controls' }, [
      el('div', { class: 'doc-toolbar-select' }, [tplSel]),
      el('div', { class: 'doc-toolbar-select' }, [sizeSel]),
      el('div', { class: 'doc-toolbar-select' }, [orientSel]),
      el('div', { class: 'doc-toolbar-select' }, [fontSel]),
      el('div', { class: 'doc-toolbar-select' }, [stampSel]),
      el('div', { class: 'doc-toolbar-select doc-toolbar-range' }, [
        el('label', { for: `doc-pages-${toolId}`, class: 'doc-toolbar-mini-label', textContent: 'Pages' }),
        pageRangeIn
      ])
    ]),
    el('div', { class: 'tool-action-bar' }, [
      printBtn,
      verifiedPdfBtn,
      docxBtn,
      xlsxBtn,
      pptxBtn,
      pngBtn,
      csvBtn,
      htmlBtn,
      bundleBtn,
      copyBtn,
      jsonBtn,
      importBtn,
      importJsonInput,
      nextNoBtn,
      sampleBtn,
      resetBtn
    ])
  ]);

  const previewColumn = el('div', { class: 'doc-preview-panel' }, [
    el('div', { class: 'doc-preview-bar' }, [
      previewMetaBadge,
      el('div', { class: 'doc-preview-zoom-wrap' }, [
        el('span', { class: 'doc-toolbar-mini-label', textContent: 'Zoom' }),
        zoomSel
      ])
    ]),
    lastExportHost,
    el('div', { class: 'doc-preview-scroll' }, previewHost)
  ]);

  zoomSel.addEventListener('change', syncZoomClass);
  window.addEventListener('resize', syncZoomClass);

  workspaceGrid.append(formHost, previewColumn);
  root.append(toolbar, studioStrip, errorBanner, mobileTabsBar, workspaceGrid);

  mountForm();
  syncMobileTab();
  updatePreview();
}
