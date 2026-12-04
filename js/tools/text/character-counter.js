import { analyzeCharacters } from '../../logic/text.js';
import { mountToolShell } from '../../components/tool-shell.js';
import { copyText } from '../../utils/clipboard.js';
import { el, clearEl } from '../../utils/dom.js';
import { icon } from '../../utils/icons.js';

export function initTool() {
  mountToolShell('character-counter', {
    exampleText: 'Set a max limit of 160 for SEO meta descriptions or 280 for short social posts.',
    steps: [
      'Type or paste text into the text box.',
      'Optionally enter a maximum character limit.',
      'Monitor total characters, characters without spaces, and remaining allowance.'
    ]
  });

  const root = document.getElementById('tool-workspace');
  if (!root) return;
  clearEl(root);

  const area = el('textarea', {
    id: 'cc-input',
    class: 'textarea',
    placeholder: 'Start typing to count characters...',
    'aria-label': 'Text input for character counter'
  });

  const maxIn = el('input', {
    id: 'cc-max',
    type: 'number',
    min: '1',
    class: 'input',
    placeholder: 'Optional max length (e.g. 160)',
    value: '160'
  });

  const statsGrid = el('div', { class: 'stat-grid', 'aria-live': 'polite' });
  const limitStatus = el('div', { class: 'alert alert-info', hidden: true });

  function update() {
    const res = analyzeCharacters(area.value, maxIn.value);
    clearEl(statsGrid);
    const items = [
      { label: 'With Spaces', val: res.withSpaces.toLocaleString() },
      { label: 'Without Spaces', val: res.withoutSpaces.toLocaleString() },
      { label: 'Lines', val: res.lines.toLocaleString() }
    ];
    if (res.limitInfo) {
      items.push({
        label: res.limitInfo.exceeded ? 'Over Limit By' : 'Remaining',
        val: Math.abs(res.limitInfo.remaining).toLocaleString()
      });
      limitStatus.hidden = false;
      limitStatus.className = res.limitInfo.exceeded ? 'alert alert-error' : 'alert alert-success';
      limitStatus.textContent = res.limitInfo.exceeded
        ? `Exceeded maximum length of ${res.limitInfo.limit} by ${Math.abs(res.limitInfo.remaining)} characters.`
        : `${res.limitInfo.remaining} of ${res.limitInfo.limit} characters remaining.`;
    } else {
      limitStatus.hidden = true;
    }

    items.forEach((item) => {
      statsGrid.appendChild(
        el('div', { class: 'stat-card' }, [
          el('div', { class: 'stat-label', textContent: item.label }),
          el('div', { class: 'stat-value', textContent: item.val })
        ])
      );
    });
  }

  area.addEventListener('input', update);
  maxIn.addEventListener('input', update);

  root.appendChild(
    el('div', { class: 'tool-panel' }, [
      el('div', { class: 'form-group' }, [
        el('label', { for: 'cc-max', class: 'form-label', textContent: 'Optional Maximum Character Limit' }),
        maxIn
      ]),
      el('div', { class: 'form-group' }, [
        el('label', { for: 'cc-input', class: 'form-label', textContent: 'Text Input' }),
        area
      ]),
      limitStatus,
      el('div', { class: 'tool-action-bar' }, [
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
