import { el, clearEl } from '../../js/utils/dom.js';
import { icon } from '../../js/utils/icons.js';

const ALLOWED_IMAGE_MIMES = new Set(['image/png', 'image/jpeg', 'image/webp']);
const MAX_LOGO_BYTES = 512 * 1024; // 512 KB

/**
 * Dynamic Schema-Driven Form Builder supporting:
 * text, number, date, email, tel, select, radio, checkbox, textarea,
 * file, logo upload, conditional visibility, and repeating row tables.
 */
export function mountDynamicForm(container, schema, state, { onChange, onError } = {}) {
  clearEl(container);
  const conditionalWrappers = [];

  function syncConditionalVisibility() {
    for (const item of conditionalWrappers) {
      item.node.hidden = !item.visibleWhen(state);
    }
  }

  function notifyChange() {
    syncConditionalVisibility();
    if (typeof onChange === 'function') onChange(state);
  }

  for (const section of schema.sections || []) {
    const sectionBox = el('section', { class: 'doc-form-section card' });
    if (typeof section.visibleWhen === 'function') {
      conditionalWrappers.push({ node: sectionBox, visibleWhen: section.visibleWhen });
    }

    sectionBox.appendChild(
      el('div', { class: 'doc-form-section-head' }, [
        el('h2', { class: 'doc-form-section-title', textContent: section.title }),
        section.subtitle ? el('p', { class: 'form-hint', textContent: section.subtitle }) : null
      ])
    );

    if (section.type === 'repeater') {
      const rowsHost = el('div', { class: 'doc-repeater-list' });

      function renderRows() {
        clearEl(rowsHost);
        const rows = Array.isArray(state[section.name]) ? state[section.name] : [];
        rows.forEach((row, rowIdx) => {
          const rowCard = el('div', { class: 'doc-repeater-row' });
          const rowHeader = el('div', { class: 'doc-repeater-row-head' }, [
            el('span', { class: 'badge', textContent: `${section.rowLabel || 'Item'} #${rowIdx + 1}` }),
            el('button', {
              type: 'button',
              class: 'btn btn-ghost btn-sm',
              disabled: rows.length <= (section.minRows || 0),
              'aria-label': `Remove ${section.rowLabel || 'item'} ${rowIdx + 1}`,
              onClick: () => {
                state[section.name] = rows.filter((_, i) => i !== rowIdx);
                renderRows();
                notifyChange();
              }
            }, [icon('Trash2', { size: 15 }), 'Remove'])
          ]);

          const rowGrid = el('div', { class: 'tool-form-grid' });
          for (const col of section.columns || []) {
            const colId = `doc-${section.name}-${rowIdx}-${col.name}`;
            let ctrl;
            if (col.type === 'select') {
              ctrl = el('select', { id: colId, class: 'select' },
                (col.options || []).map((opt) => {
                  const val = typeof opt === 'object' ? opt.value : opt;
                  const lbl = typeof opt === 'object' ? opt.label : opt;
                  return el('option', { value: String(val), selected: String(val) === String(row[col.name] ?? ''), textContent: String(lbl) });
                })
              );
              ctrl.addEventListener('change', () => {
                row[col.name] = ctrl.value;
                notifyChange();
              });
            } else {
              ctrl = el('input', {
                id: colId,
                type: col.type || 'text',
                step: col.step ?? (col.type === 'number' ? 'any' : null),
                min: col.min ?? null,
                max: col.max ?? null,
                class: 'input',
                placeholder: col.placeholder || '',
                value: row[col.name] !== undefined && row[col.name] !== null ? String(row[col.name]) : ''
              });
              ctrl.addEventListener('input', () => {
                row[col.name] = col.type === 'number' ? ctrl.value : ctrl.value;
                notifyChange();
              });
            }

            rowGrid.appendChild(
              el('div', { class: `form-group${col.fullWidth ? ' col-span-full' : ''}` }, [
                el('label', { for: colId, class: 'form-label' }, [
                  col.label,
                  col.required ? el('span', { class: 'doc-req-star', textContent: ' *' }) : null
                ]),
                ctrl
              ])
            );
          }

          rowCard.append(rowHeader, rowGrid);
          rowsHost.appendChild(rowCard);
        });
      }

      const addBtn = el('button', {
        type: 'button',
        class: 'btn btn-secondary btn-sm',
        onClick: () => {
          const rows = Array.isArray(state[section.name]) ? state[section.name] : [];
          const emptyRow = typeof section.createEmptyRow === 'function' ? section.createEmptyRow() : {};
          state[section.name] = [...rows, emptyRow];
          renderRows();
          notifyChange();
        }
      }, [icon('Plus', { size: 15 }), section.addLabel || 'Add Row']);

      renderRows();
      sectionBox.append(rowsHost, el('div', { class: 'mt-3' }, addBtn));
      container.appendChild(sectionBox);
      continue;
    }

    const grid = el('div', { class: 'tool-form-grid' });

    for (const field of section.fields || []) {
      const fieldId = `doc-f-${field.name}`;
      const wrap = el('div', { class: `form-group${field.fullWidth ? ' col-span-full' : ''}` });
      if (typeof field.visibleWhen === 'function') {
        conditionalWrappers.push({ node: wrap, visibleWhen: field.visibleWhen });
      }

      if (field.type === 'checkbox') {
        const chk = el('input', {
          id: fieldId,
          type: 'checkbox',
          checked: Boolean(state[field.name])
        });
        chk.addEventListener('change', () => {
          state[field.name] = chk.checked;
          notifyChange();
        });
        wrap.appendChild(
          el('label', { class: 'checkbox-row' }, [chk, el('span', { textContent: field.label })])
        );
      } else if (field.type === 'radio') {
        wrap.appendChild(el('span', { class: 'form-label', textContent: field.label }));
        const radioRow = el('div', { class: 'tool-action-bar' });
        for (const opt of field.options || []) {
          const val = typeof opt === 'object' ? opt.value : opt;
          const lbl = typeof opt === 'object' ? opt.label : opt;
          const rad = el('input', {
            type: 'radio',
            name: fieldId,
            value: String(val),
            checked: String(state[field.name]) === String(val)
          });
          rad.addEventListener('change', () => {
            if (rad.checked) {
              state[field.name] = String(val);
              notifyChange();
            }
          });
          radioRow.appendChild(el('label', { class: 'checkbox-row' }, [rad, el('span', { textContent: String(lbl) })]));
        }
        wrap.appendChild(radioRow);
      } else if (field.type === 'select') {
        const sel = el('select', { id: fieldId, class: 'select' },
          (field.options || []).map((opt) => {
            const val = typeof opt === 'object' ? opt.value : opt;
            const lbl = typeof opt === 'object' ? opt.label : opt;
            return el('option', {
              value: String(val),
              selected: String(val) === String(state[field.name] ?? ''),
              textContent: String(lbl)
            });
          })
        );
        sel.addEventListener('change', () => {
          state[field.name] = sel.value;
          notifyChange();
        });
        wrap.append(
          el('label', { for: fieldId, class: 'form-label' }, [
            field.label,
            field.required ? el('span', { class: 'doc-req-star', textContent: ' *' }) : null
          ]),
          sel
        );
      } else if (field.type === 'textarea') {
        const area = el('textarea', {
          id: fieldId,
          class: 'textarea',
          placeholder: field.placeholder || ''
        });
        area.value = state[field.name] ?? '';
        area.addEventListener('input', () => {
          state[field.name] = area.value;
          notifyChange();
        });
        wrap.append(
          el('label', { for: fieldId, class: 'form-label' }, [
            field.label,
            field.required ? el('span', { class: 'doc-req-star', textContent: ' *' }) : null
          ]),
          area
        );
      } else if (field.type === 'logo' || field.type === 'file') {
        const isLogo = field.type === 'logo';
        const fileIn = el('input', {
          id: fieldId,
          type: 'file',
          class: 'input',
          accept: isLogo ? 'image/png,image/jpeg,image/webp' : (field.accept || '*/*')
        });
        const fileStatus = el('span', { class: 'form-hint' },
          state[field.name] ? (isLogo ? 'Logo loaded' : `Attached: ${state[field.name]}`) : (isLogo ? 'PNG, JPG, or WebP (max 512 KB)' : 'Optional reference file')
        );
        const clearFileBtn = el('button', {
          type: 'button',
          class: 'btn btn-ghost btn-sm',
          hidden: !state[field.name],
          textContent: 'Remove',
          onClick: () => {
            state[field.name] = '';
            fileIn.value = '';
            clearFileBtn.hidden = true;
            fileStatus.textContent = isLogo ? 'No logo selected' : 'No file attached';
            notifyChange();
          }
        });

        fileIn.addEventListener('change', () => {
          const f = fileIn.files && fileIn.files[0];
          if (!f) return;
          if (isLogo) {
            if (!ALLOWED_IMAGE_MIMES.has(f.type)) {
              if (typeof onError === 'function') onError('Logo must be a PNG, JPEG, or WebP image.');
              fileIn.value = '';
              return;
            }
            if (f.size > MAX_LOGO_BYTES) {
              if (typeof onError === 'function') onError('Logo image must be 512 KB or smaller.');
              fileIn.value = '';
              return;
            }
            const reader = new FileReader();
            reader.onload = () => {
              state[field.name] = String(reader.result || '');
              clearFileBtn.hidden = false;
              fileStatus.textContent = `Loaded: ${f.name}`;
              notifyChange();
            };
            reader.readAsDataURL(f);
          } else {
            state[field.name] = `${f.name} (${Math.max(1, Math.round(f.size / 1024))} KB)`;
            clearFileBtn.hidden = false;
            fileStatus.textContent = `Attached: ${state[field.name]}`;
            notifyChange();
          }
        });

        wrap.append(
          el('label', { for: fieldId, class: 'form-label', textContent: field.label }),
          fileIn,
          el('div', { class: 'tool-action-bar' }, [fileStatus, clearFileBtn])
        );
      } else {
        const inp = el('input', {
          id: fieldId,
          type: field.type || 'text',
          step: field.step ?? (field.type === 'number' ? 'any' : null),
          min: field.min ?? null,
          max: field.max ?? null,
          class: `input${field.mono ? ' input-mono' : ''}`,
          placeholder: field.placeholder || '',
          value: state[field.name] !== undefined && state[field.name] !== null ? String(state[field.name]) : ''
        });
        inp.addEventListener('input', () => {
          state[field.name] = inp.value;
          notifyChange();
        });
        wrap.append(
          el('label', { for: fieldId, class: 'form-label' }, [
            field.label,
            field.required ? el('span', { class: 'doc-req-star', textContent: ' *' }) : null
          ]),
          inp
        );
      }

      if (field.hint) {
        wrap.appendChild(el('span', { class: 'form-hint', textContent: field.hint }));
      }
      grid.appendChild(wrap);
    }

    sectionBox.appendChild(grid);
    container.appendChild(sectionBox);
  }

  syncConditionalVisibility();
}
