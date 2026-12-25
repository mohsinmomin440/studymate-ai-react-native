import { daysUntil } from './dates.js';
import { chapterProgress } from './exams.js';
import { isCardDue } from './flashcards.js';
import { nextStop } from './metro.js';

// How ready the student is for an exam, from 0 to 100. No UI and no database here.
//   50 points: finished chapters
//   30 points: how well the flashcards are remembered
//   20 points: study time of the last 14 days, full at 10 hours

export const POINTS = { chapters: 50, cards: 30, time: 20 };
export const FULL_MINUTES = 600;
const TIME_DAYS = 14;
const CARD_MINUTES = 0.5; // about 30 seconds for one card
const FOCUS_MINUTES = 25;

// The chance that the student still knows a card, from 0 to 1.
// Forgetting curve: 100% right after a review, 90% on the day the card comes back, then lower.
export function cardMemory(card, now = new Date()) {
  if (!card.next_review_at) return 0; // never reviewed
  const gap = Math.max(1, card.interval_days);
  const daysSince = Math.max(0, gap - daysUntil(card.next_review_at, now));
  return 0.9 ** (daysSince / gap);
}

// The numbers behind the score of one subject.
function measure(subject, decks, sessions, now) {
  const cards = decks.filter((deck) => deck.subject_id === subject.id).flatMap((deck) => deck.flashcards);
  const minutes = sessions
    .filter((item) => item.subject_id === subject.id && daysUntil(item.ended_at, now) > -TIME_DAYS)
    .reduce((sum, item) => sum + item.duration_minutes, 0);
  const known = cards.reduce((sum, card) => sum + cardMemory(card, now), 0);

  return {
    cards,
    due: cards.filter((card) => isCardDue(card, now)),
    minutes,
    memory: cards.length > 0 ? known / cards.length : 0,
  };
}

// { score, chapters, cards, time, minutes, memory, cardCount }. The three parts add up to the score.
export function readiness(subject, decks, sessions, now = new Date()) {
  const { cards, minutes, memory } = measure(subject, decks, sessions, now);
  const parts = {
    chapters: Math.round(POINTS.chapters * chapterProgress(subject.chapters)),
    cards: Math.round(POINTS.cards * memory),
    time: Math.round(POINTS.time * Math.min(1, minutes / FULL_MINUTES)),
  };
  return {
    ...parts,
    score: parts.chapters + parts.cards + parts.time,
    minutes,
    memory,
    cardCount: cards.length,
  };
}

// What to do next, best first. The best step gives the most points for each minute.
// Each step is { type, title, minutes, points }, and a cards step also has its deckId.
export function nextSteps(subject, decks, sessions, now = new Date()) {
  const { cards, due, minutes } = measure(subject, decks, sessions, now);
  const steps = [];

  if (due.length > 0) {
    const forgotten = due.reduce((sum, card) => sum + 1 - cardMemory(card, now), 0);
    const dueIn = (deck) => deck.flashcards.filter((card) => isCardDue(card, now)).length;
    const deck = decks
      .filter((item) => item.subject_id === subject.id)
      .sort((a, b) => dueIn(b) - dueIn(a))[0];
    steps.push({
      type: 'cards',
      deckId: deck.id,
      title: `Review ${due.length} ${due.length === 1 ? 'card' : 'cards'}`,
      minutes: Math.max(1, Math.round(due.length * CARD_MINUTES)),
      points: (POINTS.cards * forgotten) / cards.length,
    });
  }

  const chapter = subject.chapters[nextStop(subject.chapters)];
  if (chapter) {
    steps.push({
      type: 'chapter',
      title: chapter.title,
      minutes: FOCUS_MINUTES,
      points: POINTS.chapters / subject.chapters.length,
    });
  }

  if (minutes < FULL_MINUTES) {
    const added = Math.min(FOCUS_MINUTES, FULL_MINUTES - minutes);
    steps.push({
      type: 'focus',
      title: 'Focus session',
      minutes: FOCUS_MINUTES,
      points: (POINTS.time * added) / FULL_MINUTES,
    });
  }

  return steps
    .sort((a, b) => b.points / b.minutes - a.points / a.minutes)
    .map((step) => ({ ...step, points: Math.max(1, Math.round(step.points)) }));
}
