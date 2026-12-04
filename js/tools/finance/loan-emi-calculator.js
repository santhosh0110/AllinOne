import { calculateLoanEmi } from '../../logic/finance.js';
import { mountToolShell, createErrorBanner, setErrorBanner } from '../../components/tool-shell.js';
import { copyText, downloadText } from '../../utils/clipboard.js';
import { el, clearEl } from '../../utils/dom.js';
import { icon } from '../../utils/icons.js';

export function initTool() {
  mountToolShell('loan-emi-calculator', {
    exampleText: '500,000 loan at 8.5% annual interest for 60 months -> Monthly EMI 10,258.27.',
    steps: [
      'Enter Loan Amount, Annual Interest Rate (%), and Loan Tenure.',
      'Choose whether tenure is in Months or Years.',
      'Review monthly EMI, total interest, total repayment, and the amortization schedule.'
    ],
    disclaimer: 'Figures assume fixed-rate monthly compounding and are for illustrative planning only, not official lender quotes or financial advice.'
  });

  const root = document.getElementById('tool-workspace');
  if (!root) return;
  clearEl(root);

  const amountIn = el('input', { id: 'emi-amount', type: 'number', min: '1', step: 'any', class: 'input', value: '500000' });
  const rateIn = el('input', { id: 'emi-rate', type: 'number', min: '0', max: '100', step: '0.01', class: 'input', value: '8.5' });
  const tenureIn = el('input', { id: 'emi-tenure', type: 'number', min: '1', step: '1', class: 'input', value: '60' });
  const unitSel = el('select', { id: 'emi-unit', class: 'select' }, [
    el('option', { value: 'months', textContent: 'Months' }),
    el('option', { value: 'years', textContent: 'Years' })
  ]);

  const errorBanner = createErrorBanner();
  const statsGrid = el('div', { class: 'stat-grid', 'aria-live': 'polite' });
  const tableBody = el('tbody');
  let lastCsv = '';
  let lastSummary = '';

  function compute() {
    setErrorBanner(errorBanner, '');
    try {
      const tenureMonths = unitSel.value === 'years' ? Number(tenureIn.value) * 12 : Number(tenureIn.value);
      const res = calculateLoanEmi({
        principal: amountIn.value,
        annualRate: rateIn.value,
        tenureMonths
      });

      lastSummary = `Monthly EMI: ${res.emi.toLocaleString()} | Total Interest: ${res.totalInterest.toLocaleString()} | Total Payment: ${res.totalPayment.toLocaleString()}`;
      clearEl(statsGrid);
      [
        { label: 'Monthly EMI', val: res.emi.toLocaleString() },
        { label: 'Total Interest', val: res.totalInterest.toLocaleString() },
        { label: 'Total Repayment', val: res.totalPayment.toLocaleString() }
      ].forEach((c) => {
        statsGrid.appendChild(
          el('div', { class: 'stat-card' }, [
            el('div', { class: 'stat-label', textContent: c.label }),
            el('div', { class: 'stat-value', textContent: String(c.val) })
          ])
        );
      });

      clearEl(tableBody);
      const csvRows = ['Month,Payment,Principal,Interest,Remaining Balance'];
      res.schedule.forEach((row) => {
        csvRows.push(`${row.month},${row.payment},${row.principal},${row.interest},${row.balance}`);
        if (row.month <= 120) {
          tableBody.appendChild(
            el('tr', {}, [
              el('td', { textContent: String(row.month) }),
              el('td', { textContent: row.payment.toLocaleString() }),
              el('td', { textContent: row.principal.toLocaleString() }),
              el('td', { textContent: row.interest.toLocaleString() }),
              el('td', { textContent: row.balance.toLocaleString() })
            ])
          );
        }
      });
      lastCsv = csvRows.join('\n');
    } catch (err) {
      setErrorBanner(errorBanner, err.message);
      clearEl(statsGrid);
      clearEl(tableBody);
      lastCsv = '';
      lastSummary = '';
    }
  }

  [amountIn, rateIn, tenureIn].forEach((i) => i.addEventListener('input', compute));
  unitSel.addEventListener('change', compute);

  root.appendChild(
    el('div', { class: 'tool-panel' }, [
      el('div', { class: 'tool-form-grid' }, [
        el('div', { class: 'form-group' }, [
          el('label', { for: 'emi-amount', class: 'form-label', textContent: 'Loan Amount' }),
          amountIn
        ]),
        el('div', { class: 'form-group' }, [
          el('label', { for: 'emi-rate', class: 'form-label', textContent: 'Annual Interest Rate (%)' }),
          rateIn
        ]),
        el('div', { class: 'form-group' }, [
          el('label', { for: 'emi-tenure', class: 'form-label', textContent: 'Loan Tenure' }),
          tenureIn
        ]),
        el('div', { class: 'form-group' }, [
          el('label', { for: 'emi-unit', class: 'form-label', textContent: 'Tenure Unit' }),
          unitSel
        ])
      ]),
      errorBanner,
      el('div', { class: 'tool-action-bar' }, [
        el('button', { type: 'button', class: 'btn btn-primary', onClick: compute }, 'Calculate EMI'),
        el('button', {
          type: 'button',
          class: 'btn btn-secondary',
          onClick: () => copyText(lastSummary, 'EMI summary copied')
        }, [icon('Copy', { size: 16 }), 'Copy Summary']),
        el('button', {
          type: 'button',
          class: 'btn btn-secondary',
          onClick: () => { if (lastCsv) downloadText('amortization-schedule.csv', lastCsv, 'text/csv;charset=utf-8'); }
        }, [icon('Download', { size: 16 }), 'Download CSV']),
        el('button', {
          type: 'button',
          class: 'btn btn-ghost',
          onClick: () => {
            amountIn.value = '';
            rateIn.value = '';
            tenureIn.value = '';
            clearEl(statsGrid);
            clearEl(tableBody);
            setErrorBanner(errorBanner, '');
          }
        }, [icon('RotateCcw', { size: 16 }), 'Clear'])
      ]),
      el('div', { class: 'tool-result-box' }, [
        statsGrid,
        el('div', { class: 'table-wrap' }, [
          el('table', { class: 'data-table' }, [
            el('thead', {}, el('tr', {}, [
              el('th', { textContent: 'Month' }),
              el('th', { textContent: 'Payment' }),
              el('th', { textContent: 'Principal' }),
              el('th', { textContent: 'Interest' }),
              el('th', { textContent: 'Balance' })
            ])),
            tableBody
          ])
        ])
      ])
    ])
  );

  compute();
}
