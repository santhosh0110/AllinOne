import { encodeUrlSafe, decodeUrlSafe } from '../../logic/developer.js';
import { mountToolShell, createErrorBanner, setErrorBanner } from '../../components/tool-shell.js';
import { copyText } from '../../utils/clipboard.js';
import { el, clearEl } from '../../utils/dom.js';
import { icon } from '../../utils/icons.js';

export function initTool() {
  mountToolShell('url-encoder-decoder', {
    exampleText: '"hello world & more=1" encodes to "hello%20world%20%26%20more%3D1".',
    steps: [
      'Enter raw text or an encoded URL component.',
      'Click Encode Component or Decode Component.',
      'Copy the safe URL string.'
    ]
  });

  const root = document.getElementById('tool-workspace');
  if (!root) return;
  clearEl(root);

  const inputArea = el('textarea', {
    id: 'url-in',
    class: 'textarea textarea-mono',
    placeholder: 'Enter text or percent-encoded URL component...'
  });
  const outputArea = el('textarea', {
    id: 'url-out',
    class: 'textarea textarea-mono',
    readonly: true,
    placeholder: 'Encoded or decoded output...'
  });
  const errorBanner = createErrorBanner();

  function runEncode() {
    setErrorBanner(errorBanner, '');
    outputArea.value = encodeUrlSafe(inputArea.value);
  }

  function runDecode() {
    setErrorBanner(errorBanner, '');
    try {
      outputArea.value = decodeUrlSafe(inputArea.value);
    } catch (err) {
      setErrorBanner(errorBanner, err.message);
      outputArea.value = '';
    }
  }

  root.appendChild(
    el('div', { class: 'tool-panel' }, [
      el('div', { class: 'form-group' }, [
        el('label', { for: 'url-in', class: 'form-label', textContent: 'Input' }),
        inputArea
      ]),
      errorBanner,
      el('div', { class: 'tool-action-bar' }, [
        el('button', { type: 'button', class: 'btn btn-primary', onClick: runEncode }, 'Encode Component'),
        el('button', { type: 'button', class: 'btn btn-secondary', onClick: runDecode }, 'Decode Component'),
        el('button', {
          type: 'button',
          class: 'btn btn-secondary',
          onClick: () => {
            inputArea.value = 'https://everydaykit.example/search?q=loan emi & tax=18%';
            runEncode();
          }
        }, 'Load Sample'),
        el('button', {
          type: 'button',
          class: 'btn btn-secondary',
          onClick: () => copyText(outputArea.value, 'Result copied')
        }, [icon('Copy', { size: 15 }), 'Copy']),
        el('button', {
          type: 'button',
          class: 'btn btn-ghost',
          onClick: () => {
            inputArea.value = '';
            outputArea.value = '';
            setErrorBanner(errorBanner, '');
          }
        }, [icon('RotateCcw', { size: 15 }), 'Clear'])
      ]),
      el('div', { class: 'form-group' }, [
        el('label', { for: 'url-out', class: 'form-label', textContent: 'Output' }),
        outputArea
      ])
    ])
  );
}
