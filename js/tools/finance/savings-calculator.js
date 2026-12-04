import { calculateSavings } from '../../logic/finance.js';
import { mountToolShell, createErrorBanner, setErrorBanner } from '../../components/tool-shell.js';
import { copyText } from '../../utils/clipboard.js';
import { el, clearEl } from '../../utils/dom.js';
import { icon } from '../../utils/icons.js';

export function initTool() {
  mountToolShell('savings-calculator', {
    exampleText: '10,000 initial + 2,000/month for 5 years at 6% annual interest -> 153,774.26.',
    steps: [
      'Enter your starting balance and planned monthly contribution.',
      'Enter the duration in years and optional expected annual interest rate.',
      'Review projected balance, total contributions, and estimated interest.'
    ],
    disclaimer: 'Assumes monthly compounding with fixed contributions and constant rate. Real returns vary and are not guaranteed.'
  });

  const root = document.getElementById('tool-workspace');
  if (!root) return;
  clearEl(root);

  const initIn = el('input', { id: 'sav-init', type: 'number', min: '0', step: 'any', class: 'input', value: '10000' });
  const monthlyIn = el('input', { id: 'sav-monthly', type: 'number', min: '0', step: 'any', class: 'input', value: '2000' });
  const yearsIn = el('input', { id: 'sav-years', type: 'number', min: '1', max: '100', step: '1', class: 'input', value: '5' });
  const rateIn = el('input', { id: 'sav-rate', type: 'number', min: '0', max: '50', step: '0.1', class: 'input', value: '6' });

  const errorBanner = createErrorBanner();
  const statsGrid = el('div', { class: 'stat-grid', 'aria-live': 'polite' });
  let copyStr = '';

  function compute() {
    setErrorBanner(errorBanner, '');
    try {
      const res = calculateSavings({
        initialAmount: initIn.value || 0,
        monthlyContribution: monthlyIn.value || 0,
        years: yearsIn.value,
        annualRate: rateIn.value || 0
      });
      copyStr = `Projected Savings: ${res.projectedBalance.toLocaleString()} | Contributions: ${res.totalContributions.toLocaleString()} | Interest: ${res.interestEarned.toLocaleString()}`;
      clearEl(statsGrid);
      [
        { label: 'Projected Total', val: res.projectedBalance.toLocaleString() },
        { label: 'Total Contributed', val: res.totalContributions.toLocaleString() },
        { label: 'Interest Earned', val: res.interestEarned.toLocaleString() }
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

  [initIn, monthlyIn, yearsIn, rateIn].forEach((i) => i.addEventListener('input', compute));

  root.appendChild(
    el('div', { class: 'tool-panel' }, [
      el('div', { class: 'tool-form-grid' }, [
        el('div', { class: 'form-group' }, [
          el('label', { for: 'sav-init', class: 'form-label', textContent: 'Initial Savings' }),
          initIn
        ]),
        el('div', { class: 'form-group' }, [
          el('label', { for: 'sav-monthly', class: 'form-label', textContent: 'Monthly Contribution' }),
          monthlyIn
        ]),
        el('div', { class: 'form-group' }, [
          el('label', { for: 'sav-years', class: 'form-label', textContent: 'Duration (Years)' }),
          yearsIn
        ]),
        el('div', { class: 'form-group' }, [
          el('label', { for: 'sav-rate', class: 'form-label', textContent: 'Annual Interest Rate (%, Optional)' }),
          rateIn
        ])
      ]),
      errorBanner,
      el('div', { class: 'tool-action-bar' }, [
        el('button', { type: 'button', class: 'btn btn-primary', onClick: compute }, 'Calculate'),
        el('button', {
          type: 'button',
          class: 'btn btn-secondary',
          onClick: () => copyText(copyStr, 'Savings projection copied')
        }, [icon('Copy', { size: 16 }), 'Copy']),
        el('button', {
          type: 'button',
          class: 'btn btn-ghost',
          onClick: () => {
            initIn.value = '0';
            monthlyIn.value = '';
            yearsIn.value = '';
            rateIn.value = '0';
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
