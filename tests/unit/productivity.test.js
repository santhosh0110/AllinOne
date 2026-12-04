import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createTodoItem,
  toggleTodoItem,
  editTodoItem,
  deleteTodoItem,
  clearCompletedTodos,
  formatSecondsClock,
  formatStopwatchMs,
  createNote,
  updateNote,
  deleteNote
} from '../../js/logic/productivity.js';

test('To-do List logic: add, toggle, edit, delete, clear completed', () => {
  const t1 = createTodoItem('Buy milk', 'id1');
  const t2 = createTodoItem('Write tests', 'id2');
  let list = [t1, t2];
  list = toggleTodoItem(list, 'id1');
  assert.equal(list[0].completed, true);
  list = editTodoItem(list, 'id2', 'Write unit tests');
  assert.equal(list[1].text, 'Write unit tests');
  list = clearCompletedTodos(list);
  assert.equal(list.length, 1);
  assert.equal(list[0].id, 'id2');
  list = deleteTodoItem(list, 'id2');
  assert.equal(list.length, 0);
  assert.throws(() => createTodoItem('   '), /cannot be empty/i);
});

test('Timer & Stopwatch formatters', () => {
  assert.equal(formatSecondsClock(1500), '25:00');
  assert.equal(formatSecondsClock(3661), '01:01:01');
  assert.equal(formatStopwatchMs(61250), '00:01:01.25');
});

test('Daily Notes logic: create, update, delete', () => {
  let notes = [createNote({ title: 'First', body: 'Hello' }, 'n1')];
  notes = updateNote(notes, 'n1', { body: 'Updated body' });
  assert.equal(notes[0].body, 'Updated body');
  assert.equal(notes[0].title, 'First');
  notes = deleteNote(notes, 'n1');
  assert.equal(notes.length, 0);
});
