import { downloadText, copyText } from '../../js/utils/clipboard.js';
import { showToast } from '../../js/utils/dom.js';

/**
 * Triggers clean vector print / Save as PDF via @media print stylesheet.
 */
export function printOrSavePdf(documentTitle = 'EverydayKit-Document') {
  if (typeof window === 'undefined') return false;
  const prevTitle = document.title;
  document.title = documentTitle;
  try {
    window.print();
    return true;
  } catch {
    showToast('Unable to open print dialog in this browser.');
    return false;
  } finally {
    setTimeout(() => {
      document.title = prevTitle;
    }, 500);
  }
}

export function exportDocumentJson(filename, state, computed) {
  const payload = JSON.stringify({ generatedAt: new Date().toISOString(), fields: state, totals: computed }, null, 2);
  downloadText(filename, payload, 'application/json;charset=utf-8');
}

export function copyDocumentSummary(summaryText) {
  return copyText(summaryText, 'Document summary copied');
}
