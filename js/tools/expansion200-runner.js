import { mountToolShell, createErrorBanner, setErrorBanner } from '../components/tool-shell.js';
import { copyText, downloadText } from '../utils/clipboard.js';
import { el, clearEl } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { SPECS_A } from './expansion200-specs-a.js';
import { SPECS_B } from './expansion200-specs-b.js';

export const TEXTDEV_200_SPECS = { ...SPECS_A, ...SPECS_B };

/**
 * Shared accessible workspace for documentation, text, developer, spreadsheet,
 * email, web, design, forms & research utilities (Section 12 layout).
 */
export function mountTextDev200Tool(toolId) {
  const spec = TEXTDEV_200_SPECS[toolId];
  if (!spec) return;

  const tool = mountToolShell(toolId, {
    steps: [
      'Edit or paste input fields below.',
      'Click Run / Generate to process locally in your browser.',
      'Copy or download the formatted output cleanly.'
    ]
  });

  const root = document.getElementById('tool-workspace');
  if (!root) return;
  clearEl(root);

  let handoffText = '';
  try {
    if (typeof sessionStorage !== 'undefined') {
      const raw = sessionStorage.getItem('everydaykit_drop_handoff');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.text === 'string') {
          handoffText = parsed.text;
          sessionStorage.removeItem('everydaykit_drop_handoff');
        }
      }
    }
  } catch {}

  const controls = {};
  const formGrid = el('div', { class: 'tool-form-grid' });

  for (const field of spec.fields || []) {
    const id = `td-${toolId}-${field.name}`;
    let ctrl;
    if (field.type === 'select') {
      ctrl = el('select', { id, class: 'select' },
        (field.options || []).map((o) => {
          const val = typeof o === 'object' ? o.value : o;
          const lbl = typeof o === 'object' ? o.label : o;
          return el('option', { value: String(val), selected: String(val) === String(field.defaultValue), textContent: String(lbl) });
        })
      );
    } else if (field.type === 'textarea') {
      ctrl = el('textarea', { id, class: `textarea${field.mono ? ' textarea-mono' : ''}` });
      ctrl.value = handoffText && ['text', 'input', 'raw', 'content', 'markdown', 'html', 'csv', 'json'].includes(field.name)
        ? handoffText
        : (field.defaultValue ?? '');
      if (ctrl.value === handoffText) handoffText = '';
    } else if (field.type === 'checkbox') {
      ctrl = el('input', { id, type: 'checkbox', checked: Boolean(field.defaultValue) });
    } else {
      ctrl = el('input', {
        id,
        type: field.type || 'text',
        step: field.type === 'number' ? 'any' : null,
        class: `input${field.mono ? ' input-mono' : ''}`,
        value: field.defaultValue ?? ''
      });
    }
    controls[field.name] = { def: field, el: ctrl };
    formGrid.appendChild(
      field.type === 'checkbox'
        ? el('div', { class: 'form-group col-span-full' }, el('label', { class: 'checkbox-row' }, [ctrl, el('span', { textContent: field.label })]))
        : el('div', { class: `form-group${field.fullWidth ? ' col-span-full' : ''}` }, [el('label', { for: id, class: 'form-label', textContent: field.label }), ctrl])
    );
  }

  const errorBanner = createErrorBanner();
  const resultHost = el('div', { class: 'tool-result-box', 'aria-live': 'polite' });
  let lastOutput = '';
  let lastDownloadName = '';

  async function runTool(emitAnalytics = true) {
    setErrorBanner(errorBanner, '');
    const vals = {};
    for (const [k, v] of Object.entries(controls)) {
      vals[k] = v.def.type === 'checkbox' ? v.el.checked : v.el.value;
    }
    try {
      const res = await spec.run(vals);
      lastOutput = res.outputText || '';
      lastDownloadName = res.downloadFilename || `${toolId}-output.txt`;

      clearEl(resultHost);
      if (Array.isArray(res.metrics) && res.metrics.length > 0) {
        resultHost.appendChild(
          el('div', { class: 'stat-grid' },
            res.metrics.map((m) =>
              el('div', { class: 'stat-card' }, [
                el('div', { class: 'stat-label', textContent: m.label }),
                el('div', { class: 'stat-value', textContent: String(m.value) })
              ])
            )
          )
        );
      }
      resultHost.appendChild(el('pre', { class: 'code-output', textContent: lastOutput }));

      if (emitAnalytics && tool) {
        window.dispatchEvent(new CustomEvent('everydaykit:analytics-event', {
          detail: { name: 'tool_completed', props: { toolId: tool.id, sectorId: tool.sectorId } }
        }));
      }
    } catch (err) {
      setErrorBanner(errorBanner, err && err.message ? err.message : 'Unable to process input.');
    }
  }

  const dlBtn = el('button', {
    type: 'button',
    class: 'btn btn-secondary btn-sm',
    onClick: () => {
      if (!lastOutput) return;
      downloadText(lastDownloadName || `${toolId}.txt`, lastOutput);
      if (tool) window.dispatchEvent(new CustomEvent('everydaykit:analytics-event', { detail: { name: 'download_completed', props: { toolId: tool.id } } }));
    }
  }, [icon('Download', { size: 15 }), 'Download']);

  root.appendChild(
    el('div', { class: 'tool-panel' }, [
      formGrid,
      el('div', { class: 'tool-action-bar' }, [
        el('button', { type: 'button', class: 'btn btn-primary', onClick: () => runTool(true) }, [icon('Play', { size: 15 }), 'Generate / Process']),
        el('button', { type: 'button', class: 'btn btn-secondary btn-sm', onClick: () => lastOutput && copyText(lastOutput) }, [icon('Copy', { size: 15 }), 'Copy Output']),
        dlBtn,
        el('button', {
          type: 'button',
          class: 'btn btn-ghost btn-sm',
          onClick: () => {
            for (const entry of Object.values(controls)) {
              if (entry.def.type === 'checkbox') entry.el.checked = Boolean(entry.def.defaultValue);
              else entry.el.value = entry.def.defaultValue ?? '';
            }
            runTool(false);
          }
        }, [icon('RotateCcw', { size: 15 }), 'Reset'])
      ]),
      errorBanner,
      resultHost
    ])
  );

  runTool(false);
}
