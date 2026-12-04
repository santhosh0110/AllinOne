import { calculateTip } from '../../logic/finance.js';
import { mountToolShell, createErrorBanner, setErrorBanner } from '../../components/tool-shell.js';
import { copyText } from '../../utils/clipboard.js';
import { el, clearEl } from '../../utils/dom.js';
import { icon } from '../../utils/icons.js';

export function initTool() {
  mountToolShell('tip-calculator', {
    exampleText: 'Bill 1,500 with 10% tip split among 3 people -> 150 total tip, 550 per person.',
    steps: [
      'Enter the total bill amount.',
      'Choose a quick tip preset or enter a custom tip percentage.',
      'Enter the number of people splitting the bill.'
    ],
    disclaimer: 'Amounts are rounded to two decimal places for convenience.'
  });

  const root = document.getElementById('tool-workspace');
  if (!root) return;
  clearEl(root);

  const billIn = el('input', { id: 'tip-bill', type: 'number', min: '0', step: 'any', class: 'input', value: '1500' });
  const pctIn = el('input', { id: 'tip-pct', type: 'number', min: '0', max: '200', step: 'any', class: 'input', value: '10' });
  const peopleIn = el('input', { id: 'tip-people', type: 'number', min: '1', max: '500', step: '1', class: 'input', value: '3' });
  const errorBanner = createErrorBanner();
  const statsGrid = el('div', { class: 'stat-grid', 'aria-live': 'polite' });
  let copyStr = '';

  function compute() {
    setErrorBanner(errorBanner, '');
    try {
      const res = calculateTip({ billAmount: billIn.value, tipPercent: pctIn.value || 0, people: peopleIn.value });
      copyStr = `Total Bill: ${res.totalAmount} | Tip: ${res.tipAmount} | Per Person (${res.people}): ${res.perPersonAmount}`;
      clearEl(statsGrid);
      [
        { label: 'Total Tip', val: res.tipAmount.toLocaleString() },
        { label: 'Total Bill', val: res.totalAmount.toLocaleString() },
        { label: 'Per Person', val: res.perPersonAmount.toLocaleString() },
        { label: 'Tip / Person', val: res.perPersonTip.toLocaleString() }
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

  [billIn, pctIn, peopleIn].forEach((i) => i.addEventListener('input', compute));

  root.appendChild(
    el('div', { class: 'tool-panel' }, [
      el('div', { class: 'tool-form-grid' }, [
        el('div', { class: 'form-group' }, [
          el('label', { for: 'tip-bill', class: 'form-label', textContent: 'Bill Amount' }),
          billIn
        ]),
        el('div', { class: 'form-group' }, [
          el('label', { for: 'tip-pct', class: 'form-label', textContent: 'Tip Percentage (%)' }),
          pctIn
        ]),
        el('div', { class: 'form-group' }, [
          el('label', { for: 'tip-people', class: 'form-label', textContent: 'Number of People' }),
          peopleIn
        ])
      ]),
      el('div', { class: 'tool-action-bar' }, [
        el('span', { class: 'form-hint', textContent: 'Tip presets:' }),
        ...[5, 10, 15, 20].map((p) =>
          el('button', {
            type: 'button',
            class: 'chip',
            textContent: `${p}%`,
            onClick: () => {
              pctIn.value = String(p);
              compute();
            }
          })
        )
      ]),
      errorBanner,
      el('div', { class: 'tool-action-bar' }, [
        el('button', { type: 'button', class: 'btn btn-primary', onClick: compute }, 'Calculate'),
        el('button', {
          type: 'button',
          class: 'btn btn-secondary',
          onClick: () => copyText(copyStr, 'Tip summary copied')
        }, [icon('Copy', { size: 16 }), 'Copy']),
        el('button', {
          type: 'button',
          class: 'btn btn-ghost',
          onClick: () => {
            billIn.value = '';
            pctIn.value = '10';
            peopleIn.value = '1';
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
