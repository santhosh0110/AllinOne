import { unixToDate, dateToUnix } from '../../logic/developer.js';
import { mountToolShell, createErrorBanner, setErrorBanner } from '../../components/tool-shell.js';
import { copyText } from '../../utils/clipboard.js';
import { el, clearEl } from '../../utils/dom.js';
import { icon } from '../../utils/icons.js';

export function initTool() {
  mountToolShell('timestamp-converter', {
    exampleText: 'Unix timestamp 1704067200 (seconds) = 2024-01-01T00:00:00.000Z in UTC.',
    steps: [
      'Convert Unix seconds or milliseconds into UTC and Local time.',
      'Or pick a date & time to generate Unix seconds and milliseconds.',
      'Use "Now" to populate the current timestamp immediately.'
    ]
  });

  const root = document.getElementById('tool-workspace');
  if (!root) return;
  clearEl(root);

  const unixIn = el('input', { id: 'ts-unix', type: 'number', step: '1', class: 'input input-mono', value: String(Math.floor(Date.now() / 1000)) });
  const unitSel = el('select', { id: 'ts-unit', class: 'select' }, [
    el('option', { value: 'seconds', textContent: 'Seconds (10 digits)' }),
    el('option', { value: 'ms', textContent: 'Milliseconds (13 digits)' })
  ]);
  const dateIn = el('input', { id: 'ts-date', type: 'datetime-local', class: 'input' });
  const errorBanner = createErrorBanner();
  const resultBox = el('div', { class: 'stat-grid', 'aria-live': 'polite' });
  let copyIso = '';

  function showResult(res) {
    copyIso = `${res.isoUtc} | Seconds: ${res.seconds} | MS: ${res.milliseconds}`;
    clearEl(resultBox);
    [
      { label: 'Unix Seconds', val: String(res.seconds) },
      { label: 'Unix Milliseconds', val: String(res.milliseconds) },
      { label: 'UTC (ISO 8601)', val: res.isoUtc },
      { label: 'Local Time', val: res.localString }
    ].forEach((item) => {
      resultBox.appendChild(
        el('div', { class: 'stat-card' }, [
          el('div', { class: 'stat-label', textContent: item.label }),
          el('div', { class: 'stat-value', textContent: item.val })
        ])
      );
    });
  }

  function convertFromUnix() {
    setErrorBanner(errorBanner, '');
    try {
      const res = unixToDate(unixIn.value, unitSel.value);
      showResult(res);
    } catch (err) {
      setErrorBanner(errorBanner, err.message);
    }
  }

  function convertFromDate() {
    setErrorBanner(errorBanner, '');
    try {
      const res = dateToUnix(dateIn.value);
      unixIn.value = unitSel.value === 'ms' ? String(res.milliseconds) : String(res.seconds);
      showResult(res);
    } catch (err) {
      setErrorBanner(errorBanner, err.message);
    }
  }

  root.appendChild(
    el('div', { class: 'tool-panel' }, [
      el('div', { class: 'tool-form-grid' }, [
        el('div', { class: 'form-group' }, [
          el('label', { for: 'ts-unix', class: 'form-label', textContent: 'Unix Timestamp' }),
          unixIn
        ]),
        el('div', { class: 'form-group' }, [
          el('label', { for: 'ts-unit', class: 'form-label', textContent: 'Unit' }),
          unitSel
        ])
      ]),
      el('div', { class: 'tool-action-bar' }, [
        el('button', { type: 'button', class: 'btn btn-primary', onClick: convertFromUnix }, 'Timestamp -> Date'),
        el('button', {
          type: 'button',
          class: 'btn btn-secondary',
          onClick: () => {
            const now = Date.now();
            unixIn.value = unitSel.value === 'ms' ? String(now) : String(Math.floor(now / 1000));
            convertFromUnix();
          }
        }, 'Use Current Time')
      ]),
      el('div', { class: 'form-group' }, [
        el('label', { for: 'ts-date', class: 'form-label', textContent: 'Or Pick Local Date & Time' }),
        dateIn
      ]),
      errorBanner,
      el('div', { class: 'tool-action-bar' }, [
        el('button', { type: 'button', class: 'btn btn-primary', onClick: convertFromDate }, 'Date -> Timestamp'),
        el('button', {
          type: 'button',
          class: 'btn btn-secondary',
          onClick: () => copyText(copyIso, 'Timestamp info copied')
        }, [icon('Copy', { size: 15 }), 'Copy']),
        el('button', {
          type: 'button',
          class: 'btn btn-ghost',
          onClick: () => {
            unixIn.value = '';
            dateIn.value = '';
            clearEl(resultBox);
            setErrorBanner(errorBanner, '');
          }
        }, [icon('RotateCcw', { size: 15 }), 'Clear'])
      ]),
      el('div', { class: 'tool-result-box' }, resultBox)
    ])
  );

  convertFromUnix();
}
