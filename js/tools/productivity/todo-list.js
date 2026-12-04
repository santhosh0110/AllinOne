import { SITE_CONFIG } from '../../../config/site-config.js';
import { safeStorage } from '../../storage.js';
import {
  createTodoItem,
  toggleTodoItem,
  editTodoItem,
  deleteTodoItem,
  clearCompletedTodos
} from '../../logic/productivity.js';
import { mountToolShell, createErrorBanner, setErrorBanner } from '../../components/tool-shell.js';
import { copyText, downloadText } from '../../utils/clipboard.js';
import { el, clearEl, showToast } from '../../utils/dom.js';
import { icon } from '../../utils/icons.js';

const STORAGE_KEY = SITE_CONFIG.storageKeys.todos;

export function initTool() {
  mountToolShell('todo-list', {
    exampleText: 'Add "Review monthly budget", click the checkbox to complete it, or click Edit to rename.',
    steps: [
      'Type a task and press Enter or click Add Task.',
      'Check tasks to mark them complete, or click Edit / Delete on any item.',
      'Your tasks are saved locally in browser storage and never transmitted anywhere.'
    ]
  });

  const root = document.getElementById('tool-workspace');
  if (!root) return;
  clearEl(root);

  let todos = safeStorage.getJSON(STORAGE_KEY, []);
  if (!Array.isArray(todos)) todos = [];

  const taskInput = el('input', {
    id: 'todo-input',
    type: 'text',
    class: 'input',
    placeholder: 'Add a new task...',
    'aria-label': 'New task description'
  });
  const errorBanner = createErrorBanner();
  const listHost = el('ul', { class: 'item-list', 'aria-live': 'polite' });
  const summaryEl = el('p', { class: 'form-hint' });

  function saveAndRender() {
    const res = safeStorage.setJSON(STORAGE_KEY, todos);
    if (!res.ok && res.error) {
      setErrorBanner(errorBanner, res.error);
    }
    render();
  }

  function addTask() {
    setErrorBanner(errorBanner, '');
    try {
      const item = createTodoItem(taskInput.value);
      todos = [item, ...todos];
      taskInput.value = '';
      saveAndRender();
      taskInput.focus();
    } catch (err) {
      setErrorBanner(errorBanner, err.message);
    }
  }

  function render() {
    clearEl(listHost);
    const doneCount = todos.filter((t) => t.completed).length;
    summaryEl.textContent = `${todos.length} ${todos.length === 1 ? 'task' : 'tasks'} total · ${doneCount} completed`;

    if (todos.length === 0) {
      listHost.appendChild(
        el('li', { class: 'empty-state' }, [
          el('div', { class: 'empty-state-title', textContent: 'No tasks yet' }),
          el('p', { class: 'form-hint', textContent: 'Add your first task above to get started.' })
        ])
      );
      return;
    }

    todos.forEach((item) => {
      const chk = el('input', {
        type: 'checkbox',
        checked: item.completed,
        'aria-label': `Mark "${item.text}" as ${item.completed ? 'incomplete' : 'complete'}`,
        onChange: () => {
          todos = toggleTodoItem(todos, item.id);
          saveAndRender();
        }
      });

      const textSpan = el('span', { class: 'item-text', textContent: item.text });

      const editBtn = el('button', {
        type: 'button',
        class: 'btn btn-ghost btn-sm',
        'aria-label': `Edit "${item.text}"`,
        onClick: () => {
          const editField = el('input', {
            type: 'text',
            class: 'input',
            value: item.text,
            'aria-label': 'Edit task text'
          });
          const saveEditBtn = el('button', {
            type: 'button',
            class: 'btn btn-primary btn-sm',
            textContent: 'Save',
            onClick: () => {
              try {
                todos = editTodoItem(todos, item.id, editField.value);
                setErrorBanner(errorBanner, '');
                saveAndRender();
              } catch (err) {
                setErrorBanner(errorBanner, err.message);
              }
            }
          });
          const cancelBtn = el('button', {
            type: 'button',
            class: 'btn btn-ghost btn-sm',
            textContent: 'Cancel',
            onClick: render
          });
          clearEl(row);
          row.append(editField, saveEditBtn, cancelBtn);
          editField.focus();
          editField.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') saveEditBtn.click();
            if (e.key === 'Escape') render();
          });
        }
      }, [icon('Edit3', { size: 15 }), 'Edit']);

      const delBtn = el('button', {
        type: 'button',
        class: 'btn btn-ghost btn-sm',
        'aria-label': `Delete "${item.text}"`,
        onClick: () => {
          todos = deleteTodoItem(todos, item.id);
          saveAndRender();
        }
      }, [icon('Trash2', { size: 15 }), 'Delete']);

      const row = el('li', {
        class: `item-row${item.completed ? ' item-row--done' : ''}`
      }, [
        el('label', { class: 'checkbox-row' }, [chk, textSpan]),
        el('div', { class: 'tool-action-bar' }, [editBtn, delBtn])
      ]);

      listHost.appendChild(row);
    });
  }

  taskInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTask();
    }
  });

  root.appendChild(
    el('div', { class: 'tool-panel' }, [
      el('div', { class: 'form-group' }, [
        el('label', { for: 'todo-input', class: 'form-label', textContent: 'New Task' }),
        el('div', { class: 'tool-action-bar' }, [
          taskInput,
          el('button', { type: 'button', class: 'btn btn-primary', onClick: addTask }, [icon('Plus', { size: 16 }), 'Add Task'])
        ])
      ]),
      errorBanner,
      el('div', { class: 'tool-action-bar' }, [
        summaryEl,
        el('button', {
          type: 'button',
          class: 'btn btn-secondary btn-sm',
          onClick: () => {
            todos = clearCompletedTodos(todos);
            saveAndRender();
            showToast('Cleared completed tasks');
          }
        }, 'Clear Completed'),
        el('button', {
          type: 'button',
          class: 'btn btn-secondary btn-sm',
          onClick: () => copyText(todos.map((t) => `${t.completed ? '[x]' : '[ ]'} ${t.text}`).join('\n'), 'Task list copied')
        }, [icon('Copy', { size: 15 }), 'Copy List']),
        el('button', {
          type: 'button',
          class: 'btn btn-secondary btn-sm',
          onClick: () => {
            if (todos.length) {
              downloadText('todo-list.txt', todos.map((t) => `${t.completed ? '[x]' : '[ ]'} ${t.text}`).join('\n'));
            }
          }
        }, [icon('Download', { size: 15 }), 'Download']),
        el('button', {
          type: 'button',
          class: 'btn btn-danger btn-sm',
          onClick: () => {
            todos = [];
            saveAndRender();
          }
        }, [icon('Trash2', { size: 15 }), 'Clear All'])
      ]),
      listHost
    ])
  );

  render();
}
