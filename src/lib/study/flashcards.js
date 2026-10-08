import { addDays, daysUntil } from './dates.js';

// When a card is due and the SM-2 algorithm. No UI and no database here.

// A new card has no date yet, so it is due at once.
export function isCardDue(card, now = new Date()) {
  return !card.next_review_at || daysUntil(card.next_review_at, now) <= 0;
}

// quality is how well the student knew the card, from 0 to 5.
// saved is the value kept in flashcard_reviews.rating.
export const ANSWERS = {
  again: { quality: 1, saved: 'difficult' },
  good: { quality: 4, saved: 'medium' },
  easy: { quality: 5, saved: 'easy' },
};

// SM-2 algorithm. Returns the new values of a card after Again, Good or Easy.
export function scheduleCard(card, answer, now = new Date()) {
  const { quality } = ANSWERS[answer];
  const knewIt = quality >= 3;

  let interval = 1; // days until the next review
  if (knewIt && card.repetitions === 1) interval = 6;
  if (knewIt && card.repetitions > 1) {
    interval = Math.max(1, Math.round(card.interval_days * card.ease_factor));
  }

  // Easy cards get longer gaps, hard cards get shorter gaps. Never below 1.3.
  const miss = 5 - quality;
  const ease = card.ease_factor + 0.1 - miss * (0.08 + miss * 0.02);

  return {
    repetitions: knewIt ? card.repetitions + 1 : 0,
    interval_days: interval,
    ease_factor: Math.max(1.3, Math.round(ease * 100) / 100),
    next_review_at: addDays(now, interval).toISOString(),
  };
}

// A weak card was forgotten (Again makes its ease lower than 2.5),
// and the student has not yet known it 3 times in a row.
export function isCardWeak(card) {
  return card.ease_factor < 2.5 && card.repetitions < 3;
}

// Decks with weak cards, the weakest first: { id, title, weak, total }
export function weakDecks(decks) {
  return decks
    .map((deck) => ({
      id: deck.id,
      title: deck.title,
      weak: deck.flashcards.filter(isCardWeak).length,
      total: deck.flashcards.length,
    }))
    .filter((deck) => deck.weak > 0)
    .sort((a, b) => b.weak / b.total - a.weak / a.total);
}
