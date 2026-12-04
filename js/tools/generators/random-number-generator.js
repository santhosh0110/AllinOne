import { generateRandomNumbers } from '../../logic/generators.js';
import { mountToolShell, createErrorBanner, setErrorBanner } from '../../components/tool-shell.js';
import { copyText } from '../../utils/clipboard.js';
import { el, clearEl } from '../../utils/dom.js';
import { icon } from '../../utils/icons.js';

export function initTool() {
  mountToolShell('random-number-generator', {
    exampleText: 'Generate 5 random integers between 1 and 100, or switch to Decimal for values like 0.00 to 1.00.',
    steps: [
      'Enter Minimum and Maximum values.',
      'Choose how many numbers to generate and whether to allow decimals.',
      'Click Generate to draw unbiased random numbers using crypto.getRandomValues().'
    ]
  });

  const root = document.getElementById('tool-workspace');
  if (!root) return;
  clearEl(root);

  const minIn = el('input', { id: 'rng-min', type: 'number', step: 'any', value: '1', class: 'input' });
  const maxIn = el('input', { id: 'rng-max', type: 'number', step: 'any', value: '100', class: 'input' });
  const countIn = el('input', { id: 'rng-count', type: 'number', min: '1', max: '200', value: '5', class: 'input' });
  const typeSel = el('select', { id: 'rng-type', class: 'select' }, [
    el('option', { value: 'int', textContent: 'Integer' }),
    el('option', { value: 'dec', textContent: 'Decimal (2 places)' })
  ]);
  const errorBanner = createErrorBanner();
  const outputBox = el('div', { class: 'code-output', 'aria-live': 'polite' }, '');
  let lastOut = '';

  function run() {
    setErrorBanner(errorBanner, '');
    try {
      const nums = generateRandomNumbers({
        min: minIn.value,
        max: maxIn.value,
        count: countIn.value,
        decimal: typeSel.value === 'dec',
        precision: 2
      });
      lastOut = nums.join(', ');
      outputBox.textContent = lastOut;
    } catch (err) {
      setErrorBanner(errorBanner, err.message);
      lastOut = '';
      outputBox.textContent = '';
    }
  }

  root.appendChild(
    el('div', { class: 'tool-panel' }, [
      el('div', { class: 'tool-form-grid' }, [
        el('div', { class: 'form-group' }, [el('label', { for: 'rng-min', class: 'form-label', textContent: 'Minimum' }), minIn]),
        el('div', { class: 'form-group' }, [el('label', { for: 'rng-max', class: 'form-label', textContent: 'Maximum' }), maxIn]),
        el('div', { class: 'form-group' }, [el('label', { for: 'rng-count', class: 'form-label', textContent: 'Quantity (1–200)' }), countIn]),
        el('div', { class: 'form-group' }, [el('label', { for: 'rng-type', class: 'form-label', textContent: 'Number Type' }), typeSel])
      ]),
      errorBanner,
      el('div', { class: 'tool-action-bar' }, [
        el('button', { type: 'button', class: 'btn btn-primary', onClick: run }, 'Generate'),
        el('button', {
          type: 'button',
          class: 'btn btn-secondary',
          onClick: () => copyText(lastOut, 'Random numbers copied')
        }, [icon('Copy', { size: 16 }), 'Copy']),
        el('button', {
          type: 'button',
          class: 'btn btn-ghost',
          onClick: () => {
            lastOut = '';
            outputBox.textContent = '';
            setErrorBanner(errorBanner, '');
          }
        }, [icon('RotateCcw', { size: 16 }), 'Clear'])
      ]),
      outputBox
    ])
  );

  run();
}
