// Dates and times as numbers and text. No UI and no database here.

const ONE_DAY = 24 * 60 * 60 * 1000;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function startOfDay(date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

// 11:59 PM. The app uses this time for "any time on this day".
export function endOfDay(date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 0);
}

export function addDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

// Whole calendar days from today to a date. Tomorrow is 1 at any time of day.
export function daysUntil(date, now = new Date()) {
  return Math.round((startOfDay(new Date(date)) - startOfDay(now)) / ONE_DAY);
}

// "5:00 PM", or '' when the task has no exact time.
export function timeText(date) {
  if (date.getHours() === 23 && date.getMinutes() === 59) return '';
  const hour = date.getHours() % 12 || 12;
  const minute = String(date.getMinutes()).padStart(2, '0');
  return `${hour}:${minute} ${date.getHours() < 12 ? 'AM' : 'PM'}`;
}

// "Today, 5:00 PM", "Tomorrow", "4 Jan 2027, 10:30 AM"
export function dateText(value, now = new Date()) {
  if (!value) return 'No date';
  const date = new Date(value);
  const days = daysUntil(date, now);

  let day = `${date.getDate()} ${MONTHS[date.getMonth()]}`;
  if (date.getFullYear() !== now.getFullYear()) day += ` ${date.getFullYear()}`;
  if (days === 0) day = 'Today';
  if (days === 1) day = 'Tomorrow';

  const time = timeText(date);
  return time ? `${day}, ${time}` : day;
}

// "45m", "2h" or "1h 25m"
export function minutesText(minutes) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest}m`;
  return rest === 0 ? `${hours}h` : `${hours}h ${rest}m`;
}

export function greeting(now = new Date()) {
  const hour = now.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}
