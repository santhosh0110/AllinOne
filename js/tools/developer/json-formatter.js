import { processJson, jsonStats } from '../../logic/developer.js';
import { mountToolShell, createErrorBanner, setErrorBanner } from '../../components/tool-shell.js';
import { copyText, downloadText } from '../../utils/clipboard.js';
import { el, clearEl } from '../../utils/dom.js';
import { icon } from '../../utils/icons.js';

export function initTool() {
  mountToolShell('json-formatter', {
    exampleText: '{"name":"EverydayKit","free":true,"tools":34}',
    steps: [
      'Paste JSON text into the input editor.',
      'Click Format (2 spaces), Minify, or Validate.',
      'Inspect syntax errors if invalid, or copy/download the formatted output.'
    ]
  });

  const root = document.getElementById('tool-workspace');
  if (!root) return;
  clearEl(root);

  const inputArea = el('textarea', {
    id: 'json-in',
    class: 'textarea textarea-mono',
    placeholder: '{"hello": "world"}'
  });
  const outputArea = el('textarea', {
    id: 'json-out',
    class: 'textarea textarea-mono',
    readonly: true,
    placeholder: 'Formatted or minified JSON appears here...'
  });
  const errorBanner = createErrorBanner();
  const statusBanner = el('div', { class: 'alert alert-success', hidden: true, 'aria-live': 'polite' });

  function run(mode) {
    setErrorBanner(errorBanner, '');
    statusBanner.hidden = true;
    try {
      const res = processJson(inputArea.value, mode, 2);
      const statsText = (() => {
        try {
          const st = jsonStats(typeof res === 'string' && !res.startsWith('"') ? res : inputArea.value);
          return st ? ` (${st.keys} keys · depth ${st.maxDepth} · ${st.bytes} B)` : '';
        } catch {
          return '';
        }
      })();
      if (mode === 'validate') {
        outputArea.value = res.formatted;
        statusBanner.textContent = `Valid JSON!${statsText}`;
        statusBanner.hidden = false;
      } else {
        outputArea.value = res;
        const labels = {
          minify: 'JSON minified',
          sortKeys: 'JSON keys sorted A–Z',
          escape: 'JSON escaped to string',
          unescape: 'Escaped JSON unescaped',
          format: 'JSON formatted'
        };
        statusBanner.textContent = `${labels[mode] || 'JSON processed'}${statsText}.`;
        statusBanner.hidden = false;
      }
    } catch (err) {
      setErrorBanner(errorBanner, err.message);
      outputArea.value = '';
    }
  }

  root.appendChild(
    el('div', { class: 'tool-panel' }, [
      el('div', { class: 'form-group' }, [
        el('label', { for: 'json-in', class: 'form-label', textContent: 'JSON Input' }),
        inputArea
      ]),
      errorBanner,
      statusBanner,
      el('div', { class: 'tool-action-bar' }, [
        el('button', { type: 'button', class: 'btn btn-primary', onClick: () => run('format') }, 'Format JSON'),
        el('button', { type: 'button', class: 'btn btn-secondary', onClick: () => run('sortKeys') }, 'Sort Keys A–Z'),
        el('button', { type: 'button', class: 'btn btn-secondary', onClick: () => run('minify') }, 'Minify'),
        el('button', { type: 'button', class: 'btn btn-secondary', onClick: () => run('escape') }, 'Escape'),
        el('button', { type: 'button', class: 'btn btn-secondary', onClick: () => run('unescape') }, 'Unescape'),
        el('button', { type: 'button', class: 'btn btn-secondary', onClick: () => run('validate') }, 'Validate'),
        el('button', {
          type: 'button',
          class: 'btn btn-secondary',
          onClick: () => {
            inputArea.value = '{"app":"EverydayKit","privacyFirst":true,"categories":["Calculators","Finance","Developer"]}';
            run('format');
          }
        }, 'Load Sample'),
        el('button', {
          type: 'button',
          class: 'btn btn-secondary',
          onClick: () => copyText(outputArea.value, 'JSON output copied')
        }, [icon('Copy', { size: 15 }), 'Copy']),
        el('button', {
          type: 'button',
          class: 'btn btn-secondary',
          onClick: () => { if (outputArea.value) downloadText('formatted.json', outputArea.value, 'application/json;charset=utf-8'); }
        }, [icon('Download', { size: 15 }), 'Download']),
        el('button', {
          type: 'button',
          class: 'btn btn-ghost',
          onClick: () => {
            inputArea.value = '';
            outputArea.value = '';
            setErrorBanner(errorBanner, '');
            statusBanner.hidden = true;
          }
        }, [icon('RotateCcw', { size: 15 }), 'Clear'])
      ]),
      el('div', { class: 'form-group' }, [
        el('label', { for: 'json-out', class: 'form-label', textContent: 'Output' }),
        outputArea
      ])
    ])
  );
}
