import assert from 'node:assert/strict';
import { test } from 'node:test';
import { titleFromFile } from '../src/lib/study/notes.js';

test('note title from a file name', () => {
  assert.equal(titleFromFile('Unit 3 Notes.PDF'), 'Unit 3 Notes');
  assert.equal(titleFromFile('.pdf'), 'PDF notes');
});
