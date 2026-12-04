import { removeDuplicateLines } from '../../logic/text.js';
import { mountToolShell } from '../../components/tool-shell.js';
import { copyText, downloadText } from '../../utils/clipboard.js';
import { el, clearEl } from '../../utils/dom.js';
import { icon } from '../../utils/icons.js';

export function initTool() {
  mountToolShell('remove-duplicate-lines', {
    exampleText: 'Input with "apple, banana, apple" keeps only the first "apple" and removes 1 duplicate.',
    steps: [
      'Paste lines of text into the input field.',
      'Optionally toggle case-insensitive matching or line trimming.',
      'Click Remove Duplicates to preserve first occurrences and inspect the removed count.'
    ]
  });

  const root = document.getElementById('tool-workspace');
  if (!root) return;
  clearEl(root);

  const inputArea = el('textarea', {
    id: 'dedupe-in',
    class: 'textarea',
    placeholder: 'Paste one item per line...'
  });
  const ignoreCaseChk = el('input', { type: 'checkbox' });
  const trimChk = el('input', { type: 'checkbox', checked: true });
  const outputArea = el('textarea', {
    id: 'dedupe-out',
    class: 'textarea',
    readonly: true,
    placeholder: 'Deduplicated lines will appear here...'
  });
  const statsEl = el('p', { class: 'form-hint', 'aria-live': 'polite' }, '');

  function run() {
    const res = removeDuplicateLines(inputArea.value, {
      ignoreCase: ignoreCaseChk.checked,
      trimLines: trimChk.checked
    });
    outputArea.value = res.output;
    statsEl.textContent = `Original lines: ${res.originalCount} · Unique lines: ${res.uniqueCount} · Removed duplicates: ${res.removedCount}`;
  }

  root.appendChild(
    el('div', { class: 'tool-panel' }, [
      el('div', { class: 'form-group' }, [
        el('label', { for: 'dedupe-in', class: 'form-label', textContent: 'Input Lines' }),
        inputArea
      ]),
      el('div', { class: 'tool-action-bar' }, [
        el('label', { class: 'checkbox-row' }, [ignoreCaseChk, el('span', { textContent: 'Ignore case' })]),
        el('label', { class: 'checkbox-row' }, [trimChk, el('span', { textContent: 'Trim surrounding whitespace' })])
      ]),
      el('div', { class: 'tool-action-bar' }, [
        el('button', { type: 'button', class: 'btn btn-primary', onClick: run }, 'Remove Duplicates'),
        el('button', {
          type: 'button',
          class: 'btn btn-secondary',
          onClick: () => {
            inputArea.value = 'apple\nbanana\napple\norange\nbanana\ngrape';
            run();
          }
        }, 'Load Sample'),
        el('button', {
          type: 'button',
          class: 'btn btn-secondary',
          onClick: () => copyText(outputArea.value, 'Unique lines copied')
        }, [icon('Copy', { size: 15 }), 'Copy Output']),
        el('button', {
          type: 'button',
          class: 'btn btn-secondary',
          onClick: () => { if (outputArea.value) downloadText('unique-lines.txt', outputArea.value); }
        }, [icon('Download', { size: 15 }), 'Download']),
        el('button', {
          type: 'button',
          class: 'btn btn-ghost',
          onClick: () => {
            inputArea.value = '';
            outputArea.value = '';
            statsEl.textContent = '';
          }
        }, [icon('RotateCcw', { size: 15 }), 'Clear'])
      ]),
      statsEl,
      el('div', { class: 'form-group' }, [
        el('label', { for: 'dedupe-out', class: 'form-label', textContent: 'Cleaned Output' }),
        outputArea
      ])
    ])
  );
}
