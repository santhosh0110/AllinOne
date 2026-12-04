import { convertWeight } from '../../logic/conversion.js';
import { mountToolShell, createErrorBanner, setErrorBanner } from '../../components/tool-shell.js';
import { copyText } from '../../utils/clipboard.js';
import { el, clearEl } from '../../utils/dom.js';
import { icon } from '../../utils/icons.js';

export function initTool() {
  mountToolShell('weight-converter', {
    exampleText: '1 Kilogram = 1,000 Grams = 2.2046226 Pounds = 35.273962 Ounces.',
    steps: [
      'Enter the weight value.',
      'Select the starting unit (Kilograms, Grams, Pounds, or Ounces).',
      'View and copy all converted weight units.'
    ]
  });

  const root = document.getElementById('tool-workspace');
  if (!root) return;
  clearEl(root);

  const valIn = el('input', { id: 'wt-val', type: 'number', step: 'any', class: 'input', value: '1' });
  const unitSel = el('select', { id: 'wt-unit', class: 'select' }, [
    el('option', { value: 'kg', textContent: 'Kilograms (kg)' }),
    el('option', { value: 'g', textContent: 'Grams (g)' }),
    el('option', { value: 'lb', textContent: 'Pounds (lb)' }),
    el('option', { value: 'oz', textContent: 'Ounces (oz)' })
  ]);
  const errorBanner = createErrorBanner();
  const statsGrid = el('div', { class: 'stat-grid', 'aria-live': 'polite' });
  let copyStr = '';

  const labels = { kg: 'Kilograms', g: 'Grams', lb: 'Pounds', oz: 'Ounces' };

  function compute() {
    setErrorBanner(errorBanner, '');
    try {
      const res = convertWeight(valIn.value, unitSel.value);
      clearEl(statsGrid);
      copyStr = Object.entries(res).map(([k, v]) => `${v} ${k}`).join(' | ');
      Object.entries(res).forEach(([k, v]) => {
        statsGrid.appendChild(
          el('div', { class: 'stat-card' }, [
            el('div', { class: 'stat-label', textContent: labels[k] }),
            el('div', { class: 'stat-value', textContent: String(v) })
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
        el('div', { class: 'form-group' }, [el('label', { for: 'wt-val', class: 'form-label', textContent: 'Weight Value' }), valIn]),
        el('div', { class: 'form-group' }, [el('label', { for: 'wt-unit', class: 'form-label', textContent: 'From Unit' }), unitSel])
      ]),
      errorBanner,
      el('div', { class: 'tool-action-bar' }, [
        el('button', { type: 'button', class: 'btn btn-secondary', onClick: () => copyText(copyStr, 'Weight conversions copied') }, [icon('Copy', { size: 15 }), 'Copy All']),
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
