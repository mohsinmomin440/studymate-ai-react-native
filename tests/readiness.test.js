import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cardMemory, nextSteps, readiness } from '../src/lib/study/readiness.js';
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
