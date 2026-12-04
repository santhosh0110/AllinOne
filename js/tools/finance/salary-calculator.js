import { calculateSalary } from '../../logic/finance.js';
import { mountToolShell, createErrorBanner, setErrorBanner } from '../../components/tool-shell.js';
import { copyText } from '../../utils/clipboard.js';
import { el, clearEl } from '../../utils/dom.js';
import { icon } from '../../utils/icons.js';

export function initTool() {
  mountToolShell('salary-calculator', {
    exampleText: 'Annual gross 600,000 with 10% deductions and 12,000 fixed deductions -> Monthly take-home 44,000.',
    steps: [
      'Enter your gross salary and specify whether it is Annual or Monthly.',
      'Adjust optional percentage or fixed annual deductions.',
      'Review monthly and annual gross vs. estimated take-home pay.'
    ],
    disclaimer: 'Tax slabs, social contributions, and payroll rules vary widely by country and jurisdiction. This tool provides illustrative estimates based solely on your entered deductions — not tax or legal advice.'
  });

  const root = document.getElementById('tool-workspace');
  if (!root) return;
  clearEl(root);

  const grossIn = el('input', { id: 'sal-gross', type: 'number', min: '0', step: 'any', class: 'input', value: '600000' });
  const periodSel = el('select', { id: 'sal-period', class: 'select' }, [
    el('option', { value: 'annual', textContent: 'Annual Gross' }),
    el('option', { value: 'monthly', textContent: 'Monthly Gross' })
  ]);
  const dedPctIn = el('input', { id: 'sal-ded-pct', type: 'number', min: '0', max: '100', step: 'any', class: 'input', value: '10' });
  const fixedDedIn = el('input', { id: 'sal-fixed', type: 'number', min: '0', step: 'any', class: 'input', value: '12000' });

  const errorBanner = createErrorBanner();
  const statsGrid = el('div', { class: 'stat-grid', 'aria-live': 'polite' });
  let copyStr = '';

  function compute() {
    setErrorBanner(errorBanner, '');
    try {
      const res = calculateSalary({
        grossAmount: grossIn.value,
        period: periodSel.value,
        deductionPercent: dedPctIn.value || 0,
        fixedAnnualDeduction: fixedDedIn.value || 0
      });
      copyStr = `Monthly Take-Home: ${res.monthlyTakeHome.toLocaleString()} | Annual Take-Home: ${res.annualTakeHome.toLocaleString()}`;
      clearEl(statsGrid);
      [
        { label: 'Monthly Take-Home', val: res.monthlyTakeHome.toLocaleString() },
        { label: 'Annual Take-Home', val: res.annualTakeHome.toLocaleString() },
        { label: 'Monthly Gross', val: res.monthlyGross.toLocaleString() },
        { label: 'Annual Gross', val: res.annualGross.toLocaleString() },
        { label: 'Monthly Deductions', val: res.monthlyDeduction.toLocaleString() },
        { label: 'Annual Deductions', val: res.annualDeduction.toLocaleString() }
      ].forEach((item) => {
        statsGrid.appendChild(
          el('div', { class: 'stat-card' }, [
            el('div', { class: 'stat-label', textContent: item.label }),
            el('div', { class: 'stat-value', textContent: String(item.val) })
          ])
        );
      });
    } catch (err) {
      setErrorBanner(errorBanner, err.message);
      clearEl(statsGrid);
      copyStr = '';
    }
  }

  [grossIn, dedPctIn, fixedDedIn].forEach((i) => i.addEventListener('input', compute));
  periodSel.addEventListener('change', compute);

  root.appendChild(
    el('div', { class: 'tool-panel' }, [
      el('div', { class: 'tool-form-grid' }, [
        el('div', { class: 'form-group' }, [
          el('label', { for: 'sal-gross', class: 'form-label', textContent: 'Gross Salary' }),
          grossIn
        ]),
        el('div', { class: 'form-group' }, [
          el('label', { for: 'sal-period', class: 'form-label', textContent: 'Salary Period' }),
          periodSel
        ]),
        el('div', { class: 'form-group' }, [
          el('label', { for: 'sal-ded-pct', class: 'form-label', textContent: 'Estimated Tax / Deduction (%)' }),
          dedPctIn
        ]),
        el('div', { class: 'form-group' }, [
          el('label', { for: 'sal-fixed', class: 'form-label', textContent: 'Fixed Annual Deductions' }),
          fixedDedIn
        ])
      ]),
      errorBanner,
      el('div', { class: 'tool-action-bar' }, [
        el('button', { type: 'button', class: 'btn btn-primary', onClick: compute }, 'Calculate'),
        el('button', {
          type: 'button',
          class: 'btn btn-secondary',
          onClick: () => copyText(copyStr, 'Salary breakdown copied')
        }, [icon('Copy', { size: 16 }), 'Copy']),
        el('button', {
          type: 'button',
          class: 'btn btn-ghost',
          onClick: () => {
            grossIn.value = '';
            dedPctIn.value = '0';
            fixedDedIn.value = '0';
            clearEl(statsGrid);
            setErrorBanner(errorBanner, '');
          }
        }, [icon('RotateCcw', { size: 16 }), 'Clear'])
      ]),
      el('div', { class: 'tool-result-box' }, statsGrid)
    ])
  );

  compute();
}
