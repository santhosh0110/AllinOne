import { runRegexTest } from '../../logic/developer.js';
import { mountToolShell, createErrorBanner, setErrorBanner } from '../../components/tool-shell.js';
import { copyText } from '../../utils/clipboard.js';
import { el, clearEl } from '../../utils/dom.js';
import { icon } from '../../utils/icons.js';

export function initTool() {
  mountToolShell('regex-tester', {
    exampleText: 'Pattern \\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}\\b with flag "g" highlights email addresses safely.',
    steps: [
      'Enter a JavaScript regular expression pattern (without surrounding slashes).',
      'Toggle flags such as g (global), i (ignore case), m (multiline).',
      'Enter test text to see match count, positions, and highlighted matches.'
    ]
  });

  const root = document.getElementById('tool-workspace');
  if (!root) return;
  clearEl(root);

  const patternIn = el('input', { id: 'rx-pattern', type: 'text', class: 'input input-mono', value: '\\b\\w{4,}\\b' });
  const flagG = el('input', { type: 'checkbox', checked: true });
  const flagI = el('input', { type: 'checkbox' });
  const flagM = el('input', { type: 'checkbox' });
  const flagS = el('input', { type: 'checkbox' });

  const textIn = el('textarea', {
    id: 'rx-text',
    class: 'textarea textarea-mono',
    placeholder: 'Enter test string...'
  });
  textIn.value = 'EverydayKit helps you format JSON, test regex, and save time every day.';

  const errorBanner = createErrorBanner();
  const warnBanner = el('div', { class: 'alert alert-warning', hidden: true });
  const highlightBox = el('div', { class: 'code-output regex-highlight-box', 'aria-live': 'polite' });
  const summaryEl = el('p', { class: 'form-hint' });
  let matchListText = '';

  function renderHighlighted(text, matches) {
    clearEl(highlightBox);
    if (!text) return;
    let cursor = 0;
    for (const m of matches) {
      if (m.index > cursor) {
        highlightBox.appendChild(document.createTextNode(text.slice(cursor, m.index)));
      }
      if (m.value.length > 0) {
        highlightBox.appendChild(el('mark', { textContent: m.value }));
      }
      cursor = m.index + m.value.length;
    }
    if (cursor < text.length) {
      highlightBox.appendChild(document.createTextNode(text.slice(cursor)));
    }
  }

  function run() {
    setErrorBanner(errorBanner, '');
    warnBanner.hidden = true;
    const flags = `${flagG.checked ? 'g' : ''}${flagI.checked ? 'i' : ''}${flagM.checked ? 'm' : ''}${flagS.checked ? 's' : ''}`;
    try {
      const res = runRegexTest({
        pattern: patternIn.value,
        flags,
        text: textIn.value
      });
      if (res.warning) {
        warnBanner.textContent = res.warning;
        warnBanner.hidden = false;
      }
      renderHighlighted(textIn.value, res.matches);
      summaryEl.textContent = `${res.matches.length} ${res.matches.length === 1 ? 'match' : 'matches'} found${res.truncated ? ' (display capped at 500 matches)' : ''}.`;
      matchListText = res.matches.map((m) => m.value).join('\n');
    } catch (err) {
      setErrorBanner(errorBanner, err.message);
      clearEl(highlightBox);
      summaryEl.textContent = '';
      matchListText = '';
    }
  }

  [patternIn, textIn].forEach((i) => i.addEventListener('input', run));
  [flagG, flagI, flagM, flagS].forEach((c) => c.addEventListener('change', run));

  root.appendChild(
    el('div', { class: 'tool-panel' }, [
      el('div', { class: 'form-group' }, [
        el('label', { for: 'rx-pattern', class: 'form-label', textContent: 'Regular Expression Pattern' }),
        patternIn
      ]),
      el('div', { class: 'tool-action-bar' }, [
        el('span', { class: 'form-hint', textContent: 'Flags:' }),
        el('label', { class: 'checkbox-row' }, [flagG, el('span', { textContent: 'g (global)' })]),
        el('label', { class: 'checkbox-row' }, [flagI, el('span', { textContent: 'i (ignore case)' })]),
        el('label', { class: 'checkbox-row' }, [flagM, el('span', { textContent: 'm (multiline)' })]),
        el('label', { class: 'checkbox-row' }, [flagS, el('span', { textContent: 's (dotAll)' })])
      ]),
      el('div', { class: 'form-group' }, [
        el('label', { for: 'rx-text', class: 'form-label', textContent: 'Test Text (Max 50,000 chars)' }),
        textIn
      ]),
      errorBanner,
      warnBanner,
      el('div', { class: 'tool-action-bar' }, [
        el('button', { type: 'button', class: 'btn btn-primary', onClick: run }, 'Test Regex'),
        el('button', {
          type: 'button',
          class: 'btn btn-secondary',
          onClick: () => copyText(matchListText, 'Matches copied')
        }, [icon('Copy', { size: 15 }), 'Copy Matches']),
        el('button', {
          type: 'button',
          class: 'btn btn-ghost',
          onClick: () => {
            patternIn.value = '';
            textIn.value = '';
            clearEl(highlightBox);
            summaryEl.textContent = '';
            setErrorBanner(errorBanner, '');
          }
        }, [icon('RotateCcw', { size: 15 }), 'Clear'])
      ]),
      summaryEl,
      highlightBox
    ])
  );

  run();
}
