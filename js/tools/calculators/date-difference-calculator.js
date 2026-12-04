import { calculateDateDifference } from '../../logic/calculators.js';
import { mountToolShell, createErrorBanner, setErrorBanner } from '../../components/tool-shell.js';
import { copyText } from '../../utils/clipboard.js';
import { el, clearEl } from '../../utils/dom.js';
import { icon } from '../../utils/icons.js';

export function initTool() {
  mountToolShell('date-difference-calculator', {
    exampleText: '2026-01-01 to 2026-12-31 is 364 days exclusive or 365 days inclusive.',
    steps: [
      'Pick a Start Date and an End Date.',
      'Toggle "Include end date" if you want inclusive day counting.',
      'View total days, weeks + days, and calendar breakdown.'
    ]
  });

  const root = document.getElementById('tool-workspace');
  if (!root) return;
  clearEl(root);

  const startInput = el('input', { id: 'diff-start', type: 'date', class: 'input', value: '2026-01-01' });
  const endInput = el('input', { id: 'diff-end', type: 'date', class: 'input', value: '2026-12-31' });
  const inclusiveChk = el('input', { id: 'diff-inc', type: 'checkbox' });
  const errorBanner = createErrorBanner();
  const statsGrid = el('div', { class: 'stat-grid', 'aria-live': 'polite' });
  const noteEl = el('p', { class: 'form-hint' });
  let copyStr = '';

  function compute() {
    setErrorBanner(errorBanner, '');
    try {
      const res = calculateDateDifference(startInput.value, endInput.value, inclusiveChk.checked);
      clearEl(statsGrid);
      const breakdown = `${res.years}y ${res.months}m ${res.days}d`;
      const weekStr = `${res.weeks}w ${res.remainingDays}d`;
      copyStr = `${res.totalDays} days (${weekStr}, ${breakdown})`;

      [
        { label: 'Total Days', val: res.totalDays.toLocaleString() },
        { label: 'Weeks & Days', val: weekStr },
        { label: 'Calendar Span', val: breakdown }
      ].forEach((item) => {
        statsGrid.appendChild(
          el('div', { class: 'stat-card' }, [
            el('div', { class: 'stat-label', textContent: item.label }),
            el('div', { class: 'stat-value', textContent: String(item.val) })
          ])
        );
      });
      noteEl.textContent = res.reversed
        ? 'Note: End date was earlier than start date; absolute difference shown.'
        : (res.inclusive ? 'Counting both start and end dates (inclusive).' : 'Exclusive of end date.');
    } catch (err) {
      setErrorBanner(errorBanner, err.message);
      clearEl(statsGrid);
      copyStr = '';
    }
  }

  startInput.addEventListener('change', compute);
  endInput.addEventListener('change', compute);
  inclusiveChk.addEventListener('change', compute);

  root.appendChild(
    el('div', { class: 'tool-panel' }, [
      el('div', { class: 'tool-form-grid' }, [
        el('div', { class: 'form-group' }, [
          el('label', { for: 'diff-start', class: 'form-label', textContent: 'Start Date' }),
          startInput
        ]),
        el('div', { class: 'form-group' }, [
          el('label', { for: 'diff-end', class: 'form-label', textContent: 'End Date' }),
          endInput
        ])
      ]),
      el('label', { class: 'checkbox-row' }, [
        inclusiveChk,
        el('span', { textContent: 'Include end date (+1 day)' })
      ]),
      errorBanner,
      el('div', { class: 'tool-action-bar' }, [
        el('button', { type: 'button', class: 'btn btn-primary', onClick: compute }, 'Calculate Difference'),
        el('button', {
          type: 'button',
          class: 'btn btn-secondary',
          onClick: () => copyText(copyStr, 'Date difference copied')
        }, [icon('Copy', { size: 16 }), 'Copy']),
        el('button', {
          type: 'button',
          class: 'btn btn-ghost',
          onClick: () => {
            startInput.value = '';
            endInput.value = '';
            inclusiveChk.checked = false;
            clearEl(statsGrid);
            noteEl.textContent = '';
            setErrorBanner(errorBanner, '');
          }
        }, [icon('RotateCcw', { size: 16 }), 'Clear'])
      ]),
      el('div', { class: 'tool-result-box' }, [statsGrid, noteEl])
    ])
  );

  compute();
}
