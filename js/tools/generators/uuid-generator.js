import { generateUuids } from '../../logic/generators.js';
import { mountToolShell, createErrorBanner, setErrorBanner } from '../../components/tool-shell.js';
import { copyText, downloadText } from '../../utils/clipboard.js';
import { el, clearEl } from '../../utils/dom.js';
import { icon } from '../../utils/icons.js';

export function initTool() {
  mountToolShell('uuid-generator', {
    exampleText: 'Generate 5 lowercase RFC 4122 v4 UUIDs such as 550e8400-e29b-41d4-a716-446655440000.',
    steps: [
      'Choose how many UUID v4 values to generate (1 to 100).',
      'Optionally format in uppercase or wrap with curly braces.',
      'Copy all generated UUIDs or download them as a .txt file.'
    ]
  });

  const root = document.getElementById('tool-workspace');
  if (!root) return;
  clearEl(root);

  const countIn = el('input', { id: 'uuid-count', type: 'number', min: '1', max: '100', value: '5', class: 'input' });
  const formatSel = el('select', { id: 'uuid-format', class: 'select' }, [
    el('option', { value: 'standard', selected: true, textContent: 'Standard (hyphenated)' }),
    el('option', { value: 'compact', textContent: 'Compact (32 hex chars, no dashes)' }),
    el('option', { value: 'urn', textContent: 'URN (urn:uuid:...)' })
  ]);
  const upperChk = el('input', { type: 'checkbox' });
  const bracesChk = el('input', { type: 'checkbox' });
  const errorBanner = createErrorBanner();
  const outputBox = el('div', { class: 'code-output', 'aria-live': 'polite' }, '');
  let lastText = '';

  function run() {
    setErrorBanner(errorBanner, '');
    try {
      const list = generateUuids(countIn.value, {
        uppercase: upperChk.checked,
        braces: bracesChk.checked,
        format: formatSel.value
      });
      lastText = list.join('\n');
      outputBox.textContent = lastText;
    } catch (err) {
      setErrorBanner(errorBanner, err.message);
      lastText = '';
      outputBox.textContent = '';
    }
  }

  root.appendChild(
    el('div', { class: 'tool-panel' }, [
      el('div', { class: 'tool-form-grid' }, [
        el('div', { class: 'form-group' }, [
          el('label', { for: 'uuid-count', class: 'form-label', textContent: 'How Many UUIDs (1–100)' }),
          countIn
        ]),
        el('div', { class: 'form-group' }, [
          el('label', { for: 'uuid-format', class: 'form-label', textContent: 'UUID Format' }),
          formatSel
        ])
      ]),
      el('div', { class: 'tool-action-bar' }, [
        el('label', { class: 'checkbox-row' }, [upperChk, el('span', { textContent: 'Uppercase' })]),
        el('label', { class: 'checkbox-row' }, [bracesChk, el('span', { textContent: 'Wrap in {braces}' })])
      ]),
      errorBanner,
      el('div', { class: 'tool-action-bar' }, [
        el('button', { type: 'button', class: 'btn btn-primary', onClick: run }, 'Generate UUIDs'),
        el('button', {
          type: 'button',
          class: 'btn btn-secondary',
          onClick: () => copyText(lastText, 'UUIDs copied')
        }, [icon('Copy', { size: 16 }), 'Copy All']),
        el('button', {
          type: 'button',
          class: 'btn btn-secondary',
          onClick: () => { if (lastText) downloadText('uuids.txt', lastText); }
        }, [icon('Download', { size: 16 }), 'Download .txt']),
        el('button', {
          type: 'button',
          class: 'btn btn-ghost',
          onClick: () => {
            lastText = '';
            outputBox.textContent = '';
            setErrorBanner(errorBanner, '');
          }
        }, [icon('RotateCcw', { size: 16 }), 'Clear'])
      ]),
      outputBox
    ])
  );

  run();
}
