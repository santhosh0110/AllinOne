import { mountToolShell, createErrorBanner, setErrorBanner } from '../components/tool-shell.js';
import { copyText, downloadText } from '../utils/clipboard.js';
import { t } from '../i18n/i18n.js';
import { el, clearEl } from '../utils/dom.js';
import { icon } from '../utils/icons.js';

/**
 * Shared accessible workspace builder for expansion tools.
 * Binds typed input fields to a tool's pure logic function, handles validation,
 * Copy Result, Reset, optional Download, and emits safe Plausible completion events.
 */
export function mountExpansionTool(toolId, spec) {
  const tool = mountToolShell(toolId, {
    exampleText: spec.exampleText || '',
    steps: spec.steps || [],
    disclaimer: spec.disclaimer || ''
  });

  const root = document.getElementById('tool-workspace');
  if (!root) return;
  clearEl(root);

  const controls = {};
  const formGrid = el('div', { class: 'tool-form-grid' });

  for (const field of spec.fields || []) {
    const inputId = `exp-${toolId}-${field.name}`;
    let control;

    if (field.type === 'select') {
      control = el('select', { id: inputId, class: 'select' },
        (field.options || []).map((opt) => {
          const val = typeof opt === 'object' ? opt.value : opt;
          const lbl = typeof opt === 'object' ? opt.label : opt;
          return el('option', {
            value: String(val),
            selected: String(val) === String(field.defaultValue),
            textContent: String(lbl)
          });
        })
      );
    } else if (field.type === 'textarea') {
      control = el('textarea', {
        id: inputId,
        class: `textarea${field.mono ? ' textarea-mono' : ''}`,
        placeholder: field.placeholder || ''
      });
      control.value = field.defaultValue ?? '';
    } else if (field.type === 'checkbox') {
      control = el('input', {
        id: inputId,
        type: 'checkbox',
        checked: Boolean(field.defaultValue)
      });
    } else {
      control = el('input', {
        id: inputId,
        type: field.type || 'number',
        step: field.step ?? (field.type === 'number' || !field.type ? 'any' : null),
        min: field.min ?? null,
        max: field.max ?? null,
        class: `input${field.mono ? ' input-mono' : ''}`,
        placeholder: field.placeholder || '',
        value: field.defaultValue !== undefined && field.defaultValue !== null ? String(field.defaultValue) : ''
      });
    }

    controls[field.name] = { def: field, el: control };

    if (field.type === 'checkbox') {
      formGrid.appendChild(
        el('div', { class: 'form-group col-span-full' }, [
          el('label', { class: 'checkbox-row' }, [
            control,
            el('span', { textContent: field.label })
          ])
        ])
      );
    } else {
      formGrid.appendChild(
        el('div', { class: `form-group${field.fullWidth ? ' col-span-full' : ''}` }, [
          el('label', { for: inputId, class: 'form-label', textContent: field.label }),
          control,
          field.hint ? el('span', { class: 'form-hint', textContent: field.hint }) : null
        ])
      );
    }
  }

  const errorBanner = createErrorBanner();
  const resultHost = el('div', { class: 'tool-result-box', 'aria-live': 'polite' });
  let lastCopyText = '';
  let lastDownloadText = '';

  function readValues() {
    const values = {};
    for (const [name, entry] of Object.entries(controls)) {
      values[name] = entry.def.type === 'checkbox' ? entry.el.checked : entry.el.value;
    }
    return values;
  }

  function renderResult(res, emitAnalytics = true) {
    clearEl(resultHost);
    if (!res) return;

    if (Array.isArray(res.stats) && res.stats.length > 0) {
      const grid = el('div', { class: 'stat-grid' },
        res.stats.map((s) =>
          el('div', { class: 'stat-card' }, [
            el('div', { class: 'stat-label', textContent: s.label }),
            el('div', { class: 'stat-value', textContent: String(s.value) })
          ])
        )
      );
      resultHost.appendChild(grid);
    }

    if (res.outputText) {
      resultHost.appendChild(
        el('pre', { class: 'code-output', textContent: res.outputText })
      );
    }

    if (Array.isArray(res.rows) && res.rows.length > 0 && Array.isArray(res.columns)) {
      resultHost.appendChild(
        el('div', { class: 'table-wrap' }, [
          el('table', { class: 'data-table' }, [
            el('thead', {}, el('tr', {}, res.columns.map((c) => el('th', { textContent: c })))),
            el('tbody', {}, res.rows.map((r) => el('tr', {}, r.map((cell) => el('td', { textContent: String(cell) })))))
          ])
        ])
      );
    }

    if (res.note) {
      resultHost.appendChild(el('p', { class: 'form-hint', textContent: res.note }));
    }

    lastCopyText =
      res.copyText ||
      res.outputText ||
      (Array.isArray(res.stats) ? res.stats.map((s) => `${s.label}: ${s.value}`).join(' | ') : '');
    lastDownloadText = res.downloadText || lastCopyText;

    if (emitAnalytics && tool) {
      window.dispatchEvent(new CustomEvent('everydaykit:analytics-event', {
        detail: {
          name: 'tool_completed',
          props: { toolId: tool.id, sectorId: tool.sectorId, subcategoryId: tool.subcategoryId }
        }
      }));
    }
  }

  async function execute(emitAnalytics = true) {
    setErrorBanner(errorBanner, '');
    try {
      const res = await spec.run(readValues());
      renderResult(res, emitAnalytics);
    } catch (err) {
      setErrorBanner(errorBanner, err.message || 'Please check your input values.');
      clearEl(resultHost);
      lastCopyText = '';
      lastDownloadText = '';
    }
  }

  function resetFields() {
    for (const entry of Object.values(controls)) {
      if (entry.def.type === 'checkbox') {
        entry.el.checked = Boolean(entry.def.defaultValue);
      } else {
        entry.el.value = entry.def.defaultValue !== undefined && entry.def.defaultValue !== null
          ? String(entry.def.defaultValue)
          : '';
      }
    }
    execute(false);
  }

  for (const entry of Object.values(controls)) {
    const evtName = entry.def.type === 'select' || entry.def.type === 'checkbox' ? 'change' : 'input';
    entry.el.addEventListener(evtName, () => {
      if (spec.autoRun !== false) execute(false);
    });
  }

  const actionBar = el('div', { class: 'tool-action-bar' }, [
    el('button', {
      type: 'button',
      class: 'btn btn-primary',
      onClick: () => execute(true)
    }, spec.actionLabel || t('toolRunBtn')),
    el('button', {
      type: 'button',
      class: 'btn btn-secondary',
      onClick: () => copyText(lastCopyText, t('toolCopyBtn'))
    }, [icon('Copy', { size: 16 }), el('span', { textContent: t('toolCopyBtn') })]),
    spec.downloadFilename
      ? el('button', {
          type: 'button',
          class: 'btn btn-secondary',
          onClick: () => {
            if (lastDownloadText) downloadText(spec.downloadFilename, lastDownloadText);
          }
        }, [icon('Download', { size: 16 }), el('span', { textContent: t('toolDownloadBtn') })])
      : null,
    el('button', {
      type: 'button',
      class: 'btn btn-ghost',
      onClick: resetFields
    }, [icon('RotateCcw', { size: 16 }), el('span', { textContent: t('toolResetBtn') })])
  ]);

  root.appendChild(
    el('div', { class: 'tool-panel' }, [
      formGrid,
      errorBanner,
      actionBar,
      resultHost
    ])
  );

  execute(false);
}
