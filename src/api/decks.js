import { endOfDay } from '@/lib/study/dates';
import { ANSWERS, scheduleCard } from '@/lib/study/flashcards';
import { supabase } from '@/lib/supabase';
import { makeCards } from '@/api/ai';
import { getUserId } from '@/api/auth';

// All decks, newest first. Each card has only what the due count, weak topics and readiness score need.
export async function getDecks() {
  const { data, error } = await supabase
    .from('flashcard_decks')
    .select('id, title, subject_id, flashcards(next_review_at, interval_days, ease_factor, repetitions)')
    .is('deleted_at', null)
    .is('flashcards.deleted_at', null)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}

// Makes a deck and returns its id. With count 0 the student writes the cards.
export async function addDeck({ title, subjectId, sourceText, count }) {
  // Ask the AI first, so a failed request does not leave an empty deck.
  const cards = count > 0 ? await makeCards(title, sourceText, count) : [];
  const userId = await getUserId();

  const { data: deck, error } = await supabase
    .from('flashcard_decks')
    .insert({ user_id: userId, subject_id: subjectId, title })
    .select('id')
    .single();
  if (error) throw error;

  if (cards.length > 0) {
    const { error: cardsError } = await supabase.from('flashcards').insert(
      cards.map((card) => ({
        deck_id: deck.id,
        user_id: userId,
        front_text: card.front,
        back_text: card.back,
      }))
    );
    if (cardsError) {
      await deleteDeck(deck.id);
      throw cardsError;
    }
  }
  return deck.id;
}

export async function updateDeck({ id, ...values }) {
  const { error } = await supabase.from('flashcard_decks').update(values).eq('id', id);
  if (error) throw error;
}

// Its cards are deleted too.
export async function deleteDeck(id) {
  const { error } = await supabase.from('flashcard_decks').delete().eq('id', id);
  if (error) throw error;
}

export async function getCards(deckId) {
  const { data, error } = await supabase
    .from('flashcards')
    .select('id, front_text, back_text, repetitions, interval_days, ease_factor, next_review_at')
    .eq('deck_id', deckId)
    .is('deleted_at', null)
    .order('created_at')
    .order('id'); // AI cards are saved at the same moment
  if (error) throw error;
  return data;
}

// Cards of all decks that are due today, late or new, with the title of their deck.
export async function getDueCards() {
  const { data, error } = await supabase
    .from('flashcards')
    .select(
      'id, front_text, back_text, repetitions, interval_days, ease_factor, next_review_at, flashcard_decks!inner(title)'
    )
    .is('deleted_at', null)
    .is('flashcard_decks.deleted_at', null)
    .or(`next_review_at.is.null,next_review_at.lte."${endOfDay().toISOString()}"`)
    .order('next_review_at')
    .limit(200);
  if (error) throw error;
  return data;
}

// Adds a new card, or updates it when it has an id.
export async function saveCard({ id, ...values }) {
  const table = supabase.from('flashcards');
  const { error } = id
    ? await table.update(values).eq('id', id)
    : await table.insert({ ...values, user_id: await getUserId() });
  if (error) throw error;
}

export async function deleteCard(id) {
  const { error } = await supabase.from('flashcards').delete().eq('id', id);
  if (error) throw error;
}

// answer is "again", "good" or "easy". Saves the next date and the answer.
export async function reviewCard({ card, answer }) {
  const userId = await getUserId();
  // Both at the same time, so the next card opens sooner.
  const [saved, log] = await Promise.all([
    supabase.from('flashcards').update(scheduleCard(card, answer)).eq('id', card.id),
    supabase
      .from('flashcard_reviews')
      .insert({ flashcard_id: card.id, user_id: userId, rating: ANSWERS[answer].saved }),
  ]);
  if (saved.error) throw saved.error;
  if (log.error) throw log.error;
}
