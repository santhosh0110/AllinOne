import { generatePassword, generatePassphrase } from '../../logic/generators.js';
import { mountToolShell, createErrorBanner, setErrorBanner } from '../../components/tool-shell.js';
import { copyText } from '../../utils/clipboard.js';
import { el, clearEl } from '../../utils/dom.js';
import { icon } from '../../utils/icons.js';

export function initTool() {
  mountToolShell('password-generator', {
    exampleText: 'Generate 16+ char random passwords or 5-word Diceware passphrases via crypto.getRandomValues() with instant batch copy.',
    steps: [
      'Choose Random Characters (4–128 chars) or Readable Passphrase (3–10 words).',
      'Customize character classes, exclude ambiguous characters (0/O/l/1/I), and set batch count.',
      'Click Generate and copy individual passwords or the full batch. Nothing leaves your browser.'
    ]
  });

  const root = document.getElementById('tool-workspace');
  if (!root) return;
  clearEl(root);

  const modeSel = el('select', { id: 'pw-mode', class: 'select' }, [
    el('option', { value: 'chars', selected: true, textContent: 'Random Characters' }),
    el('option', { value: 'passphrase', textContent: 'Readable Passphrase (Diceware)' })
  ]);
  const lengthIn = el('input', { id: 'pw-len', type: 'number', min: '4', max: '128', value: '16', class: 'input' });
  const batchIn = el('input', { id: 'pw-batch', type: 'number', min: '1', max: '10', value: '3', class: 'input' });
  const wordCountIn = el('input', { id: 'pw-words', type: 'number', min: '3', max: '10', value: '5', class: 'input' });
  const sepSel = el('select', { id: 'pw-sep', class: 'select' }, [
    el('option', { value: '-', selected: true, textContent: 'Hyphen (-)' }),
    el('option', { value: '_', textContent: 'Underscore (_)' }),
    el('option', { value: '.', textContent: 'Dot (.)' }),
    el('option', { value: ' ', textContent: 'Space ( )' })
  ]);

  const chkUpper = el('input', { type: 'checkbox', checked: true });
  const chkLower = el('input', { type: 'checkbox', checked: true });
  const chkNumbers = el('input', { type: 'checkbox', checked: true });
  const chkSymbols = el('input', { type: 'checkbox', checked: true });
  const chkNoAmbiguous = el('input', { type: 'checkbox' });
  const chkCapWords = el('input', { type: 'checkbox', checked: true });
  const chkPhraseNum = el('input', { type: 'checkbox', checked: true });

  const charsGroup = el('div', { class: 'tool-panel' }, [
    el('div', { class: 'tool-form-grid' }, [
      el('div', { class: 'form-group' }, [
        el('label', { for: 'pw-len', class: 'form-label', textContent: 'Password Length (4–128)' }),
        lengthIn
      ]),
      el('div', { class: 'form-group' }, [
        el('label', { for: 'pw-batch', class: 'form-label', textContent: 'Batch Count (1–10)' }),
        batchIn
      ])
    ]),
    el('div', { class: 'tool-action-bar' }, [
      el('label', { class: 'checkbox-row' }, [chkUpper, el('span', { textContent: 'Uppercase (A-Z)' })]),
      el('label', { class: 'checkbox-row' }, [chkLower, el('span', { textContent: 'Lowercase (a-z)' })]),
      el('label', { class: 'checkbox-row' }, [chkNumbers, el('span', { textContent: 'Numbers (0-9)' })]),
      el('label', { class: 'checkbox-row' }, [chkSymbols, el('span', { textContent: 'Symbols (!@#$...)' })]),
      el('label', { class: 'checkbox-row' }, [chkNoAmbiguous, el('span', { textContent: 'Exclude Ambiguous (0/O/1/l/I)' })])
    ])
  ]);

  const phraseGroup = el('div', { class: 'tool-panel', hidden: true }, [
    el('div', { class: 'tool-form-grid tool-form-grid--3' }, [
      el('div', { class: 'form-group' }, [
        el('label', { for: 'pw-words', class: 'form-label', textContent: 'Words (3–10)' }),
        wordCountIn
      ]),
      el('div', { class: 'form-group' }, [
        el('label', { for: 'pw-sep', class: 'form-label', textContent: 'Word Separator' }),
        sepSel
      ]),
      el('div', { class: 'form-group' }, [
        el('label', { for: 'pw-batch-p', class: 'form-label', textContent: 'Generate Count' }),
        el('span', { id: 'pw-batch-p', class: 'form-hint', textContent: 'Uses Batch Count above' })
      ])
    ]),
    el('div', { class: 'tool-action-bar' }, [
      el('label', { class: 'checkbox-row' }, [chkCapWords, el('span', { textContent: 'Capitalize Words' })]),
      el('label', { class: 'checkbox-row' }, [chkPhraseNum, el('span', { textContent: 'Include 2-Digit Number' })])
    ])
  ]);

  const errorBanner = createErrorBanner();
  const outputBox = el('div', { class: 'code-output', 'aria-live': 'polite' }, '');
  const strengthBadge = el('span', { class: 'badge' }, '');
  let currentPassword = '';

  function syncMode() {
    const isPhrase = modeSel.value === 'passphrase';
    charsGroup.hidden = isPhrase;
    phraseGroup.hidden = !isPhrase;
    run();
  }

  function run() {
    setErrorBanner(errorBanner, '');
    try {
      const count = Math.max(1, Math.min(10, Math.floor(Number(batchIn.value) || 1)));
      const items = [];
      let firstStrength = null;
      for (let i = 0; i < count; i++) {
        const res = modeSel.value === 'passphrase'
          ? generatePassphrase({
              wordCount: wordCountIn.value,
              separator: sepSel.value,
              capitalize: chkCapWords.checked,
              includeNumber: chkPhraseNum.checked
            })
          : generatePassword({
              length: lengthIn.value,
              upper: chkUpper.checked,
              lower: chkLower.checked,
              numbers: chkNumbers.checked,
              symbols: chkSymbols.checked,
              excludeAmbiguous: chkNoAmbiguous.checked
            });
        if (!firstStrength) firstStrength = res.strength;
        items.push(res.password);
      }
      currentPassword = items.join('\n');
      outputBox.textContent = currentPassword;
      strengthBadge.textContent = `Strength: ${firstStrength.label} (~${firstStrength.entropyBits} bits · Crack time: ${firstStrength.crackTime})`;
    } catch (err) {
      setErrorBanner(errorBanner, err.message);
      currentPassword = '';
      outputBox.textContent = '';
      strengthBadge.textContent = '';
    }
  }

  modeSel.addEventListener('change', syncMode);

  root.appendChild(
    el('div', { class: 'tool-panel' }, [
      el('div', { class: 'form-group' }, [
        el('label', { for: 'pw-mode', class: 'form-label', textContent: 'Generation Mode' }),
        modeSel
      ]),
      charsGroup,
      phraseGroup,
      errorBanner,
      el('div', { class: 'tool-action-bar' }, [
        el('button', { type: 'button', class: 'btn btn-primary', onClick: run }, 'Generate'),
        el('button', {
          type: 'button',
          class: 'btn btn-secondary',
          onClick: () => copyText(currentPassword.split('\n')[0] || '', 'Primary password copied')
        }, [icon('Copy', { size: 16 }), 'Copy First']),
        el('button', {
          type: 'button',
          class: 'btn btn-secondary',
          onClick: () => copyText(currentPassword, 'All generated passwords copied')
        }, [icon('Copy', { size: 16 }), 'Copy All']),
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
