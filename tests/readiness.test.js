import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  cardMemory,
  examForecast,
  memoryCurve,
  nextSteps,
  paceText,
  readiness,
  smartOrder,
} from '../src/lib/study/readiness.js';
import { at, now } from './helpers.js';

const card = (next_review_at, interval_days) => ({ next_review_at, interval_days });
const chapter = (title, is_completed) => ({ title, is_completed });
const subject = {
  id: 's',
  chapters: [chapter('ER model', true), chapter('Joins', true), chapter('Keys', false), chapter('SQL', false)],
};

test('memory of a card goes down with time', () => {
  assert.equal(cardMemory(card(null, 0), now), 0);
  assert.equal(cardMemory(card(at(1, 5, 10, 2027), 6), now), 1); // reviewed today
  assert.ok(Math.abs(cardMemory(card(at(12, 30), 6), now) - 0.9) < 1e-9); // comes back today
  assert.ok(Math.abs(cardMemory(card(at(12, 24), 6), now) - 0.81) < 1e-9); // 6 days late
});

test('readiness adds chapters, cards and time', () => {
  const empty = readiness({ id: 's', chapters: [] }, [], [], now);
  assert.equal(empty.score, 0);

  const decks = [
    { id: 'd', subject_id: 's', flashcards: [card(at(1, 5, 10, 2027), 6), card(null, 0)] },
    { id: 'other', subject_id: 'x', flashcards: [card(null, 0)] },
  ];
  const sessions = [
    { subject_id: 's', ended_at: at(12, 30), duration_minutes: 300 },
    { subject_id: 's', ended_at: at(12, 1), duration_minutes: 300 }, // too old
    { subject_id: 'x', ended_at: at(12, 30), duration_minutes: 300 },
  ];
  const result = readiness(subject, decks, sessions, now);
  assert.deepEqual([result.chapters, result.cards, result.time, result.score], [25, 15, 10, 50]);
});

test('next steps, best first', () => {
  const decks = [{ id: 'd', subject_id: 's', flashcards: [card(null, 0), card(null, 0)] }];
  const steps = nextSteps(subject, decks, [], now);
  assert.deepEqual(steps.map((step) => step.type), ['cards', 'chapter', 'focus']);
  assert.deepEqual([steps[0].title, steps[0].deckId, steps[0].points], ['Review 2 cards', 'd', 30]);
  assert.deepEqual([steps[1].title, steps[1].points], ['Keys', 13]);

  const done = { id: 's', chapters: [chapter('ER model', true)] };
  const full = [{ subject_id: 's', ended_at: at(12, 30), duration_minutes: 600 }];
  assert.deepEqual(nextSteps(done, [], full, now), []);
});

test('forecast for the exam day', () => {
  const decks = [{ id: 'd', subject_id: 's', flashcards: [card(at(1, 5, 10, 2027), 6)] }]; // reviewed today
  const sessions = [{ subject_id: 's', ended_at: at(12, 30), duration_minutes: 300 }];

  // In 6 days the card is remembered at 90%, and the study time still counts.
  const soon = examForecast(subject, decks, sessions, at(1, 5, 10, 2027), now);
  assert.equal(soon.score, 25 + 27 + 10);
  assert.equal(soon.chapters, 2 / 6);
  assert.equal(soon.minutes, 50);

  // In 20 days the study time is too old to count.
  const later = examForecast(subject, decks, sessions, at(1, 19, 10, 2027), now);
  assert.equal(later.score, 25 + Math.round(30 * 0.9 ** (20 / 6)));
  assert.equal(later.minutes, 43);

  assert.equal(examForecast(subject, [], [], at(12, 31), now).minutes, 120);
  assert.equal(examForecast(subject, decks, sessions, at(12, 30, 18), now), null); // today
});

test('pace in words', () => {
  assert.equal(paceText(0), '');
  assert.equal(paceText(2 / 6), '1 chapter every 3 days');
  assert.equal(paceText(0.5), '1 chapter every 2 days');
  assert.equal(paceText(0.7), '1 chapter a day');
  assert.equal(paceText(1.2), '2 chapters a day');
});

test('smart order: most forgotten first, new cards last', () => {
  const fresh = card(null, 0);
  const late = card(at(12, 24), 6);
  const today = card(at(12, 30), 6);
  assert.deepEqual(smartOrder([fresh, today, late], now), [late, today, fresh]);
});

test('memory curve goes down for 14 days', () => {
  assert.deepEqual(memoryCurve([card(null, 0)], now), []);
  const curve = memoryCurve([card(at(1, 5, 10, 2027), 6), card(null, 0)], now);
  assert.deepEqual([curve.length, curve[0], curve[6], curve[12]], [15, 100, 90, 81]);
});
