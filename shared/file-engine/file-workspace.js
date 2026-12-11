import { mountToolShell, createErrorBanner, setErrorBanner } from '../../js/components/tool-shell.js';
import { copyText } from '../../js/utils/clipboard.js';
import { resolvePath } from '../../js/router.js';
import { el, clearEl, showToast } from '../../js/utils/dom.js';
import { icon } from '../../js/utils/icons.js';
import {
  validateUploadedFiles,
  mountDropzone,
  triggerBlobDownload,
  ObjectUrlRegistry,
  formatFileSize
} from './file-engine.js';

/**
 * Shared File Conversion & File Management Workspace.
 * Guides user cleanly: 1. Upload/Paste -> 2. Configure -> 3. Process -> 4. Download/Copy -> 5. Reset.
 */
export function mountFileWorkspace(toolId, config) {
  const tool = mountToolShell(toolId, {
    exampleText: config.exampleText || '',
    steps: config.steps || [
      'Upload local file(s) or paste input data directly in the workspace.',
      'Select options and click Process Locally (executed inside your browser / Web Worker).',
      'Preview the output summary and download or copy the converted result.'
    ],
    disclaimer: config.disclaimer || 'All file checks, hashing, and conversions run 100% locally in your browser. Temporary object URLs are revoked automatically on reset.'
  });

  const root = document.getElementById('tool-workspace');
  if (!root) return;
  clearEl(root);

  const urlRegistry = new ObjectUrlRegistry();
  let uploadedItems = [];
  let lastResultBlob = null;
  let lastOutputFilename = '';
  let lastPreviewText = '';

  let handoffText = '';
  try {
    if (typeof sessionStorage !== 'undefined') {
      const raw = sessionStorage.getItem('everydaykit_drop_handoff');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.text === 'string') {
          handoffText = parsed.text;
          sessionStorage.removeItem('everydaykit_drop_handoff');
        }
      }
    }
  } catch {}

  const errorBanner = createErrorBanner();
  const dropHost = el('div');
  const filePreviewHost = el('div', { class: 'tool-preview-strip', hidden: true });
  const controls = {};
  const formGrid = el('div', { class: 'tool-form-grid' });

  for (const field of config.fields || []) {
    const inputId = `file-${toolId}-${field.name}`;
    let ctrl;
    if (field.type === 'select') {
      ctrl = el('select', { id: inputId, class: 'select' },
        (field.options || []).map((o) => {
          const val = typeof o === 'object' ? o.value : o;
          const lbl = typeof o === 'object' ? o.label : o;
          return el('option', { value: String(val), selected: String(val) === String(field.defaultValue), textContent: String(lbl) });
        })
      );
    } else if (field.type === 'textarea') {
      ctrl = el('textarea', { id: inputId, class: 'textarea textarea-mono', placeholder: field.placeholder || '' });
      ctrl.value = handoffText ? handoffText : (field.defaultValue || '');
      if (ctrl.value === handoffText) handoffText = '';
    } else if (field.type === 'checkbox') {
      ctrl = el('input', { id: inputId, type: 'checkbox', checked: Boolean(field.defaultValue) });
    } else {
      ctrl = el('input', {
        id: inputId,
        type: field.type || 'text',
        class: `input${field.mono ? ' input-mono' : ''}`,
        placeholder: field.placeholder || '',
        value: field.defaultValue ?? ''
      });
    }
    controls[field.name] = { def: field, el: ctrl };
    if (field.type === 'checkbox') {
      formGrid.appendChild(
        el('div', { class: 'form-group col-span-full' }, [
          el('label', { class: 'checkbox-row' }, [ctrl, el('span', { textContent: field.label })])
        ])
      );
    } else {
      formGrid.appendChild(
        el('div', { class: `form-group${field.fullWidth ? ' col-span-full' : ''}` }, [
          el('label', { for: inputId, class: 'form-label', textContent: field.label }),
          ctrl
        ])
      );
    }
  }

  function readOptions() {
    const out = {};
    for (const [k, v] of Object.entries(controls)) {
      out[k] = v.def.type === 'checkbox' ? v.el.checked : v.el.value;
    }
    return out;
  }

  const dropzone = config.hideUpload
    ? null
    : mountDropzone(dropHost, {
        multiple: Boolean(config.multiple),
        accept: config.accept || '',
        label: config.uploadLabel || 'Drop file(s) here or click to browse',
        onFiles: async (fileList) => {
          setErrorBanner(errorBanner, '');
          const res = await validateUploadedFiles(fileList, {
            multiple: Boolean(config.multiple),
            maxFiles: config.maxFiles || 20,
            allowedTypes: config.allowedTypes || null
          });
          if (!res.ok) {
            setErrorBanner(errorBanner, res.error);
            return;
          }
          uploadedItems = res.items;
          dropzone.renderSelected(uploadedItems);
          if (typeof config.onFilesSelected === 'function') {
            config.onFilesSelected({ items: uploadedItems, previewHost: filePreviewHost });
          }
          // Populate text textarea automatically if single text file dropped
          if (config.autoFillTextField && uploadedItems.length === 1 && uploadedItems[0].signature.isText) {
            const textCtrl = controls[config.autoFillTextField]?.el;
            if (textCtrl) {
              textCtrl.value = new TextDecoder('utf-8').decode(uploadedItems[0].bytes);
            }
          }
        }
      });

  const statusHost = el('div', { class: 'tool-result-box', 'aria-live': 'polite' }, [
    el('p', { class: 'form-hint', textContent: 'Select input file(s) or enter data and click Process Locally.' })
  ]);

  const downloadBtn = el('button', {
    type: 'button',
    class: 'btn btn-primary btn-sm',
    disabled: true,
    onClick: () => {
      if (!lastResultBlob) return;
      triggerBlobDownload(lastResultBlob, lastOutputFilename || 'output.txt', urlRegistry);
      if (tool) {
        window.dispatchEvent(new CustomEvent('everydaykit:analytics-event', {
          detail: { name: 'download_completed', props: { toolId: tool.id, format: config.outputExt || '' } }
        }));
      }
      showToast('Download started');
    }
  }, [icon('Download', { size: 15 }), 'Download Output']);

  const copyBtn = el('button', {
    type: 'button',
    class: 'btn btn-secondary btn-sm',
    disabled: true,
    onClick: () => {
      if (lastPreviewText) copyText(lastPreviewText);
    }
  }, [icon('Copy', { size: 15 }), 'Copy Output']);

  let workerInstance = null;
  function runWorkerTask(op, payload) {
    return new Promise((resolve, reject) => {
      if (typeof Worker === 'undefined') {
        reject(new Error('Web Worker unavailable in this environment'));
        return;
      }
      if (!workerInstance) {
        workerInstance = new Worker(resolvePath('shared/file-engine/conversion.worker.js'), { type: 'module' });
      }
      const id = Math.random().toString(36).slice(2);
      const onMsg = (e) => {
        if (!e.data || e.data.id !== id) return;
        workerInstance.removeEventListener('message', onMsg);
        if (e.data.ok) resolve(e.data.result);
        else reject(new Error(e.data.error || 'Worker conversion failed'));
      };
      workerInstance.addEventListener('message', onMsg);
      workerInstance.postMessage({ id, op, payload });
    });
  }

  async function process() {
    setErrorBanner(errorBanner, '');
    lastResultBlob = null;
    lastPreviewText = '';
    downloadBtn.disabled = true;
    copyBtn.disabled = true;

    if (config.requireUpload && uploadedItems.length === 0) {
      setErrorBanner(errorBanner, 'Please upload at least one valid file first.');
      return;
    }

    clearEl(statusHost);
    statusHost.appendChild(el('p', { class: 'form-hint', textContent: 'Processing locally...' }));

    try {
      const opts = readOptions();
      const outcome = await config.execute({ items: uploadedItems, options: opts, runWorker: runWorkerTask });

      clearEl(statusHost);
      if (outcome.summaryStats && outcome.summaryStats.length > 0) {
        statusHost.appendChild(
          el('div', { class: 'stat-grid' },
            outcome.summaryStats.map((s) =>
              el('div', { class: 'stat-card' }, [
                el('div', { class: 'stat-label', textContent: s.label }),
                el('div', { class: 'stat-value', textContent: String(s.value) })
              ])
            )
          )
        );
      }

      if (outcome.downloadList && outcome.downloadList.length > 0) {
        const listWrap = el('div', { class: 'item-list' });
        for (const entry of outcome.downloadList) {
          listWrap.appendChild(
            el('div', { class: 'file-chip-row' }, [
              el('span', { class: 'file-chip-name', textContent: `${entry.name} (${formatFileSize(entry.blob.size)})` }),
              el('button', {
                type: 'button',
                class: 'btn btn-secondary btn-sm',
                onClick: () => triggerBlobDownload(entry.blob, entry.name, urlRegistry)
              }, [icon('Download', { size: 14 }), 'Save'])
            ])
          );
        }
        statusHost.appendChild(listWrap);
      }

      if (outcome.previewText) {
        lastPreviewText = outcome.previewText;
        copyBtn.disabled = false;
        statusHost.appendChild(el('pre', { class: 'code-output', textContent: outcome.previewText.slice(0, 12000) }));
      }

      if (outcome.blob) {
        lastResultBlob = outcome.blob;
        lastOutputFilename = outcome.filename || `${toolId}-output`;
        downloadBtn.disabled = false;
      }

      if (tool) {
        window.dispatchEvent(new CustomEvent('everydaykit:analytics-event', {
          detail: { name: 'conversion_completed', props: { toolId: tool.id, operation: config.operationName || toolId } }
        }));
      }
    } catch (err) {
      clearEl(statusHost);
      setErrorBanner(errorBanner, err && err.message ? err.message : 'Unable to process input.');
      if (tool) {
        window.dispatchEvent(new CustomEvent('everydaykit:analytics-event', {
          detail: { name: 'tool_failed', props: { toolId: tool.id, operation: config.operationName || toolId } }
        }));
      }
    }
  }

  const processBtn = el('button', {
    type: 'button',
    class: 'btn btn-primary',
    onClick: process
  }, [icon('Play', { size: 16 }), config.processLabel || 'Process Locally']);

  const resetBtn = el('button', {
    type: 'button',
    class: 'btn btn-ghost',
    onClick: () => {
      urlRegistry.revokeAll();
      uploadedItems = [];
      lastResultBlob = null;
      lastPreviewText = '';
      downloadBtn.disabled = true;
      copyBtn.disabled = true;
      if (dropzone) {
        dropzone.clearInput();
        clearEl(filePreviewHost);
        filePreviewHost.hidden = true;
      }
      for (const entry of Object.values(controls)) {
        if (entry.def.type === 'checkbox') entry.el.checked = Boolean(entry.def.defaultValue);
        else entry.el.value = entry.def.defaultValue ?? '';
      }
      setErrorBanner(errorBanner, '');
      clearEl(statusHost);
      statusHost.appendChild(el('p', { class: 'form-hint', textContent: 'Reset complete. Ready for next file.' }));
    }
  }, [icon('RotateCcw', { size: 15 }), 'Reset']);

  root.appendChild(
    el('div', { class: 'tool-panel' }, [
      dropHost,
      filePreviewHost,
      formGrid.children.length > 0 ? formGrid : null,
      el('div', { class: 'tool-action-bar' }, [processBtn, downloadBtn, copyBtn, resetBtn]),
      errorBanner,
      statusHost
    ])
  );
}
