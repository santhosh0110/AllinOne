import { convertLength } from '../../logic/conversion.js';
import { mountToolShell, createErrorBanner, setErrorBanner } from '../../components/tool-shell.js';
import { copyText } from '../../utils/clipboard.js';
import { el, clearEl } from '../../utils/dom.js';
import { icon } from '../../utils/icons.js';

export function initTool() {
  mountToolShell('length-converter', {
    exampleText: '1 Meter = 100 cm = 1,000 mm = 39.370079 inches = 3.2808399 feet.',
    steps: [
      'Enter any length measurement.',
      'Select the source unit (mm, cm, m, km, in, ft, yd, or mi).',
      'Read all metric and imperial conversions side-by-side.'
    ]
  });

  const root = document.getElementById('tool-workspace');
  if (!root) return;
  clearEl(root);

  const valIn = el('input', { id: 'len-val', type: 'number', step: 'any', class: 'input', value: '1' });
  const unitSel = el('select', { id: 'len-unit', class: 'select' }, [
    el('option', { value: 'mm', textContent: 'Millimeters (mm)' }),
    el('option', { value: 'cm', textContent: 'Centimeters (cm)' }),
    el('option', { value: 'm', selected: true, textContent: 'Meters (m)' }),
    el('option', { value: 'km', textContent: 'Kilometers (km)' }),
    el('option', { value: 'in', textContent: 'Inches (in)' }),
    el('option', { value: 'ft', textContent: 'Feet (ft)' }),
    el('option', { value: 'yd', textContent: 'Yards (yd)' }),
    el('option', { value: 'mi', textContent: 'Miles (mi)' })
  ]);
  const errorBanner = createErrorBanner();
  const statsGrid = el('div', { class: 'stat-grid', 'aria-live': 'polite' });
  let copyStr = '';

  const labels = {
    mm: 'Millimeters',
    cm: 'Centimeters',
    m: 'Meters',
    km: 'Kilometers',
    in: 'Inches',
    ft: 'Feet',
    yd: 'Yards',
    mi: 'Miles'
  };

  function compute() {
    setErrorBanner(errorBanner, '');
    try {
      const res = convertLength(valIn.value, unitSel.value);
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
        el('div', { class: 'form-group' }, [el('label', { for: 'len-val', class: 'form-label', textContent: 'Length Value' }), valIn]),
        el('div', { class: 'form-group' }, [el('label', { for: 'len-unit', class: 'form-label', textContent: 'From Unit' }), unitSel])
      ]),
      errorBanner,
      el('div', { class: 'tool-action-bar' }, [
        el('button', { type: 'button', class: 'btn btn-secondary', onClick: () => copyText(copyStr, 'Length conversions copied') }, [icon('Copy', { size: 15 }), 'Copy All']),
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
