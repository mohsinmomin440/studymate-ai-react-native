import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isCardDue, isCardWeak, scheduleCard, weakDecks } from '../src/lib/study/flashcards.js';
import { at, now } from './helpers.js';

test('flashcard is due when new, today or late', () => {
  assert.equal(isCardDue({ next_review_at: null }, now), true);
  assert.equal(isCardDue({ next_review_at: at(12, 30, 23) }, now), true);
  assert.equal(isCardDue({ next_review_at: at(12, 20) }, now), true);
  assert.equal(isCardDue({ next_review_at: at(12, 31, 1) }, now), false);
});

test('SM-2: 1 day, 6 days, then last gap times ease', () => {
  let card = { repetitions: 0, interval_days: 1, ease_factor: 2.5 };
  const gaps = [];
  for (let i = 0; i < 4; i++) {
    card = scheduleCard(card, 'good', now);
    gaps.push(card.interval_days);
  }
  assert.deepEqual(gaps, [1, 6, 15, 38]);
  assert.equal(card.repetitions, 4);
  assert.equal(card.ease_factor, 2.5);
  assert.equal(card.next_review_at, at(2, 6, 15, 2027).toISOString());
});

test('SM-2: Easy raises the ease, Again starts over', () => {
  const card = { repetitions: 3, interval_days: 15, ease_factor: 2.5 };
  assert.equal(scheduleCard(card, 'easy', now).ease_factor, 2.6);

  const again = scheduleCard(card, 'again', now);
  assert.deepEqual([again.repetitions, again.interval_days], [0, 1]);
  assert.equal(again.ease_factor, 1.96);
  assert.equal(again.next_review_at, at(12, 31, 15).toISOString());
  assert.equal(scheduleCard({ ...card, ease_factor: 1.3 }, 'again', now).ease_factor, 1.3);
});

test('a card is weak after Again, until it is known 3 times in a row', () => {
  let card = { repetitions: 0, interval_days: 1, ease_factor: 2.5 };
  assert.equal(isCardWeak(card), false); // new
  card = scheduleCard(card, 'again', now);
  assert.equal(isCardWeak(card), true);
  for (let i = 0; i < 3; i++) card = scheduleCard(card, 'good', now);
  assert.equal(isCardWeak(card), false);
});

test('weak decks, the weakest first', () => {
  const good = { ease_factor: 2.5, repetitions: 1 };
  const bad = { ease_factor: 1.96, repetitions: 0 };
  const decks = [
    { id: 'a', title: 'A', flashcards: [good, good, bad] },
    { id: 'b', title: 'B', flashcards: [good] },
    { id: 'c', title: 'C', flashcards: [bad, bad] },
    { id: 'd', title: 'D', flashcards: [] },
  ];
  assert.deepEqual(weakDecks(decks), [
    { id: 'c', title: 'C', weak: 2, total: 2 },
    { id: 'a', title: 'A', weak: 1, total: 3 },
  ]);
});
