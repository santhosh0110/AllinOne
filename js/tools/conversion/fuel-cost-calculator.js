import { calculateFuelCost } from '../../logic/conversion.js';
import { mountToolShell, createErrorBanner, setErrorBanner } from '../../components/tool-shell.js';
import { copyText } from '../../utils/clipboard.js';
import { el, clearEl } from '../../utils/dom.js';
import { icon } from '../../utils/icons.js';

export function initTool() {
  mountToolShell('fuel-cost-calculator', {
    exampleText: '240 km trip at 16 km/L with fuel price 102/L requires 15 L and costs 1,530 (or 3,060 round trip).',
    steps: [
      'Enter one-way travel distance (km or miles).',
      'Enter vehicle fuel efficiency (km/L or MPG) and fuel price per unit.',
      'Check "Return journey" if you want round-trip totals.'
    ]
  });

  const root = document.getElementById('tool-workspace');
  if (!root) return;
  clearEl(root);

  const distIn = el('input', { id: 'fuel-dist', type: 'number', min: '0', step: 'any', class: 'input', value: '240' });
  const milIn = el('input', { id: 'fuel-mil', type: 'number', min: '0.1', step: 'any', class: 'input', value: '16' });
  const priceIn = el('input', { id: 'fuel-price', type: 'number', min: '0', step: 'any', class: 'input', value: '102' });
  const roundChk = el('input', { id: 'fuel-round', type: 'checkbox' });
  const errorBanner = createErrorBanner();
  const statsGrid = el('div', { class: 'stat-grid', 'aria-live': 'polite' });
  let copyStr = '';

  function compute() {
    setErrorBanner(errorBanner, '');
    try {
      const res = calculateFuelCost({
        distance: distIn.value,
        mileage: milIn.value,
        fuelPrice: priceIn.value,
        roundTrip: roundChk.checked
      });
      copyStr = `Distance: ${res.totalDistance} | Fuel Needed: ${res.fuelRequired} | Estimated Cost: ${res.totalCost}`;
      clearEl(statsGrid);
      [
        { label: 'Total Distance', val: res.totalDistance.toLocaleString() },
        { label: 'Fuel Required', val: res.fuelRequired.toLocaleString() },
        { label: 'Estimated Fuel Cost', val: res.totalCost.toLocaleString() }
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

  [distIn, milIn, priceIn].forEach((i) => i.addEventListener('input', compute));
  roundChk.addEventListener('change', compute);

  root.appendChild(
    el('div', { class: 'tool-panel' }, [
      el('div', { class: 'tool-form-grid' }, [
        el('div', { class: 'form-group' }, [el('label', { for: 'fuel-dist', class: 'form-label', textContent: 'Travel Distance (km or mi)' }), distIn]),
        el('div', { class: 'form-group' }, [el('label', { for: 'fuel-mil', class: 'form-label', textContent: 'Vehicle Mileage (distance / fuel unit)' }), milIn]),
        el('div', { class: 'form-group' }, [el('label', { for: 'fuel-price', class: 'form-label', textContent: 'Fuel Price per Liter/Gallon' }), priceIn])
      ]),
      el('label', { class: 'checkbox-row' }, [roundChk, el('span', { textContent: 'Include return journey (round trip × 2)' })]),
      errorBanner,
      el('div', { class: 'tool-action-bar' }, [
        el('button', { type: 'button', class: 'btn btn-primary', onClick: compute }, 'Calculate Fuel Cost'),
        el('button', {
          type: 'button',
          class: 'btn btn-secondary',
          onClick: () => copyText(copyStr, 'Fuel estimate copied')
        }, [icon('Copy', { size: 15 }), 'Copy']),
        el('button', {
          type: 'button',
          class: 'btn btn-ghost',
          onClick: () => {
            distIn.value = '';
            milIn.value = '';
            priceIn.value = '';
            roundChk.checked = false;
            clearEl(statsGrid);
            setErrorBanner(errorBanner, '');
          }
        }, [icon('RotateCcw', { size: 15 }), 'Clear'])
      ]),
      el('div', { class: 'tool-result-box' }, statsGrid)
    ])
  );

  compute();
}
