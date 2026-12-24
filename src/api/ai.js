import { supabase } from '@/lib/supabase';

// Calls an Edge Function and returns its data. The login token is added automatically.
export async function callFunction(name, body, failMessage = 'AI could not answer. Try again.') {
  const { data, error } = await supabase.functions.invoke(name, { body });
  if (!error) return data.data;

  if (error.name === 'FunctionsFetchError') {
    throw new Error('No internet. Check your connection and try again.');
  }

  // Our functions reply with { error: { code, message } }. A 5xx message is not for students.
  const status = error.context?.status;
  const reply = await error.context?.json().catch(() => null);
  if (status < 500 && reply?.error?.message) throw reply.error;
  throw new Error(failMessage);
}

// Returns { summary, keyPoints }. The server saves them too, and prepares the note for questions.
export function makeSummary(documentId) {
  return callFunction('summarize-document', { documentId });
}

// Returns { answer, groundedInDocument }.
export function askNote(documentId, question) {
  return callFunction('document-question-answering', { documentId, question });
}

// Returns a list of { front, back }. sourceText can be empty.
export async function makeCards(topic, sourceText, count) {
  const { cards } = await callFunction('generate-flashcards', {
    topic,
    sourceText: sourceText.slice(0, 12000), // the server's limit
    count,
  });
  return cards;
}

// Returns { conversationId, reply, followUps }. conversationId null starts a new chat.
export function askGuide({ conversationId, message }) {
  return callFunction('ai-chat', { conversationId, message });
}

// Returns { title, blocks }. The plan is not saved yet.
export function makePlan(input) {
  return callFunction('generate-study-plan', input);
}
