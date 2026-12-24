// Focus timer and the study session it makes. No UI and no database here.

export const PHASE_MINUTES = { study: 25, break: 5 };

// endsAt is a time in milliseconds, or null while the timer does not run.
// The end time is saved, not the seconds left, so the timer is right after the app was closed.
export function newTimer(phase, subjectId) {
  return { phase, subjectId, startedAt: null, endsAt: null, leftMs: PHASE_MINUTES[phase] * 60000 };
}

export function timeLeft(timer, now = Date.now()) {
  return timer.endsAt ? Math.max(0, timer.endsAt - now) : timer.leftMs;
}

// "14:08"
export function clockText(ms) {
  const seconds = Math.ceil(ms / 1000);
  const two = (number) => String(number).padStart(2, '0');
  return `${two(Math.floor(seconds / 60))}:${two(seconds % 60)}`;
}

// The study session to save when the timer ends or is stopped.
// null for a break, or for less than 1 minute of study.
export function finishedSession(timer, now = Date.now()) {
  if (timer.phase !== 'study' || !timer.startedAt) return null;
  const minutes = Math.floor((PHASE_MINUTES.study * 60000 - timeLeft(timer, now)) / 60000);
  if (minutes < 1) return null;

  const end = timer.endsAt ? Math.min(timer.endsAt, now) : now;
  return {
    subject_id: timer.subjectId,
    duration_minutes: minutes,
    started_at: new Date(timer.startedAt).toISOString(),
    ended_at: new Date(end).toISOString(),
  };
}
