import { getToolById } from '../../config/tool-registry.js';
import { inspectMagicBytes, formatFileSize } from '../file-engine/file-engine.js';
import { resolvePath } from '../../js/router.js';
import { recordRecentFile } from '../../js/recent-files.js';
import { el, clearEl, showToast } from '../../js/utils/dom.js';
import { icon } from '../../js/utils/icons.js';

const KIND_TOOL_SUGGESTIONS = Object.freeze({
  pdf: ['merge-pdf', 'compress-pdf', 'split-pdf', 'extract-pdf-text', 'pdf-to-images'],
  image: ['image-resizer', 'image-compressor', 'image-format-converter', 'image-metadata-viewer', 'images-to-pdf'],
  svg: ['svg-sanitizer-previewer', 'favicon-app-icon-generator', 'image-resizer'],
  zip: ['zip-archive-extractor', 'file-hash-checksum-verifier'],
  json: ['json-formatter', 'json-to-csv-converter', 'yaml-to-json-file-converter', 'json-to-xml-converter'],
  csv: ['csv-to-json-converter', 'tsv-csv-converter', 'sql-insert-converter'],
  tsv: ['tsv-csv-converter', 'csv-to-json-converter'],
  yaml: ['yaml-to-json-file-converter', 'json-formatter'],
  xml: ['xml-to-json-converter', 'json-to-xml-converter'],
  markdown: ['markdown-to-html-converter', 'markdown-to-plain-stripper', 'word-counter'],
  html: ['html-to-markdown-converter', 'word-counter'],
  audio: ['audio-trimmer-cutter', 'audio-gain-normalizer', 'audio-waveform-snapshot'],
  video: ['video-frame-grabber', 'video-aspect-bitrate-inspector'],
  office: ['file-signature-mime-inspector', 'file-hash-checksum-verifier'],
  text: ['word-counter', 'text-formatter', 'case-converter', 'json-formatter']
});

export function detectDroppedInput({ fileName = '', mime = '', bytes = null, text = '' } = {}) {
  const lowerName = String(fileName || '').toLowerCase();
  const ext = lowerName.includes('.') ? lowerName.split('.').pop() : '';

  if (bytes && bytes.length > 0) {
    const inspected = inspectMagicBytes(bytes, fileName);
    const kindMap = {
      pdf: 'pdf',
      png: 'image',
      jpg: 'image',
      webp: 'image',
      gif: 'image',
      bmp: 'image',
      svg: 'svg',
      zip: 'zip',
      wav: 'audio',
      mp3: 'audio',
      ogg: 'audio',
      mp4: 'video',
      webm: 'video',
      'office-legacy': 'office'
    };

    if (ext === 'docx' || ext === 'xlsx' || ext === 'pptx' || inspected.detectedType === 'office-legacy') {
      return {
        kind: 'office',
        label: `Proprietary Office (${ext.toUpperCase() || 'DOC/XLS'})`,
        note: 'Proprietary binary Office files (.doc/.docx/.xls/.xlsx/.ppt/.pptx) cannot be losslessly edited without a cloud server. Inspect checksums/signatures or convert exported CSV/Markdown locally.',
        toolIds: KIND_TOOL_SUGGESTIONS.office
      };
    }

    if (kindMap[inspected.detectedType]) {
      const kind = kindMap[inspected.detectedType];
      return {
        kind,
        label: inspected.label || kind.toUpperCase(),
        note: '',
        toolIds: KIND_TOOL_SUGGESTIONS[kind] || KIND_TOOL_SUGGESTIONS.text
      };
    }
  }

  // Extension or text-content classification
  if (ext === 'svg' || (/^\s*<svg[\s>]/i.test(text))) {
    return { kind: 'svg', label: 'SVG Vector', note: '', toolIds: KIND_TOOL_SUGGESTIONS.svg };
  }
  if (ext === 'csv') return { kind: 'csv', label: 'CSV Spreadsheet', note: '', toolIds: KIND_TOOL_SUGGESTIONS.csv };
  if (ext === 'tsv') return { kind: 'tsv', label: 'TSV Tabular', note: '', toolIds: KIND_TOOL_SUGGESTIONS.tsv };
  if (ext === 'yml' || ext === 'yaml') return { kind: 'yaml', label: 'YAML Config', note: '', toolIds: KIND_TOOL_SUGGESTIONS.yaml };
  if (ext === 'xml') return { kind: 'xml', label: 'XML Document', note: '', toolIds: KIND_TOOL_SUGGESTIONS.xml };
  if (ext === 'md' || ext === 'markdown') return { kind: 'markdown', label: 'Markdown', note: '', toolIds: KIND_TOOL_SUGGESTIONS.markdown };
  if (ext === 'html' || ext === 'htm') return { kind: 'html', label: 'HTML Markup', note: '', toolIds: KIND_TOOL_SUGGESTIONS.html };
  if (ext === 'json' || ext === 'jsonl' || ext === 'ndjson') {
    return { kind: 'json', label: ext.toUpperCase(), note: '', toolIds: KIND_TOOL_SUGGESTIONS.json };
  }
  if (['mp3', 'wav', 'ogg', 'm4a', 'flac'].includes(ext) || mime.startsWith('audio/')) {
    return { kind: 'audio', label: 'Audio File', note: '', toolIds: KIND_TOOL_SUGGESTIONS.audio };
  }
  if (['mp4', 'webm', 'mov'].includes(ext) || mime.startsWith('video/')) {
    return { kind: 'video', label: 'Video File', note: '', toolIds: KIND_TOOL_SUGGESTIONS.video };
  }

  const trimmed = String(text || '').trim();
  if (trimmed) {
    if ((trimmed.startsWith('{') || trimmed.startsWith('['))) {
      try {
        JSON.parse(trimmed);
        return { kind: 'json', label: 'JSON Payload', note: '', toolIds: KIND_TOOL_SUGGESTIONS.json };
      } catch {
        // Fall through
      }
    }
    if (trimmed.startsWith('<?xml') || (trimmed.startsWith('<') && trimmed.endsWith('>'))) {
      const kind = /<html|<body|<div/i.test(trimmed) ? 'html' : 'xml';
      return { kind, label: kind.toUpperCase(), note: '', toolIds: KIND_TOOL_SUGGESTIONS[kind] };
    }
    if (trimmed.includes('\n') && trimmed.split('\n')[0].split(',').length >= 2) {
      return { kind: 'csv', label: 'CSV Text', note: '', toolIds: KIND_TOOL_SUGGESTIONS.csv };
    }
    if (/^#\s+.+/m.test(trimmed) || /```/.test(trimmed)) {
      return { kind: 'markdown', label: 'Markdown Text', note: '', toolIds: KIND_TOOL_SUGGESTIONS.markdown };
    }
  }

  return { kind: 'text', label: 'Plain Text', note: '', toolIds: KIND_TOOL_SUGGESTIONS.text };
}

export function mountUniversalDropZone(host, { onDetected = null } = {}) {
  if (!host) return null;
  clearEl(host);

  const formats = ['IMAGE', 'PDF', 'CSV', 'JSON', 'ZIP', 'TEXT', 'AUDIO', 'VIDEO', 'SVG'];
  const fileInput = el('input', {
    type: 'file',
    class: 'sr-only',
    'aria-label': 'Choose any local file to detect matching EverydayKit tools'
  });

  const resultDrawer = el('div', { class: 'universal-drop-result', hidden: true });

  function renderDetected(name, sizeBytes, detected, textSnippet = '') {
    clearEl(resultDrawer);
    const matchedTools = (detected.toolIds || [])
      .map((id) => getToolById(id))
      .filter(Boolean);

    const primary = matchedTools[0];
    recordRecentFile({
      name,
      kind: detected.label,
      sizeBytes,
      toolId: primary ? primary.id : '',
      toolName: primary ? primary.name : '',
      toolPath: primary ? primary.path : ''
    });

    if (textSnippet && textSnippet.length <= 250000 && typeof sessionStorage !== 'undefined') {
      try {
        sessionStorage.setItem('everydaykit_drop_handoff', JSON.stringify({
          name,
          kind: detected.kind,
          text: textSnippet
        }));
      } catch {
        // Ignore storage limits
      }
    }

    resultDrawer.appendChild(
      el('div', { class: 'universal-drop-result-head' }, [
        el('div', {}, [
          el('strong', { textContent: `${detected.label} detected` }),
          el('span', { class: 'ml-2', textContent: sizeBytes ? `· ${name} (${formatFileSize(sizeBytes)})` : `· ${name}` })
        ]),
        el('button', {
          type: 'button',
          class: 'btn btn-ghost btn-sm',
          'aria-label': 'Clear detected item',
          onClick: () => {
            resultDrawer.hidden = true;
            clearEl(resultDrawer);
          }
        }, icon('X', { size: 14 }))
      ])
    );

    if (detected.note) {
      resultDrawer.appendChild(el('p', { class: 'form-hint', textContent: detected.note }));
    }

    resultDrawer.appendChild(
      el('div', { class: 'universal-drop-suggestions' },
        matchedTools.map((tool) =>
          el('a', {
            href: resolvePath(tool.path),
            class: 'universal-drop-tool-btn'
          }, [
            icon(tool.icon, { size: 14 }),
            el('span', { textContent: tool.name })
          ])
        )
      )
    );

    resultDrawer.hidden = false;
    if (typeof onDetected === 'function') onDetected({ name, sizeBytes, detected });
  }

  async function handleFile(file) {
    if (!file) return;
    const slice = file.slice(0, 4096);
    const bytes = new Uint8Array(await slice.arrayBuffer());
    let textPreview = '';
    const isLikelyText = /\.(json|jsonl|csv|tsv|ya?ml|xml|md|txt|html?|svg)$/i.test(file.name) || file.type.startsWith('text/');
    if (isLikelyText && file.size <= 250000) {
      textPreview = await file.text();
    }
    const detected = detectDroppedInput({
      fileName: file.name,
      mime: file.type,
      bytes,
      text: textPreview
    });
    renderDetected(file.name, file.size, detected, textPreview);
    showToast(`Detected ${detected.label} locally`);
  }

  async function handlePasteClick() {
    if (!navigator.clipboard || typeof navigator.clipboard.readText !== 'function') {
      showToast('Press Ctrl+V anywhere on this page to detect pasted text or files.');
      return;
    }
    try {
      const clipText = await navigator.clipboard.readText();
      if (!clipText || !clipText.trim()) {
        showToast('Clipboard has no text — drop a file or copy JSON/CSV/text first.');
        return;
      }
      const detected = detectDroppedInput({ fileName: 'pasted-snippet.txt', text: clipText });
      renderDetected('Clipboard snippet', clipText.length, detected, clipText);
    } catch {
      showToast('Clipboard permission denied — press Ctrl+V directly instead.');
    }
  }

  fileInput.addEventListener('change', () => {
    if (fileInput.files && fileInput.files[0]) {
      handleFile(fileInput.files[0]);
      fileInput.value = '';
    }
  });

  const chooseBtn = el('button', {
    type: 'button',
    class: 'universal-drop-choose',
    onClick: () => fileInput.click()
  }, [
    icon('Upload', { size: 16 }),
    el('span', { textContent: 'Choose file' })
  ]);

  const pasteBtn = el('button', {
    type: 'button',
    class: 'universal-drop-paste',
    onClick: handlePasteClick
  }, [
    icon('Copy', { size: 15 }),
    el('span', { textContent: 'Paste' }),
    el('kbd', { class: 'kbd-hint', textContent: 'Ctrl+V' })
  ]);

  const card = el('div', {
    class: 'universal-drop-card',
    role: 'region',
    'aria-label': 'Universal Drop auto-detector'
  }, [
    fileInput,
    el('div', { class: 'universal-drop-top' }, [
      el('div', { class: 'universal-drop-plus', 'aria-hidden': 'true' }, icon('Plus', { size: 26 })),
      el('span', { class: 'universal-drop-badge', textContent: 'UNIVERSAL DROP' })
    ]),
    el('div', {}, [
      el('h2', { class: 'universal-drop-title', textContent: 'DROP ANYTHING' }),
      el('p', { class: 'universal-drop-sub', textContent: 'We’ll detect the format and open matching browser-local tools.' })
    ]),
    el('div', { class: 'universal-drop-formats' },
      formats.map((f) => el('span', { class: 'universal-drop-fmt', textContent: f }))
    ),
    el('div', { class: 'universal-drop-actions' }, [
      chooseBtn,
      pasteBtn,
      el('span', { class: 'universal-drop-privacy' }, [
        el('span', { class: 'universal-drop-privacy-dot', 'aria-hidden': 'true' }),
        el('span', { textContent: 'NOTHING LEAVES THIS DEVICE' })
      ])
    ]),
    resultDrawer
  ]);

  card.addEventListener('dragover', (e) => {
    e.preventDefault();
    card.classList.add('is-dragover');
  });
  card.addEventListener('dragleave', () => card.classList.remove('is-dragover'));
  card.addEventListener('drop', (e) => {
    e.preventDefault();
    card.classList.remove('is-dragover');
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  });

  // Homepage keyboard shortcuts: Ctrl+O opens file picker; Ctrl+V outside inputs detects clipboard
  const onKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'o') {
      e.preventDefault();
      fileInput.click();
    }
  };
  const onPaste = (e) => {
    const tag = (e.target && e.target.tagName ? e.target.tagName : '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || (e.target && e.target.isContentEditable)) return;
    const files = e.clipboardData && e.clipboardData.files;
    if (files && files[0]) {
      handleFile(files[0]);
      return;
    }
    const text = e.clipboardData && e.clipboardData.getData('text/plain');
    if (text && text.trim()) {
      const detected = detectDroppedInput({ fileName: 'pasted-snippet.txt', text });
      renderDetected('Pasted content', text.length, detected, text);
    }
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('paste', onPaste);
  }

  host.appendChild(card);
  return {
    destroy: () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('paste', onPaste);
      }
    }
  };
}
