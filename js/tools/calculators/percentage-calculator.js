import { calculatePercentage } from '../../logic/calculators.js';
import { mountToolShell, createErrorBanner, setErrorBanner } from '../../components/tool-shell.js';
import { copyText } from '../../utils/clipboard.js';
import { el, clearEl } from '../../utils/dom.js';
import { icon } from '../../utils/icons.js';

export function initTool() {
  mountToolShell('percentage-calculator', {
    exampleText: '20% of 450 equals 90; increasing 200 by 15% gives 230.',
    steps: [
      'Choose a calculation mode: percentage of a number, increase, decrease, or percentage difference.',
      'Enter both numbers in the input fields.',
      'Click Calculate or press Enter to view and copy the result.'
    ]
  });

  const root = document.getElementById('tool-workspace');
  if (!root) return;
  clearEl(root);

  const modeSelect = el('select', { id: 'pct-mode', class: 'select' }, [
    el('option', { value: 'percentOf', textContent: 'Percentage of a number (A% of B)' }),
    el('option', { value: 'increase', textContent: 'Percentage increase (A increased by B%)' }),
    el('option', { value: 'decrease', textContent: 'Percentage decrease (A decreased by B%)' }),
    el('option', { value: 'difference', textContent: 'Percentage difference (between A and B)' })
  ]);

  const labelA = el('label', { for: 'pct-a', class: 'form-label', textContent: 'Percentage (%)' });
  const inputA = el('input', { id: 'pct-a', type: 'number', step: 'any', class: 'input', value: '20' });
  const labelB = el('label', { for: 'pct-b', class: 'form-label', textContent: 'Number' });
  const inputB = el('input', { id: 'pct-b', type: 'number', step: 'any', class: 'input', value: '450' });

  const errorBanner = createErrorBanner();
  const resultVal = el('div', { class: 'stat-value', 'aria-live': 'polite' }, '90');
  const summaryEl = el('p', { class: 'form-hint' }, '20% of 450 = 90');

  let lastResultText = '90';

  function updateLabels() {
    const m = modeSelect.value;
    if (m === 'percentOf') {
      labelA.textContent = 'Percentage (%)';
      labelB.textContent = 'Of Number';
    } else if (m === 'increase' || m === 'decrease') {
      labelA.textContent = 'Base Value';
      labelB.textContent = `${m === 'increase' ? 'Increase' : 'Decrease'} (%)`;
    } else {
      labelA.textContent = 'First Value';
      labelB.textContent = 'Second Value';
    }
  }

  function compute() {
    setErrorBanner(errorBanner, '');
    try {
      const out = calculatePercentage({ mode: modeSelect.value, a: inputA.value, b: inputB.value });
      const suffix = modeSelect.value === 'difference' ? '%' : '';
      lastResultText = `${out.result}${suffix}`;
      resultVal.textContent = lastResultText;
      summaryEl.textContent = out.summary;
    } catch (err) {
      setErrorBanner(errorBanner, err.message);
    }
  }

  modeSelect.addEventListener('change', () => {
    updateLabels();
    compute();
  });
  inputA.addEventListener('input', compute);
  inputB.addEventListener('input', compute);

  const panel = el('div', { class: 'tool-panel' }, [
    el('div', { class: 'form-group' }, [
      el('label', { for: 'pct-mode', class: 'form-label', textContent: 'Calculation Mode' }),
      modeSelect
    ]),
    el('div', { class: 'tool-form-grid' }, [
      el('div', { class: 'form-group' }, [labelA, inputA]),
      el('div', { class: 'form-group' }, [labelB, inputB])
    ]),
    errorBanner,
    el('div', { class: 'tool-action-bar' }, [
      el('button', { type: 'button', class: 'btn btn-primary', onClick: compute }, 'Calculate'),
      el('button', {
        type: 'button',
        class: 'btn btn-secondary',
        onClick: () => copyText(lastResultText, 'Result copied')
      }, [icon('Copy', { size: 16 }), 'Copy']),
      el('button', {
        type: 'button',
        class: 'btn btn-ghost',
        onClick: () => {
          inputA.value = '';
          inputB.value = '';
          resultVal.textContent = '—';
          summaryEl.textContent = 'Enter values to calculate.';
          setErrorBanner(errorBanner, '');
        }
      }, [icon('RotateCcw', { size: 16 }), 'Clear'])
    ]),
    el('div', { class: 'tool-result-box' }, [
      el('div', { class: 'stat-card' }, [
        el('div', { class: 'stat-label', textContent: 'Result' }),
        resultVal
      ]),
      summaryEl
    ])
  ]);

  root.appendChild(panel);
  compute();
}
