import assert from 'node:assert/strict';
import { test } from 'node:test';
import { searchAll } from '../src/lib/study/search.js';

const data = {
  subjects: [{ id: 's', name: 'DBMS', chapters: [{ id: 'c', title: 'SQL joins' }] }],
  notes: [{ id: 'n', title: 'Joins and keys', subject_id: 's' }],
  decks: [{ id: 'd', title: 'Keys', subject_id: null }],
  tasks: [{ id: 't', title: 'Revise joins', subject_id: 's' }],
  exams: [{ id: 'e', title: 'Final', subject_name: 'DBMS' }],
};
const found = (words) => searchAll(words, data).map((item) => item.type);

test('search finds all kinds of things', () => {
  assert.deepEqual(found('  '), []);
  assert.deepEqual(found('JOINS'), ['Note', 'Chapter', 'Task']); // the note starts with the word
  assert.deepEqual(found('dbms joins'), ['Chapter', 'Note', 'Task']);
  assert.deepEqual(found('keys note'), ['Note']);
  assert.deepEqual(found('nothing'), []);
  assert.deepEqual(searchAll('final', data)[0], { type: 'Exam', id: 'e', title: 'Final', note: 'Exam  ·  DBMS', path: '/exams' });
  assert.deepEqual(searchAll('x', {}), []);
});
