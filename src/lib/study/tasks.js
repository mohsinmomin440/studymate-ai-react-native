import { addDays, daysUntil, timeText } from './dates.js';

// Task lists and repeating tasks. No UI and no database here.

export function isLate(task, now = new Date()) {
  return !task.is_completed && !!task.due_at && new Date(task.due_at) < now;
}

// Short time of a task for the board on Home: "5:00 PM", "Late" or "Today".
export function boardTime(task, now = new Date()) {
  if (isLate(task, now)) return 'Late';
  return timeText(new Date(task.due_at)) || 'Today';
}

// Splits all tasks into the three lists of the Tasks screen.
export function groupTasks(tasks, now = new Date()) {
  const dueByToday = (task) => task.due_at && daysUntil(task.due_at, now) <= 0;
  const dueToday = (task) => task.due_at && daysUntil(task.due_at, now) === 0;

  return {
    // Late and today's tasks. A finished task stays until the day ends.
    today: tasks.filter((task) => (task.is_completed ? dueToday(task) : dueByToday(task))),
    upcoming: tasks.filter((task) => !task.is_completed && !dueByToday(task)),
    done: tasks.filter((task) => task.is_completed),
  };
}

// Next date of a repeating task. It is always after today, even for a late task.
export function nextDueDate(dueAt, repeat, now = new Date()) {
  const step = repeat === 'weekly' ? 7 : 1;
  let next = addDays(new Date(dueAt), step);
  while (daysUntil(next, now) <= 0) next = addDays(next, step);
  return next;
}
