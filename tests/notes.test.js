import assert from 'node:assert/strict';
import { test } from 'node:test';
import { speechParts, titleFromFile } from '../src/lib/study/notes.js';

test('note title from a file name', () => {
  assert.equal(titleFromFile('Unit 3 Notes.PDF'), 'Unit 3 Notes');
  assert.equal(titleFromFile('.pdf'), 'PDF notes');
});

test('long text is cut after a sentence or at a space', () => {
  assert.deepEqual(speechParts('  '), []);
  assert.deepEqual(speechParts('Short text.'), ['Short text.']);
  assert.deepEqual(speechParts('One two. Three four.', 12), ['One two.', 'Three four.']);
  assert.deepEqual(speechParts('one two three', 8), ['one two', 'three']);
  assert.deepEqual(speechParts('abcdefgh', 3), ['abc', 'def', 'gh']);
});
