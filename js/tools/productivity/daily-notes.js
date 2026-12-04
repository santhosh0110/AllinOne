import { SITE_CONFIG } from '../../../config/site-config.js';
import { safeStorage } from '../../storage.js';
import { createNote, updateNote, deleteNote } from '../../logic/productivity.js';
import { mountToolShell, createErrorBanner, setErrorBanner } from '../../components/tool-shell.js';
import { copyText, downloadText } from '../../utils/clipboard.js';
import { el, clearEl, showToast } from '../../utils/dom.js';
import { icon } from '../../utils/icons.js';

const NOTES_KEY = SITE_CONFIG.storageKeys.notes;

export function initTool() {
  mountToolShell('daily-notes', {
    exampleText: 'Create a note titled "Daily Standup", type your bullets, and everything auto-saves locally.',
    steps: [
      'Click New Note or select an existing note from your list.',
      'Edit the title and body — changes are automatically saved to browser localStorage.',
      'Download individual notes or use Clear All Notes (with confirmation) to wipe local notes.'
    ]
  });

  const root = document.getElementById('tool-workspace');
  if (!root) return;
  clearEl(root);

  let notes = safeStorage.getJSON(NOTES_KEY, []);
  if (!Array.isArray(notes) || notes.length === 0) {
    notes = [createNote({ title: 'Welcome Note', body: 'Write private daily notes here. Everything stays strictly on your device.' })];
  }
  let activeId = notes[0].id;
  let confirmClearArmed = false;

  const errorBanner = createErrorBanner();
  const titleIn = el('input', { id: 'note-title', type: 'text', class: 'input', placeholder: 'Note title...' });
  const bodyArea = el('textarea', { id: 'note-body', class: 'textarea', placeholder: 'Write your note here...' });
  const saveStatus = el('span', { class: 'form-hint', 'aria-live': 'polite' }, 'Saved locally');
  const listHost = el('div', { class: 'item-list' });
  const clearAllBtn = el('button', { type: 'button', class: 'btn btn-danger btn-sm' }, [icon('Trash2', { size: 15 }), 'Clear All Notes']);

  function persist() {
    const res = safeStorage.setJSON(NOTES_KEY, notes);
    if (!res.ok && res.error) {
      setErrorBanner(errorBanner, res.error);
      saveStatus.textContent = 'Save error';
    } else {
      setErrorBanner(errorBanner, '');
      saveStatus.textContent = `Saved locally (${new Date().toLocaleTimeString()})`;
    }
  }

  function loadActiveIntoEditor() {
    const active = notes.find((n) => n.id === activeId) || notes[0] || null;
    if (!active) {
      activeId = null;
      titleIn.value = '';
      bodyArea.value = '';
      titleIn.disabled = true;
      bodyArea.disabled = true;
      return;
    }
    activeId = active.id;
    titleIn.disabled = false;
    bodyArea.disabled = false;
    titleIn.value = active.title;
    bodyArea.value = active.body;
  }

  function renderList() {
    clearEl(listHost);
    if (notes.length === 0) {
      listHost.appendChild(el('p', { class: 'form-hint', textContent: 'No notes yet. Click "New Note" to create one.' }));
      return;
    }
    notes.forEach((n) => {
      const isSelected = n.id === activeId;
      const selectBtn = el('button', {
        type: 'button',
        class: isSelected ? 'btn btn-primary btn-sm' : 'btn btn-ghost btn-sm',
        textContent: n.title || 'Untitled Note',
        onClick: () => {
          activeId = n.id;
          loadActiveIntoEditor();
          renderList();
        }
      });
      const delBtn = el('button', {
        type: 'button',
        class: 'btn btn-ghost btn-sm',
        'aria-label': `Delete note "${n.title}"`,
        onClick: () => {
          notes = deleteNote(notes, n.id);
          if (activeId === n.id) activeId = notes[0] ? notes[0].id : null;
          persist();
          loadActiveIntoEditor();
          renderList();
        }
      }, icon('Trash2', { size: 15 }));

      listHost.appendChild(
        el('div', { class: 'item-row' }, [selectBtn, delBtn])
      );
    });
  }

  function handleEdit() {
    if (!activeId) return;
    notes = updateNote(notes, activeId, { title: titleIn.value, body: bodyArea.value });
    persist();
    renderList();
  }

  titleIn.addEventListener('input', handleEdit);
  bodyArea.addEventListener('input', handleEdit);

  clearAllBtn.addEventListener('click', () => {
    if (!confirmClearArmed) {
      confirmClearArmed = true;
      clearAllBtn.textContent = 'Click again to confirm clearing all notes';
      setTimeout(() => {
        confirmClearArmed = false;
        clearEl(clearAllBtn);
        clearAllBtn.append(icon('Trash2', { size: 15 }), 'Clear All Notes');
      }, 4000);
      return;
    }
    confirmClearArmed = false;
    notes = [];
    activeId = null;
    persist();
    loadActiveIntoEditor();
    renderList();
    clearEl(clearAllBtn);
    clearAllBtn.append(icon('Trash2', { size: 15 }), 'Clear All Notes');
    showToast('All local notes cleared');
  });

  root.appendChild(
    el('div', { class: 'tool-panel' }, [
      el('div', { class: 'tool-action-bar' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-primary btn-sm',
          onClick: () => {
            const n = createNote({ title: `Note ${notes.length + 1}`, body: '' });
            notes = [n, ...notes];
            activeId = n.id;
            persist();
            loadActiveIntoEditor();
            renderList();
            titleIn.focus();
          }
        }, [icon('Plus', { size: 15 }), 'New Note']),
        el('button', {
          type: 'button',
          class: 'btn btn-secondary btn-sm',
          onClick: () => copyText(`${titleIn.value}\n\n${bodyArea.value}`, 'Note copied')
        }, [icon('Copy', { size: 15 }), 'Copy Note']),
        el('button', {
          type: 'button',
          class: 'btn btn-secondary btn-sm',
          onClick: () => {
            if (activeId) downloadText(`${(titleIn.value || 'note').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`, `${titleIn.value}\n\n${bodyArea.value}`);
          }
        }, [icon('Download', { size: 15 }), 'Download']),
        clearAllBtn,
        saveStatus
      ]),
      errorBanner,
      el('div', { class: 'tool-form-grid' }, [
        el('div', { class: 'form-group' }, [
          el('span', { class: 'form-label', textContent: 'Saved Notes' }),
          listHost
        ]),
        el('div', { class: 'form-group' }, [
          el('label', { for: 'note-title', class: 'form-label', textContent: 'Note Title' }),
          titleIn,
          el('label', { for: 'note-body', class: 'form-label mt-3', textContent: 'Note Content' }),
          bodyArea
        ])
      ])
    ])
  );

  loadActiveIntoEditor();
  renderList();
}
