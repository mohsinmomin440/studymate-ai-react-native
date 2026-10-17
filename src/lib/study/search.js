// Search in the lists that are already on the phone, so it also works without internet.
// No UI and no database here.

// Results as { type, id, title, note, path }. Every word must be in the title or in the note.
// A title that starts with the words comes first.
export function searchAll(words, { subjects = [], tasks = [], exams = [], notes = [], decks = [] }) {
  const wanted = words.toLowerCase().split(/\s+/).filter(Boolean);
  if (wanted.length === 0) return [];
  const nameOf = (id) => subjects.find((subject) => subject.id === id)?.name ?? '';

  const all = [
    ...subjects.map(({ id, name }) => ({ type: 'Subject', id, title: name, path: `/subject/${id}` })),
    ...subjects.flatMap((subject) =>
      subject.chapters.map(({ id, title }) => ({
        type: 'Chapter', id, title, subject: subject.name, path: `/subject/${subject.id}`,
      }))
    ),
    ...notes.map(({ id, title, subject_id }) => ({
      type: 'Note', id, title, subject: nameOf(subject_id), path: `/note/${id}`,
    })),
    ...decks.map(({ id, title, subject_id }) => ({
      type: 'Flashcards', id, title, subject: nameOf(subject_id), path: `/deck/${id}`,
    })),
    ...tasks.map(({ id, title, subject_id }) => ({
      type: 'Task', id, title, subject: nameOf(subject_id), path: '/tasks',
    })),
    ...exams.map(({ id, title, subject_name }) => ({
      type: 'Exam', id, title, subject: subject_name, path: '/exams',
    })),
  ].map(({ subject, ...item }) => ({ ...item, note: [item.type, subject].filter(Boolean).join('  ·  ') }));

  const starts = (item) => item.title.toLowerCase().startsWith(wanted.join(' '));
  return all
    .filter((item) => {
      const text = `${item.title} ${item.note}`.toLowerCase();
      return wanted.every((word) => text.includes(word));
    })
    .sort((a, b) => starts(b) - starts(a));
}
