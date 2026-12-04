import { calculateAge } from '../../logic/calculators.js';
import { mountToolShell, createErrorBanner, setErrorBanner } from '../../components/tool-shell.js';
import { copyText } from '../../utils/clipboard.js';
import { el, clearEl } from '../../utils/dom.js';
import { icon } from '../../utils/icons.js';

export function initTool() {
  mountToolShell('age-calculator', {
    exampleText: 'Born on 1996-05-15 -> exact breakdown in years, months, days, and total days lived.',
    steps: [
      'Select or type your Date of Birth.',
      'Click Calculate Age to see years, months, days, and total weeks/days.',
      'Future birth dates are rejected automatically.'
    ]
  });

  const root = document.getElementById('tool-workspace');
  if (!root) return;
  clearEl(root);

  const dobInput = el('input', {
    id: 'age-dob',
    type: 'date',
    class: 'input',
    value: '1998-06-15'
  });
  const errorBanner = createErrorBanner();
  const statsGrid = el('div', { class: 'stat-grid', 'aria-live': 'polite' });
  let summaryCopy = '';

  function compute() {
    setErrorBanner(errorBanner, '');
    try {
      const res = calculateAge(dobInput.value);
      summaryCopy = `${res.years} years, ${res.months} months, ${res.days} days (${res.totalDays.toLocaleString()} total days)`;
      clearEl(statsGrid);
      const cards = [
        { label: 'Years', val: res.years },
        { label: 'Months', val: res.months },
        { label: 'Days', val: res.days },
        { label: 'Total Months', val: res.totalMonths.toLocaleString() },
        { label: 'Total Weeks', val: res.totalWeeks.toLocaleString() },
        { label: 'Total Days', val: res.totalDays.toLocaleString() }
      ];
      cards.forEach((c) => {
        statsGrid.appendChild(
          el('div', { class: 'stat-card' }, [
            el('div', { class: 'stat-label', textContent: c.label }),
            el('div', { class: 'stat-value', textContent: String(c.val) })
          ])
        );
      });
    } catch (err) {
      setErrorBanner(errorBanner, err.message);
      clearEl(statsGrid);
      summaryCopy = '';
    }
  }

  dobInput.addEventListener('change', compute);

  root.appendChild(
    el('div', { class: 'tool-panel' }, [
      el('div', { class: 'form-group' }, [
        el('label', { for: 'age-dob', class: 'form-label', textContent: 'Date of Birth' }),
        dobInput
      ]),
      errorBanner,
      el('div', { class: 'tool-action-bar' }, [
        el('button', { type: 'button', class: 'btn btn-primary', onClick: compute }, 'Calculate Age'),
        el('button', {
          type: 'button',
          class: 'btn btn-secondary',
          onClick: () => copyText(summaryCopy, 'Age summary copied')
        }, [icon('Copy', { size: 16 }), 'Copy Summary']),
        el('button', {
          type: 'button',
          class: 'btn btn-ghost',
          onClick: () => {
            dobInput.value = '';
            clearEl(statsGrid);
            setErrorBanner(errorBanner, '');
            summaryCopy = '';
          }
        }, [icon('RotateCcw', { size: 16 }), 'Clear'])
      ]),
      el('div', { class: 'tool-result-box' }, statsGrid)
    ])
  );

  compute();
}
