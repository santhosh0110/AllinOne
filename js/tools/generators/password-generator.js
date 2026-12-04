import { generatePassword } from '../../logic/generators.js';
import { mountToolShell, createErrorBanner, setErrorBanner } from '../../components/tool-shell.js';
import { copyText } from '../../utils/clipboard.js';
import { el, clearEl } from '../../utils/dom.js';
import { icon } from '../../utils/icons.js';

export function initTool() {
  mountToolShell('password-generator', {
    exampleText: '16+ characters with uppercase, lowercase, numbers, and symbols produces Very Strong (~105 bits) entropy.',
    steps: [
      'Choose your desired password length (4 to 128 characters).',
      'Toggle character classes: uppercase, lowercase, numbers, and symbols.',
      'Click Generate Password and copy it. Passwords are generated via crypto.getRandomValues() and never stored.'
    ]
  });

  const root = document.getElementById('tool-workspace');
  if (!root) return;
  clearEl(root);

  const lengthIn = el('input', { id: 'pw-len', type: 'number', min: '4', max: '128', value: '16', class: 'input' });
  const chkUpper = el('input', { type: 'checkbox', checked: true });
  const chkLower = el('input', { type: 'checkbox', checked: true });
  const chkNumbers = el('input', { type: 'checkbox', checked: true });
  const chkSymbols = el('input', { type: 'checkbox', checked: true });

  const errorBanner = createErrorBanner();
  const outputBox = el('div', { class: 'code-output', 'aria-live': 'polite' }, '');
  const strengthBadge = el('span', { class: 'badge' }, '');
  let currentPassword = '';

  function run() {
    setErrorBanner(errorBanner, '');
    try {
      const res = generatePassword({
        length: lengthIn.value,
        upper: chkUpper.checked,
        lower: chkLower.checked,
        numbers: chkNumbers.checked,
        symbols: chkSymbols.checked
      });
      currentPassword = res.password;
      outputBox.textContent = currentPassword;
      strengthBadge.textContent = `Strength: ${res.strength.label} (~${res.strength.entropyBits} bits)`;
    } catch (err) {
      setErrorBanner(errorBanner, err.message);
      currentPassword = '';
      outputBox.textContent = '';
      strengthBadge.textContent = '';
    }
  }

  root.appendChild(
    el('div', { class: 'tool-panel' }, [
      el('div', { class: 'form-group' }, [
        el('label', { for: 'pw-len', class: 'form-label', textContent: 'Password Length (4–128)' }),
        lengthIn
      ]),
      el('div', { class: 'tool-action-bar' }, [
        el('label', { class: 'checkbox-row' }, [chkUpper, el('span', { textContent: 'Uppercase (A-Z)' })]),
        el('label', { class: 'checkbox-row' }, [chkLower, el('span', { textContent: 'Lowercase (a-z)' })]),
        el('label', { class: 'checkbox-row' }, [chkNumbers, el('span', { textContent: 'Numbers (0-9)' })]),
        el('label', { class: 'checkbox-row' }, [chkSymbols, el('span', { textContent: 'Symbols (!@#$...)' })])
      ]),
      errorBanner,
      el('div', { class: 'tool-action-bar' }, [
        el('button', { type: 'button', class: 'btn btn-primary', onClick: run }, 'Generate Password'),
        el('button', {
          type: 'button',
          class: 'btn btn-secondary',
          onClick: () => copyText(currentPassword, 'Password copied')
        }, [icon('Copy', { size: 16 }), 'Copy Password']),
        el('button', {
          type: 'button',
          class: 'btn btn-ghost',
          onClick: () => {
            currentPassword = '';
            outputBox.textContent = '';
            strengthBadge.textContent = '';
            setErrorBanner(errorBanner, '');
          }
        }, [icon('RotateCcw', { size: 16 }), 'Clear'])
      ]),
      el('div', { class: 'tool-result-box' }, [
        strengthBadge,
        outputBox
      ])
    ])
  );

  run();
}
