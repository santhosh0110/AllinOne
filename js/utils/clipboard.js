import { showToast } from './dom.js';

export async function copyText(text, successMessage = 'Copied to clipboard') {
  if (text === undefined || text === null || String(text) === '') {
    showToast('Nothing to copy');
    return false;
  }
  const value = String(text);
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(value);
      showToast(successMessage);
      return true;
    }
  } catch {
    // Fall back to execCommand below
  }
  try {
    const area = document.createElement('textarea');
    area.value = value;
    area.setAttribute('readonly', '');
    area.className = 'sr-only';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    if (ok) {
      showToast(successMessage);
      return true;
    }
  } catch {
    // Ignore
  }
  showToast('Clipboard access blocked by browser');
  return false;
}

export function downloadText(filename, content, mimeType = 'text/plain;charset=utf-8') {
  const blob = new Blob([String(content)], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadDataUrl(filename, dataUrl) {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export async function shareToolUrl({ title, text, url }) {
  const targetUrl = url || window.location.href;
  if (navigator.share && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, text, url: targetUrl });
      return true;
    } catch (err) {
      if (err && err.name === 'AbortError') return false;
    }
  }
  return copyText(targetUrl, 'Tool link copied to clipboard');
}
