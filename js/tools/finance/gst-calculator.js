import { calculateGst } from '../../logic/finance.js';
import { mountToolShell, createErrorBanner, setErrorBanner } from '../../components/tool-shell.js';
import { copyText } from '../../utils/clipboard.js';
import { el, clearEl } from '../../utils/dom.js';
import { icon } from '../../utils/icons.js';

export function initTool() {
  mountToolShell('gst-calculator', {
    exampleText: 'Adding 18% GST to 1,000 yields 180 tax and 1,180 total.',
    steps: [
      'Enter the base or tax-inclusive amount.',
      'Select or enter the GST percentage (e.g., 5%, 12%, 18%, 28%).',
      'Choose "Add GST" or "Remove GST" to compute tax and net/gross amounts.'
    ],
    disclaimer: 'Tax rates vary by jurisdiction and product category. Verify applicable rates with official tax authorities.'
  });

  const root = document.getElementById('tool-workspace');
  if (!root) return;
  clearEl(root);

  const amountIn = el('input', { id: 'gst-amount', type: 'number', min: '0', step: 'any', class: 'input', value: '1000' });
  const rateIn = el('input', { id: 'gst-rate', type: 'number', min: '0', max: '100', step: 'any', class: 'input', value: '18' });
  const modeSel = el('select', { id: 'gst-mode', class: 'select' }, [
    el('option', { value: 'add', textContent: 'Add GST (Exclusive -> Inclusive)' }),
    el('option', { value: 'remove', textContent: 'Remove GST (Inclusive -> Exclusive)' })
  ]);
  const errorBanner = createErrorBanner();
  const statsGrid = el('div', { class: 'stat-grid', 'aria-live': 'polite' });
  let copyStr = '';

  function compute() {
    setErrorBanner(errorBanner, '');
    try {
      const res = calculateGst({ amount: amountIn.value, ratePercent: rateIn.value, mode: modeSel.value });
      copyStr = `Net: ${res.baseAmount} | GST (${res.rate}%): ${res.taxAmount} | Total: ${res.totalAmount}`;
      clearEl(statsGrid);
      [
        { label: 'Net / Base Amount', val: res.baseAmount.toLocaleString() },
        { label: `GST Amount (${res.rate}%)`, val: res.taxAmount.toLocaleString() },
        { label: 'Total Amount', val: res.totalAmount.toLocaleString() }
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

  [amountIn, rateIn].forEach((i) => i.addEventListener('input', compute));
  modeSel.addEventListener('change', compute);

  const presets = [5, 12, 18, 28];

  root.appendChild(
    el('div', { class: 'tool-panel' }, [
      el('div', { class: 'tool-form-grid' }, [
        el('div', { class: 'form-group' }, [
          el('label', { for: 'gst-amount', class: 'form-label', textContent: 'Amount' }),
          amountIn
        ]),
        el('div', { class: 'form-group' }, [
          el('label', { for: 'gst-rate', class: 'form-label', textContent: 'GST Percentage (%)' }),
          rateIn
        ])
      ]),
      el('div', { class: 'tool-action-bar' }, [
        el('span', { class: 'form-hint', textContent: 'Quick rates:' }),
        ...presets.map((r) =>
          el('button', {
            type: 'button',
            class: 'chip',
            textContent: `${r}%`,
            onClick: () => {
              rateIn.value = String(r);
              compute();
            }
          })
        )
      ]),
      el('div', { class: 'form-group' }, [
        el('label', { for: 'gst-mode', class: 'form-label', textContent: 'Calculation Mode' }),
        modeSel
      ]),
      errorBanner,
      el('div', { class: 'tool-action-bar' }, [
        el('button', { type: 'button', class: 'btn btn-primary', onClick: compute }, 'Calculate'),
        el('button', {
          type: 'button',
          class: 'btn btn-secondary',
          onClick: () => copyText(copyStr, 'GST breakdown copied')
        }, [icon('Copy', { size: 16 }), 'Copy']),
        el('button', {
          type: 'button',
          class: 'btn btn-ghost',
          onClick: () => {
            amountIn.value = '';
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
