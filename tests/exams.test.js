import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chapterProgress, nextExam, examCountdown, homeTitle } from '../src/lib/study/exams.js';
import { at, now } from './helpers.js';

test('chapter progress', () => {
  assert.equal(chapterProgress([]), 0);
  assert.equal(chapterProgress([{ is_completed: true }, { is_completed: false }]), 0.5);
});

test('exams', () => {
  const exams = [{ exam_at: at(12, 20) }, { exam_at: at(12, 30, 9) }, { exam_at: at(12, 31) }];
  assert.equal(nextExam(exams, now), exams[1]);
  assert.equal(nextExam([exams[0]], now), null);
  assert.equal(examCountdown(at(12, 20), now), 'Finished');
  assert.equal(examCountdown(at(1, 4, 9, 2027), now), '5 days left');
});

test('home title', () => {
  const exam = { subject_name: 'DBMS', exam_at: at(12, 31) };
  const done = { is_completed: true };
  const open = { is_completed: false };
  assert.equal(homeTitle(null, [], now), 'What will you study today?');
  assert.equal(homeTitle(exam, [], now), 'DBMS exam is tomorrow');
  assert.equal(homeTitle(exam, [done, open], now), '1 stop to DBMS');
  assert.equal(homeTitle(exam, [done], now), 'All DBMS stops done');
});
