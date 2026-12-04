import { convertCase } from '../../logic/text.js';
import { mountToolShell } from '../../components/tool-shell.js';
import { copyText, downloadText } from '../../utils/clipboard.js';
import { el, clearEl } from '../../utils/dom.js';
import { icon } from '../../utils/icons.js';

export function initTool() {
  mountToolShell('case-converter', {
    exampleText: '"hello world. everydaykit is free!" -> Sentence case: "Hello world. Everydaykit is free!"',
    steps: [
      'Paste or type your text into the box.',
      'Click any case transformation button (UPPERCASE, lowercase, Title Case, Sentence case, Toggle Case).',
      'Copy or download the converted text.'
    ]
  });

  const root = document.getElementById('tool-workspace');
  if (!root) return;
  clearEl(root);

  const area = el('textarea', {
    id: 'case-input',
    class: 'textarea',
    placeholder: 'Enter or paste text to convert case...'
  });

  const modes = [
    { id: 'upper', label: 'UPPERCASE' },
    { id: 'lower', label: 'lowercase' },
    { id: 'title', label: 'Title Case' },
    { id: 'sentence', label: 'Sentence case' },
    { id: 'toggle', label: 'tOGGLE cASE' }
  ];

  function applyMode(mode) {
    area.value = convertCase(area.value, mode);
  }

  root.appendChild(
    el('div', { class: 'tool-panel' }, [
      el('div', { class: 'form-group' }, [
        el('label', { for: 'case-input', class: 'form-label', textContent: 'Text to Convert' }),
        area
      ]),
      el('div', { class: 'tool-action-bar' },
        modes.map((m) =>
          el('button', {
            type: 'button',
            class: 'btn btn-primary btn-sm',
            textContent: m.label,
            onClick: () => applyMode(m.id)
          })
        )
      ),
      el('div', { class: 'tool-action-bar' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-secondary btn-sm',
          onClick: () => {
            area.value = 'welcome to everydaykit. build faster with free browser tools!';
          }
        }, 'Load Sample'),
        el('button', {
          type: 'button',
          class: 'btn btn-secondary btn-sm',
          onClick: () => copyText(area.value, 'Converted text copied')
        }, [icon('Copy', { size: 15 }), 'Copy']),
        el('button', {
          type: 'button',
          class: 'btn btn-secondary btn-sm',
          onClick: () => { if (area.value) downloadText('converted-text.txt', area.value); }
        }, [icon('Download', { size: 15 }), 'Download']),
        el('button', {
          type: 'button',
          class: 'btn btn-ghost btn-sm',
          onClick: () => { area.value = ''; }
        }, [icon('RotateCcw', { size: 15 }), 'Clear'])
      ])
    ])
  );
}
