import { evaluateExpression } from '../../logic/calculators.js';
import { mountToolShell, createErrorBanner, setErrorBanner } from '../../components/tool-shell.js';
import { copyText } from '../../utils/clipboard.js';
import { el, clearEl } from '../../utils/dom.js';
import { icon } from '../../utils/icons.js';

export function initTool() {
  mountToolShell('basic-calculator', {
    exampleText: 'Try typing or clicking (125 + 75) * 2 / 5 to get 80.',
    steps: [
      'Click keypad buttons or type directly using your keyboard (0-9, +, -, *, /, ., Enter, Backspace, Escape).',
      'Press "=" or Enter to evaluate the expression safely.',
      'Use Copy to copy the current result or C to clear.'
    ]
  });

  const root = document.getElementById('tool-workspace');
  if (!root) return;
  clearEl(root);

  let expression = '';
  let lastResult = '0';
  let memoryVal = 0;
  const history = [];

  const exprDisplay = el('div', { class: 'calc-expr', 'aria-label': 'Current expression' }, '');
  const valDisplay = el('div', { class: 'calc-value', 'aria-live': 'polite' }, '0');
  const memBadge = el('span', { class: 'badge', hidden: true }, 'M: 0');
  const tapeHost = el('div', { class: 'tool-panel', hidden: true });
  const errorBanner = createErrorBanner();

  function syncDisplay() {
    exprDisplay.textContent = expression || '0';
    valDisplay.textContent = lastResult;
    memBadge.textContent = `M: ${memoryVal}`;
    memBadge.hidden = memoryVal === 0;
  }

  function renderTape() {
    clearEl(tapeHost);
    if (history.length === 0) {
      tapeHost.hidden = true;
      return;
    }
    tapeHost.hidden = false;
    tapeHost.appendChild(el('div', { class: 'form-label', textContent: 'Recent History (click to reuse)' }));
    const list = el('div', { class: 'tool-action-bar' });
    history.slice(0, 8).forEach((entry) => {
      list.appendChild(
        el('button', {
          type: 'button',
          class: 'btn btn-ghost btn-sm',
          onClick: () => {
            expression = entry.result;
            manualInput.value = expression;
            syncDisplay();
          }
        }, `${entry.expr} = ${entry.result}`)
      );
    });
    tapeHost.appendChild(list);
  }

  function appendToken(tok) {
    setErrorBanner(errorBanner, '');
    expression += tok;
    syncDisplay();
  }

  function backspace() {
    setErrorBanner(errorBanner, '');
    expression = expression.slice(0, -1);
    syncDisplay();
  }

  function clearAll() {
    setErrorBanner(errorBanner, '');
    expression = '';
    lastResult = '0';
    syncDisplay();
  }

  function evaluate() {
    setErrorBanner(errorBanner, '');
    try {
      const target = expression || lastResult;
      const result = evaluateExpression(target);
      lastResult = String(result);
      exprDisplay.textContent = `${target} =`;
      valDisplay.textContent = lastResult;
      expression = lastResult;
      history.unshift({ expr: target, result: lastResult });
      if (history.length > 12) history.pop();
      renderTape();
    } catch (err) {
      setErrorBanner(errorBanner, err.message);
    }
  }

  const memKeys = [
    { label: 'MC', action: () => { memoryVal = 0; syncDisplay(); } },
    { label: 'MR', action: () => { expression += String(memoryVal); manualInput.value = expression; syncDisplay(); } },
    { label: 'M+', action: () => { memoryVal = Number((memoryVal + (Number(lastResult) || 0)).toFixed(10)); syncDisplay(); } },
    { label: 'M−', action: () => { memoryVal = Number((memoryVal - (Number(lastResult) || 0)).toFixed(10)); syncDisplay(); } },
    { label: '%', action: () => { appendToken('/100'); manualInput.value = expression; } }
  ];

  const keys = [
    { label: 'C', cls: 'calc-key calc-key--op', action: clearAll },
    { label: '(', cls: 'calc-key calc-key--op', action: () => appendToken('(') },
    { label: ')', cls: 'calc-key calc-key--op', action: () => appendToken(')') },
    { label: '÷', cls: 'calc-key calc-key--op', action: () => appendToken('/') },
    { label: '7', cls: 'calc-key', action: () => appendToken('7') },
    { label: '8', cls: 'calc-key', action: () => appendToken('8') },
    { label: '9', cls: 'calc-key', action: () => appendToken('9') },
    { label: '×', cls: 'calc-key calc-key--op', action: () => appendToken('*') },
    { label: '4', cls: 'calc-key', action: () => appendToken('4') },
    { label: '5', cls: 'calc-key', action: () => appendToken('5') },
    { label: '6', cls: 'calc-key', action: () => appendToken('6') },
    { label: '−', cls: 'calc-key calc-key--op', action: () => appendToken('-') },
    { label: '1', cls: 'calc-key', action: () => appendToken('1') },
    { label: '2', cls: 'calc-key', action: () => appendToken('2') },
    { label: '3', cls: 'calc-key', action: () => appendToken('3') },
    { label: '+', cls: 'calc-key calc-key--op', action: () => appendToken('+') },
    { label: '0', cls: 'calc-key', action: () => appendToken('0') },
    { label: '.', cls: 'calc-key', action: () => appendToken('.') },
    { label: '⌫', cls: 'calc-key', labelAria: 'Backspace', action: backspace },
    { label: '=', cls: 'calc-key calc-key--eq', action: evaluate }
  ];

  const keypad = el('div', { class: 'calc-keypad' },
    keys.map((k) =>
      el('button', {
        type: 'button',
        class: k.cls,
        'aria-label': k.labelAria || k.label,
        onClick: k.action
      }, k.label)
    )
  );

  const manualInput = el('input', {
    type: 'text',
    class: 'input input-mono',
    placeholder: 'Or type expression directly, e.g. (250 + 50) * 1.18',
    'aria-label': 'Expression input'
  });

  manualInput.addEventListener('input', () => {
    expression = manualInput.value;
    setErrorBanner(errorBanner, '');
    exprDisplay.textContent = expression || '0';
  });

  manualInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      evaluate();
      manualInput.value = expression;
    }
  });

  const panel = el('div', { class: 'tool-panel', tabindex: '0', 'aria-label': 'Basic calculator workspace' }, [
    el('div', { class: 'calc-display' }, [memBadge, exprDisplay, valDisplay]),
    errorBanner,
    el('div', { class: 'tool-action-bar' }, memKeys.map((mk) =>
      el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: mk.action }, mk.label)
    )),
    el('div', { class: 'form-group' }, [
      el('label', { for: 'calc-expr-field', class: 'form-label', textContent: 'Keyboard Expression' }),
      manualInput
    ]),
    keypad,
    el('div', { class: 'tool-action-bar' }, [
      el('button', {
        type: 'button',
        class: 'btn btn-secondary btn-sm',
        onClick: () => copyText(lastResult, 'Result copied')
      }, [icon('Copy', { size: 15 }), 'Copy Result']),
      el('button', {
        type: 'button',
        class: 'btn btn-ghost btn-sm',
        onClick: () => {
          clearAll();
          manualInput.value = '';
        }
      }, [icon('RotateCcw', { size: 15 }), 'Clear']),
      el('button', {
        type: 'button',
        class: 'btn btn-ghost btn-sm',
        onClick: () => {
          history.length = 0;
          renderTape();
        }
      }, 'Clear History')
    ]),
    tapeHost
  ]);
  manualInput.id = 'calc-expr-field';

  panel.addEventListener('keydown', (e) => {
    if (document.activeElement === manualInput) return;
    if (/^[0-9+\-*/().]$/.test(e.key)) {
      e.preventDefault();
      appendToken(e.key);
      manualInput.value = expression;
    } else if (e.key === 'Enter' || e.key === '=') {
      e.preventDefault();
      evaluate();
      manualInput.value = expression;
    } else if (e.key === 'Backspace') {
      e.preventDefault();
      backspace();
      manualInput.value = expression;
    } else if (e.key === 'Escape') {
      e.preventDefault();
      clearAll();
      manualInput.value = '';
    }
  });

  root.appendChild(panel);
}
