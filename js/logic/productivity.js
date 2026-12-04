/**
 * Pure logic for Category 7: Productivity (Zero DOM dependencies).
 */

export function createTodoItem(text, id = null) {
  const clean = String(text || '').trim();
  if (!clean) throw new Error('Task description cannot be empty.');
  return {
    id: id || `todo_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    text: clean,
    completed: false,
    createdAt: Date.now()
  };
}

export function toggleTodoItem(list, id) {
  return list.map((item) => (item.id === id ? { ...item, completed: !item.completed } : item));
}

export function editTodoItem(list, id, newText) {
  const clean = String(newText || '').trim();
  if (!clean) throw new Error('Task description cannot be empty.');
  return list.map((item) => (item.id === id ? { ...item, text: clean } : item));
}

export function deleteTodoItem(list, id) {
  return list.filter((item) => item.id !== id);
}

export function clearCompletedTodos(list) {
  return list.filter((item) => !item.completed);
}

export function formatSecondsClock(totalSeconds) {
  const sec = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const hrs = Math.floor(sec / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  const rem = sec % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function formatStopwatchMs(ms) {
  const total = Math.max(0, Math.floor(Number(ms) || 0));
  const hours = Math.floor(total / 3600000);
  const mins = Math.floor((total % 3600000) / 60000);
  const secs = Math.floor((total % 60000) / 1000);
  const centis = Math.floor((total % 1000) / 10);
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(centis).padStart(2, '0')}`;
}

export function createNote({ title = '', body = '' } = {}, id = null) {
  return {
    id: id || `note_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    title: String(title).trim() || 'Untitled Note',
    body: String(body),
    updatedAt: Date.now()
  };
}

export function updateNote(list, id, { title, body }) {
  return list.map((note) =>
    note.id === id
      ? {
          ...note,
          title: title !== undefined ? (String(title).trim() || 'Untitled Note') : note.title,
          body: body !== undefined ? String(body) : note.body,
          updatedAt: Date.now()
        }
      : note
  );
}

export function deleteNote(list, id) {
  return list.filter((note) => note.id !== id);
}
