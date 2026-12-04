import { analyzeWords } from '../../logic/text.js';
import { mountToolShell } from '../../components/tool-shell.js';
import { copyText } from '../../utils/clipboard.js';
import { el, clearEl } from '../../utils/dom.js';
import { icon } from '../../utils/icons.js';

export function initTool() {
  mountToolShell('word-counter', {
    exampleText: 'Paste an article, essay, or email to inspect word, character, sentence, and paragraph counts immediately.',
    steps: [
      'Type or paste your text into the editor.',
      'Observe live counts for words, characters, characters without spaces, sentences, and paragraphs.',
      'Use Copy Text or Clear when finished.'
    ]
  });

  const root = document.getElementById('tool-workspace');
  if (!root) return;
  clearEl(root);

  const area = el('textarea', {
    id: 'wc-input',
    class: 'textarea',
    placeholder: 'Type or paste your text here...',
    'aria-label': 'Text input for word counter'
  });

  const statsGrid = el('div', { class: 'stat-grid', 'aria-live': 'polite' });

  function update() {
    const res = analyzeWords(area.value);
    clearEl(statsGrid);
    [
      { label: 'Words', val: res.wordCount },
      { label: 'Characters', val: res.charCount },
      { label: 'Chars (No Spaces)', val: res.charNoSpaces },
      { label: 'Sentences', val: res.sentenceCount },
      { label: 'Paragraphs', val: res.paragraphCount }
    ].forEach((item) => {
      statsGrid.appendChild(
        el('div', { class: 'stat-card' }, [
          el('div', { class: 'stat-label', textContent: item.label }),
          el('div', { class: 'stat-value', textContent: item.val.toLocaleString() })
        ])
      );
    });
  }

  area.addEventListener('input', update);

  root.appendChild(
    el('div', { class: 'tool-panel' }, [
      el('div', { class: 'form-group' }, [
        el('label', { for: 'wc-input', class: 'form-label', textContent: 'Your Text' }),
        area
      ]),
      el('div', { class: 'tool-action-bar' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-secondary btn-sm',
          onClick: () => {
            area.value = 'EverydayKit gives you fast, private tools right in your browser.\n\nNo signups. No clutter. Just useful utilities.';
            update();
          }
        }, 'Load Sample'),
        el('button', {
          type: 'button',
          class: 'btn btn-secondary btn-sm',
          onClick: () => copyText(area.value, 'Text copied')
        }, [icon('Copy', { size: 15 }), 'Copy Text']),
        el('button', {
          type: 'button',
          class: 'btn btn-ghost btn-sm',
          onClick: () => {
            area.value = '';
            update();
          }
        }, [icon('RotateCcw', { size: 15 }), 'Clear'])
      ]),
      el('div', { class: 'tool-result-box' }, statsGrid)
    ])
  );

  update();
}
