import { convertDistance } from '../../logic/conversion.js';
import { mountToolShell, createErrorBanner, setErrorBanner } from '../../components/tool-shell.js';
import { copyText } from '../../utils/clipboard.js';
import { el, clearEl } from '../../utils/dom.js';
import { icon } from '../../utils/icons.js';

export function initTool() {
  mountToolShell('distance-converter', {
    exampleText: '10 Kilometers = 6.2137119 Miles = 10,000 Meters.',
    steps: [
      'Enter a numeric distance value.',
      'Select the input unit (km, miles, meters, feet, or yards).',
      'All equivalent units update instantly.'
    ]
  });

  const root = document.getElementById('tool-workspace');
  if (!root) return;
  clearEl(root);

  const valIn = el('input', { id: 'dist-val', type: 'number', step: 'any', class: 'input', value: '10' });
  const unitSel = el('select', { id: 'dist-unit', class: 'select' }, [
    el('option', { value: 'km', textContent: 'Kilometers (km)' }),
    el('option', { value: 'mi', textContent: 'Miles (mi)' }),
    el('option', { value: 'm', textContent: 'Meters (m)' }),
    el('option', { value: 'ft', textContent: 'Feet (ft)' }),
    el('option', { value: 'yd', textContent: 'Yards (yd)' })
  ]);
  const errorBanner = createErrorBanner();
  const statsGrid = el('div', { class: 'stat-grid', 'aria-live': 'polite' });
  let copyStr = '';

  const labels = { km: 'Kilometers', mi: 'Miles', m: 'Meters', ft: 'Feet', yd: 'Yards' };

  function compute() {
    setErrorBanner(errorBanner, '');
    try {
      const res = convertDistance(valIn.value, unitSel.value);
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
        el('div', { class: 'form-group' }, [el('label', { for: 'dist-val', class: 'form-label', textContent: 'Value' }), valIn]),
        el('div', { class: 'form-group' }, [el('label', { for: 'dist-unit', class: 'form-label', textContent: 'From Unit' }), unitSel])
      ]),
      errorBanner,
      el('div', { class: 'tool-action-bar' }, [
        el('button', { type: 'button', class: 'btn btn-secondary', onClick: () => copyText(copyStr, 'Conversions copied') }, [icon('Copy', { size: 15 }), 'Copy All']),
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
