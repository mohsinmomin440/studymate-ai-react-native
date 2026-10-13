import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  bestWeekday,
  heatLevel,
  lastSevenDays,
  studyInsights,
  studyStreak,
  studyWeeks,
  subjectTimes,
} from '../src/lib/study/stats.js';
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

test('heatmap weeks', () => {
  // 30 Dec 2026 is a Wednesday
  const list = [
    { ended_at: at(12, 30), duration_minutes: 25 },
    { ended_at: at(12, 30, 9), duration_minutes: 25 },
    { ended_at: at(12, 22), duration_minutes: 40 },
  ];
  const weeks = studyWeeks(list, 2, now);
  assert.deepEqual(weeks[0].map((day) => day.minutes), [0, 40, 0, 0, 0, 0, 0]);
  assert.deepEqual(weeks[1].map((day) => day?.minutes ?? null), [0, 0, 50, null, null, null, null]);
  assert.equal(weeks[0][0].date.getDate(), 21);
  assert.equal(bestWeekday(weeks), 'Wednesday');
  assert.equal(bestWeekday(studyWeeks([], 2, now)), null);
  assert.deepEqual([0, 10, 30, 60, 120].map(heatLevel), [0, 1, 2, 3, 4]);
});

test('insights about habits', () => {
  const session = (date, duration_minutes, subject_id = 'a') => ({ ended_at: date, duration_minutes, subject_id });
  assert.deepEqual(studyInsights([], [], now), []);

  const list = [session(at(12, 30, 19), 60), session(at(12, 25, 20), 30), session(at(12, 20, 9), 60)];
  const exams = [
    { subject_id: 'a', subject_name: 'Java', exam_at: at(1, 2, 10, 2027) }, // studied today
    { subject_id: 'b', subject_name: 'DBMS', exam_at: at(1, 5, 10, 2027) },
  ];
  assert.deepEqual(studyInsights(list, exams, now), [
    'DBMS exam: 6 days left. You have no study time for it yet.',
    'You studied 50% more than in the 7 days before.',
    'You study most in the evening. Plan hard chapters for that time.',
  ]);
  const old = studyInsights([session(at(12, 25), 10, 'b')], [exams[1]], now);
  assert.deepEqual(old, ['DBMS exam: 6 days left. You last studied it 5 days ago.']);
});
