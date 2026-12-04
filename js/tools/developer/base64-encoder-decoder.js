import { encodeBase64Utf8, decodeBase64Utf8 } from '../../logic/developer.js';
import { mountToolShell, createErrorBanner, setErrorBanner } from '../../components/tool-shell.js';
import { copyText } from '../../utils/clipboard.js';
import { el, clearEl } from '../../utils/dom.js';
import { icon } from '../../utils/icons.js';

export function initTool() {
  mountToolShell('base64-encoder-decoder', {
    exampleText: '"Hello EverydayKit! 🚀" encodes to "SGVsbG8gRXZlcnlkYXlLaXQhIPCfmIA=" with full UTF-8 support.',
    steps: [
      'Paste plain text or a Base64 string into the input box.',
      'Click Encode to Base64 or Decode from Base64.',
      'Copy the converted output or clear both fields.'
    ]
  });

  const root = document.getElementById('tool-workspace');
  if (!root) return;
  clearEl(root);

  const inputArea = el('textarea', {
    id: 'b64-in',
    class: 'textarea textarea-mono',
    placeholder: 'Enter plain UTF-8 text or Base64 string...'
  });
  const outputArea = el('textarea', {
    id: 'b64-out',
    class: 'textarea textarea-mono',
    readonly: true,
    placeholder: 'Result appears here...'
  });
  const errorBanner = createErrorBanner();

  function runEncode() {
    setErrorBanner(errorBanner, '');
    try {
      outputArea.value = encodeBase64Utf8(inputArea.value);
    } catch (err) {
      setErrorBanner(errorBanner, err.message);
    }
  }

  function runDecode() {
    setErrorBanner(errorBanner, '');
    try {
      outputArea.value = decodeBase64Utf8(inputArea.value);
    } catch (err) {
      setErrorBanner(errorBanner, err.message);
      outputArea.value = '';
    }
  }

  root.appendChild(
    el('div', { class: 'tool-panel' }, [
      el('div', { class: 'form-group' }, [
        el('label', { for: 'b64-in', class: 'form-label', textContent: 'Input' }),
        inputArea
      ]),
      errorBanner,
      el('div', { class: 'tool-action-bar' }, [
        el('button', { type: 'button', class: 'btn btn-primary', onClick: runEncode }, 'Encode to Base64'),
        el('button', { type: 'button', class: 'btn btn-secondary', onClick: runDecode }, 'Decode Base64'),
        el('button', {
          type: 'button',
          class: 'btn btn-secondary',
          onClick: () => {
            inputArea.value = 'Hello EverydayKit! 🚀';
            runEncode();
          }
        }, 'Load Sample'),
        el('button', {
          type: 'button',
          class: 'btn btn-secondary',
          onClick: () => copyText(outputArea.value, 'Output copied')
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
        el('label', { for: 'b64-out', class: 'form-label', textContent: 'Output' }),
        outputArea
      ])
    ])
  );
}
