import assert from 'node:assert/strict';
import { test } from 'node:test';
import { studyStreak, lastSevenDays, subjectTimes } from '../src/lib/study/stats.js';
import { at, now } from './helpers.js';

test('streak and study time', () => {
  const session = (day, duration_minutes, subject_id = null) => ({
    ended_at: at(12, day),
    duration_minutes,
    subject_id,
  });
  const list = [session(30, 25, 'a'), session(30, 10, 'b'), session(29, 25, 'b'), session(27, 5, 'b')];
  assert.equal(studyStreak([], now), 0);
  assert.equal(studyStreak(list, now), 2);
  assert.equal(studyStreak(list.slice(2), now), 1); // nothing today yet
  assert.equal(studyStreak(list.slice(3), now), 0);

  assert.deepEqual(lastSevenDays(list, now).map((day) => day.minutes), [0, 0, 0, 5, 0, 25, 35]);
  assert.deepEqual([lastSevenDays(list, now)[5].label, lastSevenDays(list, now)[6].label], ['Tue', 'Today']);

  const old = session(23, 60, 'a'); // 7 days ago is outside the 7 days
  const times = subjectTimes([...list, old, session(28, 1)], [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }], now);
  assert.deepEqual(times.map((item) => [item.name, item.minutes]), [['B', 40], ['A', 25], ['No subject', 1]]);
});
