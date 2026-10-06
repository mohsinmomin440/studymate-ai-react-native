import { daysUntil } from './dates.js';

// Chapter progress, exam countdown and the big text on Home. No UI and no database here.

// The finished part of the metro line, from 0 to 1.
export function chapterProgress(chapters) {
  if (chapters.length === 0) return 0;
  return chapters.filter((chapter) => chapter.is_completed).length / chapters.length;
}

// The nearest exam from today onwards. Exams are sorted by date.
export function nextExam(exams, now = new Date()) {
  return exams.find((exam) => daysUntil(exam.exam_at, now) >= 0) ?? null;
}

export function examCountdown(examAt, now = new Date()) {
  const days = daysUntil(examAt, now);
  if (days < 0) return 'Finished';
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  return `${days} days left`;
}

// Big text on Home. A stop is a chapter.
export function homeTitle(exam, chapters, now = new Date()) {
  if (!exam) return 'What will you study today?';

  const left = chapters.filter((chapter) => !chapter.is_completed).length;
  if (chapters.length > 0 && left === 0) return `All ${exam.subject_name} stops done`;
  if (left > 0) {
    return `${left} ${left === 1 ? 'stop' : 'stops'} to ${exam.subject_name}`;
  }

  const days = daysUntil(exam.exam_at, now);
  if (days === 0) return `${exam.subject_name} exam is today`;
  if (days === 1) return `${exam.subject_name} exam is tomorrow`;
  return `${exam.subject_name} exam in ${days} days`;
}
