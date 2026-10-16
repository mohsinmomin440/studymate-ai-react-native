import assert from 'node:assert/strict';
import { test } from 'node:test';
import { daysUntil } from '../src/lib/study/dates.js';
import { examRoute, routeTasks } from '../src/lib/study/route.js';
import { at, now } from './helpers.js';

const chapters = ['A', 'B', 'C', 'D'].map((title) => ({ title, is_completed: title === 'A' }));
const short = (route) => route.map((day) => [daysUntil(day.date, now), day.chapters.map((item) => item.title).join('')]);

test('chapters are spread until the exam, then revision', () => {
  // 8 days: 6 for 3 chapters, 2 for revision
  assert.deepEqual(short(examRoute(chapters, at(1, 7, 10, 2027), now)), [[0, 'B'], [2, 'C'], [4, 'D'], [6, ''], [7, '']]);
  assert.deepEqual(short(examRoute(chapters, at(12, 31), now)), [[0, 'BCD']]);
  assert.deepEqual(examRoute(chapters, at(12, 30, 18), now), []);
  assert.deepEqual(examRoute([chapters[0]], at(1, 7, 10, 2027), now), []);
});

test('making the route again moves the old tasks', () => {
  const subject = { id: 's', name: 'DBMS' };
  const route = examRoute(chapters, at(1, 2, 10, 2027), now); // 3 days
  const first = routeTasks(route, subject, []);
  assert.deepEqual(first.map((task) => task.title), ['Study: B', 'Study: C', 'Study: D', 'Revise DBMS, day 1']);

  const saved = [
    { id: 't1', title: 'Study: B', subject_id: 's', is_completed: true },
    { id: 't2', title: 'Study: C', subject_id: 's', is_completed: false },
    { id: 't3', title: 'Study: D', subject_id: 'other', is_completed: false },
  ];
  assert.deepEqual(routeTasks(route, subject, saved).map((task) => task.id), [undefined, 't2', undefined, undefined]);
});
