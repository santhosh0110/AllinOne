import { convertTemperature } from '../../logic/conversion.js';
import { mountToolShell, createErrorBanner, setErrorBanner } from '../../components/tool-shell.js';
import { copyText } from '../../utils/clipboard.js';
import { el, clearEl } from '../../utils/dom.js';
import { icon } from '../../utils/icons.js';

export function initTool() {
  mountToolShell('temperature-converter', {
    exampleText: '100 °C = 212 °F = 373.15 K (boiling point of water at sea level).',
    steps: [
      'Enter a temperature value.',
      'Select Celsius (°C), Fahrenheit (°F), or Kelvin (K).',
      'Temperatures below absolute zero (-273.15 °C / 0 K) are flagged automatically.'
    ]
  });

  const root = document.getElementById('tool-workspace');
  if (!root) return;
  clearEl(root);

  const valIn = el('input', { id: 'temp-val', type: 'number', step: 'any', class: 'input', value: '25' });
  const unitSel = el('select', { id: 'temp-unit', class: 'select' }, [
    el('option', { value: 'C', textContent: 'Celsius (°C)' }),
    el('option', { value: 'F', textContent: 'Fahrenheit (°F)' }),
    el('option', { value: 'K', textContent: 'Kelvin (K)' })
  ]);
  const errorBanner = createErrorBanner();
  const statsGrid = el('div', { class: 'stat-grid', 'aria-live': 'polite' });
  let copyStr = '';

  function compute() {
    setErrorBanner(errorBanner, '');
    try {
      const res = convertTemperature(valIn.value, unitSel.value);
      clearEl(statsGrid);
      copyStr = `${res.C} °C | ${res.F} °F | ${res.K} K`;
      [
        { label: 'Celsius (°C)', val: `${res.C} °C` },
        { label: 'Fahrenheit (°F)', val: `${res.F} °F` },
        { label: 'Kelvin (K)', val: `${res.K} K` }
      ].forEach((item) => {
        statsGrid.appendChild(
          el('div', { class: 'stat-card' }, [
            el('div', { class: 'stat-label', textContent: item.label }),
            el('div', { class: 'stat-value', textContent: item.val })
          ])
        );
      });
    } catch (err) {
      setErrorBanner(errorBanner, err.message);
      clearEl(statsGrid);
      copyStr = '';
    }
  }

  valIn.addEventListener('input', compute);
  unitSel.addEventListener('change', compute);

  root.appendChild(
    el('div', { class: 'tool-panel' }, [
      el('div', { class: 'tool-form-grid' }, [
        el('div', { class: 'form-group' }, [el('label', { for: 'temp-val', class: 'form-label', textContent: 'Temperature' }), valIn]),
        el('div', { class: 'form-group' }, [el('label', { for: 'temp-unit', class: 'form-label', textContent: 'From Scale' }), unitSel])
      ]),
      errorBanner,
      el('div', { class: 'tool-action-bar' }, [
        el('button', { type: 'button', class: 'btn btn-secondary', onClick: () => copyText(copyStr, 'Temperatures copied') }, [icon('Copy', { size: 15 }), 'Copy All']),
        el('button', {
          type: 'button',
          class: 'btn btn-ghost',
          onClick: () => {
            valIn.value = '';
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
