import { addDays, daysUntil, endOfDay } from './dates.js';

// Exam route: gives every unfinished chapter a day before the exam. No AI, no UI and no database here.

// The last days before the exam are only for revision.
function revisionDays(days) {
  if (days >= 7) return 2;
  return days >= 3 ? 1 : 0;
}

// Days with work, first day first: { date, chapters }. A revision day has no chapters.
// The chapters are spread evenly from today, in their order.
export function examRoute(chapters, examAt, now = new Date()) {
  const days = daysUntil(examAt, now);
  const left = chapters.filter((chapter) => !chapter.is_completed);
  if (days <= 0 || left.length === 0) return [];

  const studyDays = days - revisionDays(days);
  const route = [];
  for (let day = 0; day < days; day++) {
    const today = left.filter((_, index) => Math.floor((index * studyDays) / left.length) === day);
    if (today.length > 0 || day >= studyDays) {
      route.push({ date: endOfDay(addDays(now, day)), chapters: today });
    }
  }
  return route;
}

// The route as tasks: { id, title, subject_id, due_at }. A task that is already in the list
// keeps its id and only gets a new date, so making the route again never makes copies.
export function routeTasks(route, subject, tasks) {
  const open = tasks.filter((task) => !task.is_completed && task.subject_id === subject.id);
  let revision = 0;

  return route
    .flatMap(({ date, chapters }) => {
      if (chapters.length > 0) return chapters.map((chapter) => ({ title: `Study: ${chapter.title}`, date }));
      revision += 1;
      return [{ title: `Revise ${subject.name}, day ${revision}`, date }];
    })
    .map(({ title, date }) => {
      const place = open.findIndex((task) => task.title === title);
      const [old] = place >= 0 ? open.splice(place, 1) : [];
      return { id: old?.id, title, subject_id: subject.id, due_at: date.toISOString() };
    });
}
