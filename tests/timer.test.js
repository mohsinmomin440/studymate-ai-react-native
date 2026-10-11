import assert from 'node:assert/strict';
import { test } from 'node:test';
import { newTimer, timeLeft, clockText, finishedSession } from '../src/lib/study/timer.js';
import { now } from './helpers.js';

test('focus timer keeps the right time from its end time', () => {
  const start = now.getTime();
  const timer = { ...newTimer('study', 's1'), startedAt: start, endsAt: start + 25 * 60000 };
  assert.equal(clockText(timeLeft(newTimer('study', null))), '25:00');
  assert.equal(clockText(timeLeft(timer, start + 652000)), '14:08');
  assert.equal(timeLeft(timer, start + 99 * 60000), 0);
});

test('focus session to save', () => {
  const start = now.getTime();
  const timer = { ...newTimer('study', 's1'), startedAt: start, endsAt: start + 25 * 60000 };
  assert.equal(finishedSession(timer, start + 59000), null);
  assert.equal(finishedSession(timer, start + 10.9 * 60000).duration_minutes, 10);
  assert.equal(finishedSession(newTimer('study', null), start), null);
  assert.equal(finishedSession({ ...timer, phase: 'break' }, start + 5 * 60000), null);

  // The app was opened again an hour later. The session still ended on time.
  assert.deepEqual(finishedSession(timer, start + 85 * 60000), {
    subject_id: 's1',
    duration_minutes: 25,
    started_at: now.toISOString(),
    ended_at: new Date(start + 25 * 60000).toISOString(),
  });

  // Paused with 15 minutes left.
  const paused = { ...timer, endsAt: null, leftMs: 15 * 60000 };
  assert.equal(finishedSession(paused, start + 60 * 60000).duration_minutes, 10);
});
