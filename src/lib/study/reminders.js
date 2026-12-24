import { dateText } from './dates.js';

// Which reminders to show and when. No UI and no database here.

// Reminders to show later, nearest first: { id, title, body, at }. at is a Date.
// Task: 30 minutes before, or at 6 PM when it only has a day. Exam: 1 day and 2 hours before.
export function reminderList(tasks, exams, now = new Date()) {
  const list = [];

  for (const task of tasks) {
    if (!task.reminder_enabled || task.is_completed || !task.due_at) continue;
    const due = new Date(task.due_at);
    const wholeDay = due.getHours() === 23 && due.getMinutes() === 59;
    const at = new Date(due);
    if (wholeDay) at.setHours(18, 0, 0, 0);
    else at.setMinutes(at.getMinutes() - 30);
    list.push({ id: `task-${task.id}`, title: task.title, body: `Due: ${dateText(due, at)}`, at });
  }

  for (const exam of exams) {
    if (!exam.reminder_enabled) continue;
    const title = `${exam.subject_name}: ${exam.title}`;
    for (const hours of [24, 2]) {
      const at = new Date(new Date(exam.exam_at).getTime() - hours * 60 * 60 * 1000);
      const body = `Exam: ${dateText(exam.exam_at, at)}`;
      list.push({ id: `exam-${exam.id}-${hours}`, title, body, at });
    }
  }

  // Android keeps a limited number of alarms, so only the nearest 50.
  return list
    .filter((item) => item.at > now)
    .sort((a, b) => a.at - b.at)
    .slice(0, 50);
}
