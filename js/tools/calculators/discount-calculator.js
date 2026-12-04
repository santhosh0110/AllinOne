import { calculateDiscount } from '../../logic/calculators.js';
import { mountToolShell, createErrorBanner, setErrorBanner } from '../../components/tool-shell.js';
import { copyText } from '../../utils/clipboard.js';
import { el, clearEl } from '../../utils/dom.js';
import { icon } from '../../utils/icons.js';

export function initTool() {
  mountToolShell('discount-calculator', {
    exampleText: 'Original price 1,200 with 25% discount saves 300 -> Final price 900.',
    steps: [
      'Enter the Original Price.',
      'Enter the Discount Percentage (0 to 100).',
      'See instant savings and final discounted price.'
    ]
  });

  const root = document.getElementById('tool-workspace');
  if (!root) return;
  clearEl(root);

  const priceInput = el('input', { id: 'disc-price', type: 'number', step: 'any', min: '0', class: 'input', value: '1200' });
  const pctInput = el('input', { id: 'disc-pct', type: 'number', step: 'any', min: '0', max: '100', class: 'input', value: '25' });
  const errorBanner = createErrorBanner();
  const statsGrid = el('div', { class: 'stat-grid', 'aria-live': 'polite' });
  let copyTextVal = '';

  function compute() {
    setErrorBanner(errorBanner, '');
    try {
      const res = calculateDiscount(priceInput.value, pctInput.value);
      copyTextVal = `Final Price: ${res.finalPrice} (Saved: ${res.discountAmount})`;
      clearEl(statsGrid);
      [
        { label: 'Final Price', val: res.finalPrice.toLocaleString() },
        { label: 'You Save', val: res.discountAmount.toLocaleString() },
        { label: 'Discount', val: `${res.discountPercent}%` }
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
      copyTextVal = '';
    }
  }

  priceInput.addEventListener('input', compute);
  pctInput.addEventListener('input', compute);

  root.appendChild(
    el('div', { class: 'tool-panel' }, [
      el('div', { class: 'tool-form-grid' }, [
        el('div', { class: 'form-group' }, [
          el('label', { for: 'disc-price', class: 'form-label', textContent: 'Original Price' }),
          priceInput
        ]),
        el('div', { class: 'form-group' }, [
          el('label', { for: 'disc-pct', class: 'form-label', textContent: 'Discount (%)' }),
          pctInput
        ])
      ]),
      errorBanner,
      el('div', { class: 'tool-action-bar' }, [
        el('button', { type: 'button', class: 'btn btn-primary', onClick: compute }, 'Calculate'),
        el('button', {
          type: 'button',
          class: 'btn btn-secondary',
          onClick: () => copyText(copyTextVal, 'Discount breakdown copied')
        }, [icon('Copy', { size: 16 }), 'Copy']),
        el('button', {
          type: 'button',
          class: 'btn btn-ghost',
          onClick: () => {
            priceInput.value = '';
            pctInput.value = '';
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
