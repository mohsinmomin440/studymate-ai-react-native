import assert from 'node:assert/strict';
import { test } from 'node:test';
import { endOfDay } from '../src/lib/study/dates.js';
import { boardTime, isLate, groupTasks, nextDueDate } from '../src/lib/study/tasks.js';
import { at, now } from './helpers.js';

test('tasks go to the right list', () => {
  const task = (id, due_at, is_completed = false) => ({ id, due_at, is_completed });
  const groups = groupTasks(
    [
      task('late', at(12, 28)),
      task('today', endOfDay(now)),
      task('doneToday', at(12, 30), true),
      task('doneOld', at(12, 20), true),
      task('tomorrow', at(12, 31)),
      task('noDate', null),
    ],
    now
  );
  const ids = (list) => list.map((item) => item.id);
  assert.deepEqual(ids(groups.today), ['late', 'today', 'doneToday']);
  assert.deepEqual(ids(groups.upcoming), ['tomorrow', 'noDate']);
  assert.deepEqual(ids(groups.done), ['doneToday', 'doneOld']);
});

test('late only when not finished and past the time', () => {
  assert.equal(isLate({ due_at: at(12, 30, 9), is_completed: false }, now), true);
  assert.equal(isLate({ due_at: at(12, 30, 9), is_completed: true }, now), false);
  assert.equal(isLate({ due_at: null, is_completed: false }, now), false);
});

test('repeating task moves to the next day after today', () => {
  assert.deepEqual(nextDueDate(at(12, 30), 'daily', now), at(12, 31));
  assert.deepEqual(nextDueDate(at(12, 26), 'daily', now), at(12, 31));
  assert.deepEqual(nextDueDate(at(12, 30), 'weekly', now), at(1, 6, 10, 2027));
  assert.deepEqual(nextDueDate(at(1, 1, 10, 2027), 'daily', now), at(1, 2, 10, 2027));
});

test('time of a task on the Home board', () => {
  assert.equal(boardTime({ due_at: at(12, 28), is_completed: false }, now), 'Late');
  assert.equal(boardTime({ due_at: at(12, 30, 17), is_completed: true }, now), '5:00 PM');
  assert.equal(boardTime({ due_at: endOfDay(now), is_completed: false }, now), 'Today');
});
