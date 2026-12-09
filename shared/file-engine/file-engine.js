/**
 * Reusable Client-Side File Validation, Magic-Byte Signature Detection & Blob Lifecycle Manager.
 */

import { el, clearEl } from '../../js/utils/dom.js';
import { icon } from '../../js/utils/icons.js';

export const DEFAULT_MAX_FILE_BYTES = 25 * 1024 * 1024; // 25 MB browser safety cap

export function formatFileSize(bytes = 0) {
  const b = Number(bytes || 0);
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / (1024 * 1024)).toFixed(2)} MB`;
}

function startsWithBytes(bytes, seq) {
  if (!bytes || bytes.length < seq.length) return false;
  for (let i = 0; i < seq.length; i++) {
    if (bytes[i] !== seq[i]) return false;
  }
  return true;
}

function asciiSlice(bytes, start, len) {
  let out = '';
  const end = Math.min(bytes.length, start + len);
  for (let i = start; i < end; i++) {
    out += String.fromCharCode(bytes[i]);
  }
  return out;
}

/**
 * Inspects leading binary magic bytes / UTF text heuristics rather than trusting file extension alone.
 */
export function inspectMagicBytes(bytesInput, fileName = '') {
  const bytes = bytesInput instanceof Uint8Array ? bytesInput : new Uint8Array(bytesInput || 0);
  const ext = String(fileName.split('.').pop() || '').toLowerCase();

  if (bytes.length === 0) {
    return { detectedType: 'empty', mime: '', isText: false, extension: ext };
  }

  if (startsWithBytes(bytes, [0x25, 0x50, 0x44, 0x46, 0x2d])) {
    return { detectedType: 'pdf', mime: 'application/pdf', isText: false, extension: ext };
  }
  if (startsWithBytes(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return { detectedType: 'png', mime: 'image/png', isText: false, extension: ext };
  }
  if (startsWithBytes(bytes, [0xff, 0xd8, 0xff])) {
    return { detectedType: 'jpg', mime: 'image/jpeg', isText: false, extension: ext };
  }
  if (asciiSlice(bytes, 0, 4) === 'RIFF' && asciiSlice(bytes, 8, 4) === 'WEBP') {
    return { detectedType: 'webp', mime: 'image/webp', isText: false, extension: ext };
  }
  if (asciiSlice(bytes, 0, 4) === 'RIFF' && asciiSlice(bytes, 8, 4) === 'WAVE') {
    return { detectedType: 'wav', mime: 'audio/wav', isText: false, extension: ext };
  }
  if (asciiSlice(bytes, 0, 6) === 'GIF87a' || asciiSlice(bytes, 0, 6) === 'GIF89a') {
    return { detectedType: 'gif', mime: 'image/gif', isText: false, extension: ext };
  }
  if (startsWithBytes(bytes, [0x42, 0x4d])) {
    return { detectedType: 'bmp', mime: 'image/bmp', isText: false, extension: ext };
  }
  if (startsWithBytes(bytes, [0x50, 0x4b, 0x03, 0x04]) || startsWithBytes(bytes, [0x50, 0x4b, 0x05, 0x06])) {
    return { detectedType: 'zip', mime: 'application/zip', isText: false, extension: ext };
  }
  if (startsWithBytes(bytes, [0x49, 0x44, 0x33]) || startsWithBytes(bytes, [0xff, 0xfb]) || startsWithBytes(bytes, [0xff, 0xf3])) {
    return { detectedType: 'mp3', mime: 'audio/mpeg', isText: false, extension: ext };
  }
  if (asciiSlice(bytes, 0, 4) === 'OggS') {
    return { detectedType: 'ogg', mime: 'audio/ogg', isText: false, extension: ext };
  }
  if (asciiSlice(bytes, 4, 4) === 'ftyp') {
    return { detectedType: 'mp4', mime: 'video/mp4', isText: false, extension: ext };
  }
  if (startsWithBytes(bytes, [0x1a, 0x45, 0xdf, 0xa3])) {
    return { detectedType: 'webm', mime: 'video/webm', isText: false, extension: ext };
  }
  if (startsWithBytes(bytes, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])) {
    return { detectedType: 'legacy-office', mime: 'application/x-ole-storage', isText: false, extension: ext };
  }

  // Check if sample contains NUL bytes (binary executable / unknown blob)
  const sampleLen = Math.min(bytes.length, 512);
  let hasNul = false;
  for (let i = 0; i < sampleLen; i++) {
    if (bytes[i] === 0) {
      hasNul = true;
      break;
    }
  }
  if (hasNul) {
    return { detectedType: 'binary', mime: 'application/octet-stream', isText: false, extension: ext };
  }

  const headText = new TextDecoder('utf-8', { fatal: false }).decode(bytes.slice(0, 512)).trimStart();
  if (headText.startsWith('<svg') || (headText.startsWith('<?xml') && headText.includes('<svg'))) {
    return { detectedType: 'svg', mime: 'image/svg+xml', isText: true, extension: ext };
  }
  if (headText.startsWith('<') && !headText.startsWith('<!doctype html') && !headText.startsWith('<html')) {
    return { detectedType: ext === 'html' || ext === 'htm' ? 'html' : 'xml', mime: 'text/xml', isText: true, extension: ext };
  }
  if (headText.toLowerCase().startsWith('<!doctype html') || headText.toLowerCase().startsWith('<html')) {
    return { detectedType: 'html', mime: 'text/html', isText: true, extension: ext };
  }
  if (headText.startsWith('{') || headText.startsWith('[')) {
    return { detectedType: ext === 'jsonl' || ext === 'ndjson' ? 'jsonl' : 'json', mime: 'application/json', isText: true, extension: ext };
  }

  return { detectedType: 'text', mime: 'text/plain', isText: true, extension: ext };
}

/**
 * Validates uploaded files against empty-file guards, max file count, size limits & magic-byte expectations.
 */
export async function validateUploadedFiles(files, {
  maxFiles = 20,
  maxFileSizeBytes = DEFAULT_MAX_FILE_BYTES,
  allowedTypes = null, // null | string[] e.g. ['pdf'] or ['png','jpg','webp'] or ['text']
  allowEmpty = false
} = {}) {
  const list = Array.from(files || []);
  if (list.length === 0) {
    return { ok: false, error: 'Please select at least one file.' };
  }
  if (list.length > maxFiles) {
    return { ok: false, error: `Maximum ${maxFiles} file(s) allowed per batch.` };
  }

  const validated = [];
  for (const file of list) {
    if (!allowEmpty && file.size === 0) {
      return { ok: false, error: `File "${file.name}" is empty (0 bytes).` };
    }
    if (file.size > maxFileSizeBytes) {
      return {
        ok: false,
        error: `File "${file.name}" (${formatFileSize(file.size)}) exceeds the ${formatFileSize(maxFileSizeBytes)} local processing limit.`
      };
    }

    const buf = await file.arrayBuffer();
    const bytes = new Uint8Array(buf);
    const sig = inspectMagicBytes(bytes, file.name);

    if (allowedTypes && Array.isArray(allowedTypes) && allowedTypes.length > 0) {
      const normalized = new Set(allowedTypes.map((t) => String(t).toLowerCase()));
      const textCompatible = normalized.has('text') && sig.isText;
      const zipMatchesOffice = sig.detectedType === 'zip' && normalized.has('zip');
      const allowed = normalized.has('any') || normalized.has(sig.detectedType) || textCompatible || zipMatchesOffice;
      if (!allowed) {
        return {
          ok: false,
          error: `Unsupported or invalid file signature for "${file.name}" (detected: ${sig.detectedType.toUpperCase()}). Expected: ${allowedTypes.join(', ').toUpperCase()}.`
        };
      }
    }

    validated.push({ file, bytes, signature: sig });
  }

  return { ok: true, items: validated };
}

export class ObjectUrlRegistry {
  constructor() {
    this.urls = new Set();
  }
  create(blob) {
    const url = URL.createObjectURL(blob);
    this.urls.add(url);
    return url;
  }
  revokeAll() {
    for (const url of this.urls) {
      try {
        URL.revokeObjectURL(url);
      } catch {
        // ignore
      }
    }
    this.urls.clear();
  }
}

export function triggerBlobDownload(blob, filename, registry = null) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('everydaykit:download-start'));
  }
  const url = registry ? registry.create(blob) : URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = String(filename || 'output');
  a.rel = 'noopener';
  a.className = 'sr-only';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('everydaykit:download-end'));
    }
    if (!registry) {
      try {
        URL.revokeObjectURL(url);
      } catch {
        // ignore
      }
    }
  }, 15000);
  return url;
}

export function mountDropzone(host, {
  multiple = false,
  accept = '',
  label = 'Drop file(s) here or click to browse',
  hint = 'Processed 100% locally in your browser (max 25 MB/file).',
  onFiles
} = {}) {
  clearEl(host);

  const input = el('input', {
    type: 'file',
    class: 'sr-only',
    multiple: multiple ? true : null,
    accept: accept || null,
    'aria-label': label
  });

  const browseBtn = el('button', {
    type: 'button',
    class: 'btn btn-secondary btn-sm',
    onClick: () => input.click()
  }, [icon('Upload', { size: 15 }), 'Choose File' + (multiple ? 's' : '')]);

  const listHost = el('div', { class: 'file-selected-list' });

  const zone = el('div', { class: 'file-dropzone' }, [
    icon('FileUp', { size: 26 }),
    el('div', { class: 'file-dropzone-title', textContent: label }),
    el('p', { class: 'form-hint', textContent: hint }),
    browseBtn,
    input,
    listHost
  ]);

  zone.addEventListener('dragover', (e) => {
    e.preventDefault();
    zone.classList.add('is-dragover');
  });
  zone.addEventListener('dragleave', () => zone.classList.remove('is-dragover'));
  zone.addEventListener('drop', (e) => {
    e.preventDefault();
    zone.classList.remove('is-dragover');
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0 && onFiles) {
      onFiles(e.dataTransfer.files);
    }
  });
  input.addEventListener('change', () => {
    if (input.files && input.files.length > 0 && onFiles) {
      onFiles(input.files);
    }
  });

  host.appendChild(zone);

  return {
    renderSelected(items = []) {
      clearEl(listHost);
      for (const item of items) {
        listHost.appendChild(
          el('div', { class: 'file-chip-row' }, [
            el('span', { class: 'file-chip-name', textContent: item.file.name }),
            el('span', { class: 'badge badge-accent mono-num', textContent: `${item.signature.detectedType.toUpperCase()} · ${formatFileSize(item.file.size)}` })
          ])
        );
      }
    },
    clearInput() {
      input.value = '';
      clearEl(listHost);
    }
  };
}
