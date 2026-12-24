import assert from 'node:assert/strict';
import { test } from 'node:test';
import { reminderList } from '../src/lib/study/reminders.js';

test('reminders: 30 minutes before a task, 1 day and 2 hours before an exam', () => {
  const now = new Date(2026, 11, 23, 10, 0);
  const task = (id, due, more) => ({
    id, title: id, reminder_enabled: true, is_completed: false, due_at: due.toISOString(), ...more,
  });
  const tasks = [
    task('timed', new Date(2026, 11, 23, 15, 0)),
    task('wholeDay', new Date(2026, 11, 23, 23, 59)),
    task('done', new Date(2026, 11, 24, 15, 0), { is_completed: true }),
    task('off', new Date(2026, 11, 24, 15, 0), { reminder_enabled: false }),
    task('past', new Date(2026, 11, 23, 10, 10)),
  ];
  const exam = {
    id: 'e', title: 'Final', subject_name: 'DBMS', reminder_enabled: true,
    exam_at: new Date(2026, 11, 24, 9, 0).toISOString(),
  };

  const list = reminderList(tasks, [exam], now);
  assert.deepEqual(list.map((item) => item.id), ['task-timed', 'task-wholeDay', 'exam-e-2']);
  assert.deepEqual(list[0].at, new Date(2026, 11, 23, 14, 30));
  assert.deepEqual(list[1].at, new Date(2026, 11, 23, 18, 0));
  assert.deepEqual(list[2].at, new Date(2026, 11, 24, 7, 0));
  assert.equal(list[2].title, 'DBMS: Final');
});
