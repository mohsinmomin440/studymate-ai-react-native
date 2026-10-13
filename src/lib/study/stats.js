import { addDays, daysUntil } from './dates.js';
import { examCountdown } from './exams.js';

// Streak and study time. No UI and no database here.

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const addMinutes = (sessions) => sessions.reduce((sum, item) => sum + item.duration_minutes, 0);

// Days in a row with at least one session. It ends today, or yesterday if today has none yet.
export function studyStreak(sessions, now = new Date()) {
  const days = new Set(sessions.map((session) => daysUntil(session.ended_at, now)));
  let day = days.has(0) ? 0 : -1;
  let streak = 0;
  while (days.has(day)) {
    streak += 1;
    day -= 1;
  }
  return streak;
}

// Minutes of each of the last 7 days, oldest first. The last one is today.
export function lastSevenDays(sessions, now = new Date()) {
  return [-6, -5, -4, -3, -2, -1, 0].map((day) => ({
    label: day === 0 ? 'Today' : WEEKDAYS[addDays(now, day).getDay()],
    minutes: addMinutes(sessions.filter((session) => daysUntil(session.ended_at, now) === day)),
  }));
}

// Minutes of each subject in the last 7 days, biggest first.
export function subjectTimes(sessions, subjects, now = new Date()) {
  const thisWeek = sessions.filter((session) => daysUntil(session.ended_at, now) > -7);
  const minutesOf = (id) => addMinutes(thisWeek.filter((session) => session.subject_id === id));

  return [...subjects, { id: null, name: 'No subject' }]
    .map((subject) => ({ ...subject, minutes: minutesOf(subject.id) }))
    .filter((subject) => subject.minutes > 0)
    .sort((a, b) => b.minutes - a.minutes);
}

// Study time of each day for the heatmap: a list of weeks, oldest first, from Monday to Sunday.
// A day is { date, minutes }, or null when it is still to come.
export function studyWeeks(sessions, count, now = new Date()) {
  const minutesOf = {};
  for (const session of sessions) {
    const day = daysUntil(session.ended_at, now);
    minutesOf[day] = (minutesOf[day] ?? 0) + session.duration_minutes;
  }

  const monday = -((now.getDay() + 6) % 7); // days from today back to Monday
  return Array.from({ length: count }, (_, week) =>
    Array.from({ length: 7 }, (_, weekday) => {
      const day = monday - (count - 1 - week) * 7 + weekday;
      return day > 0 ? null : { date: addDays(now, day), minutes: minutesOf[day] ?? 0 };
    })
  );
}

// Color step of a day in the heatmap, from 0 (nothing) to 4 (2 hours or more).
export function heatLevel(minutes) {
  if (minutes === 0) return 0;
  if (minutes < 30) return 1;
  if (minutes < 60) return 2;
  if (minutes < 120) return 3;
  return 4;
}

// The weekday with the most study time, like "Wednesday". weeks comes from studyWeeks().
export function bestWeekday(weeks) {
  const names = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const totals = names.map((_, index) =>
    weeks.reduce((sum, week) => sum + (week[index]?.minutes ?? 0), 0)
  );
  const most = Math.max(...totals);
  return most > 0 ? names[totals.indexOf(most)] : null;
}

function partOfDay(hour) {
  if (hour >= 5 && hour < 12) return 'in the morning';
  if (hour >= 12 && hour < 17) return 'in the afternoon';
  if (hour >= 17 && hour < 21) return 'in the evening';
  return 'at night';
}

// Short sentences about the habits of the student. Without enough data a sentence is left out.
// sessions: newest first. exams: nearest first.
export function studyInsights(sessions, exams, now = new Date()) {
  const result = [];
  const minutesBetween = (from, to) =>
    addMinutes(
      sessions.filter((session) => {
        const day = daysUntil(session.ended_at, now);
        return day >= from && day <= to;
      })
    );

  // An exam in the next 14 days whose subject was not studied for more than 3 days.
  for (const exam of exams) {
    const days = daysUntil(exam.exam_at, now);
    if (!exam.subject_id || days < 0 || days > 14) continue;
    const last = sessions.find((session) => session.subject_id === exam.subject_id);
    const ago = last && -daysUntil(last.ended_at, now);
    if (last && ago <= 3) continue;
    const studied = last ? `You last studied it ${ago} days ago.` : 'You have no study time for it yet.';
    result.push(`${exam.subject_name} exam: ${examCountdown(exam.exam_at, now).toLowerCase()}. ${studied}`);
    break;
  }

  const thisWeek = minutesBetween(-6, 0);
  const weekBefore = minutesBetween(-13, -7);
  if (weekBefore >= 30) {
    const change = Math.round((100 * (thisWeek - weekBefore)) / weekBefore);
    if (Math.abs(change) < 5) result.push('You studied about as much as in the 7 days before.');
    else result.push(`You studied ${Math.abs(change)}% ${change > 0 ? 'more' : 'less'} than in the 7 days before.`);
  }

  const month = sessions.filter((session) => daysUntil(session.ended_at, now) > -30);
  if (month.length >= 3 && addMinutes(month) >= 60) {
    const parts = {};
    for (const session of month) {
      const part = partOfDay(new Date(session.ended_at).getHours());
      parts[part] = (parts[part] ?? 0) + session.duration_minutes;
    }
    const best = Object.keys(parts).sort((a, b) => parts[b] - parts[a])[0];
    result.push(`You study most ${best}. Plan hard chapters for that time.`);
  }
  return result;
}
