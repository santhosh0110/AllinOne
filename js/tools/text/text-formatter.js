import { formatText } from '../../logic/text.js';
import { mountToolShell } from '../../components/tool-shell.js';
import { copyText, downloadText } from '../../utils/clipboard.js';
import { el, clearEl } from '../../utils/dom.js';
import { icon } from '../../utils/icons.js';

export function initTool() {
  mountToolShell('text-formatter', {
    exampleText: 'Clean messy text by trimming lines, removing extra spaces, dropping empty lines, and sorting alphabetically.',
    steps: [
      'Paste text into the editor.',
      'Select the formatting rules you want to apply (or click individual quick actions).',
      'Copy or download the formatted result.'
    ]
  });

  const root = document.getElementById('tool-workspace');
  if (!root) return;
  clearEl(root);

  const area = el('textarea', {
    id: 'tf-input',
    class: 'textarea',
    placeholder: 'Paste messy text here...'
  });

  const optTrim = el('input', { type: 'checkbox', checked: true });
  const optSpaces = el('input', { type: 'checkbox', checked: true });
  const optEmpty = el('input', { type: 'checkbox', checked: true });
  const optSort = el('input', { type: 'checkbox' });
  const optReverse = el('input', { type: 'checkbox' });

  function applySelected() {
    area.value = formatText(area.value, {
      trimLines: optTrim.checked,
      collapseSpaces: optSpaces.checked,
      removeEmptyLines: optEmpty.checked,
      sortLines: optSort.checked,
      reverseLines: optReverse.checked
    });
  }

  root.appendChild(
    el('div', { class: 'tool-panel' }, [
      el('div', { class: 'form-group' }, [
        el('label', { for: 'tf-input', class: 'form-label', textContent: 'Text Editor' }),
        area
      ]),
      el('div', { class: 'tool-action-bar' }, [
        el('label', { class: 'checkbox-row' }, [optTrim, el('span', { textContent: 'Trim whitespace' })]),
        el('label', { class: 'checkbox-row' }, [optSpaces, el('span', { textContent: 'Remove extra spaces' })]),
        el('label', { class: 'checkbox-row' }, [optEmpty, el('span', { textContent: 'Remove empty lines' })]),
        el('label', { class: 'checkbox-row' }, [optSort, el('span', { textContent: 'Sort lines (A-Z)' })]),
        el('label', { class: 'checkbox-row' }, [optReverse, el('span', { textContent: 'Reverse lines' })])
      ]),
      el('div', { class: 'tool-action-bar' }, [
        el('button', { type: 'button', class: 'btn btn-primary', onClick: applySelected }, 'Format Text'),
        el('button', {
          type: 'button',
          class: 'btn btn-secondary btn-sm',
          onClick: () => {
            area.value = '   Zebra   item  \n\n  Alpha   line \n  Mango  fruit  ';
          }
        }, 'Load Sample'),
        el('button', {
          type: 'button',
          class: 'btn btn-secondary btn-sm',
          onClick: () => copyText(area.value, 'Formatted text copied')
        }, [icon('Copy', { size: 15 }), 'Copy']),
        el('button', {
          type: 'button',
          class: 'btn btn-secondary btn-sm',
          onClick: () => { if (area.value) downloadText('formatted-text.txt', area.value); }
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
