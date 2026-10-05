import assert from 'node:assert/strict';
import { test } from 'node:test';
import { endOfDay, daysUntil, dateText, minutesText } from '../src/lib/study/dates.js';
import { at, now } from './helpers.js';

test('days until counts calendar days', () => {
  assert.equal(daysUntil(at(12, 30, 23), now), 0);
  assert.equal(daysUntil(at(12, 31, 1), now), 1);
  assert.equal(daysUntil(at(1, 2, 9, 2027), now), 3);
  assert.equal(daysUntil(at(12, 29), now), -1);
});

test('date text', () => {
  assert.equal(dateText(null, now), 'No date');
  assert.equal(dateText(endOfDay(now), now), 'Today');
  assert.equal(dateText(at(12, 31, 17), now), 'Tomorrow, 5:00 PM');
  assert.equal(dateText(at(1, 4, 0, 2027), now), '4 Jan 2027, 12:00 AM');
});

test('minutes text', () => {
  assert.deepEqual([45, 120, 85].map(minutesText), ['45m', '2h', '1h 25m']);
});
