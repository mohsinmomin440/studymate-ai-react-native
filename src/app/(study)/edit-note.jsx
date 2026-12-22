import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { deleteNote, getNote, saveNote } from '@/api/notes';
import Button from '@/components/ui/Button';
import DeleteButton from '@/components/ui/DeleteButton';
import ErrorText from '@/components/ui/ErrorText';
import Input from '@/components/ui/Input';
import QueryState from '@/components/ui/QueryState';
import Screen from '@/components/ui/Screen';
import SubjectChips from '@/components/subjects/SubjectChips';
import { useSave } from '@/lib/queries';
import { useTheme } from '@/context/settings';

// Write a new note (?subjectId=...) or edit one (?id=...).
export default function EditNote() {
  const { text } = useTheme();
  const { id, subjectId } = useLocalSearchParams();
  const note = useQuery({ queryKey: ['note', id], queryFn: () => getNote(id), enabled: !!id });

  return (
    <Screen title={id ? 'Edit note' : 'New note'} back scroll>
      {!id && <Form subjectId={subjectId ?? null} />}
      {id && note.data && <Form note={note.data} subjectId={note.data.subject_id} />}
      {id && note.data === null && <Text style={text.body}>This note was not found.</Text>}
      {id && note.data === undefined && <QueryState query={note} />}
    </Screen>
  );
}

function Form({ note, subjectId }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const isPdf = note?.doc_type === 'pdf';

  const [title, setTitle] = useState(note?.title ?? '');
  const [body, setBody] = useState(note?.body_text ?? '');
  const [subject, setSubject] = useState(subjectId);
  const [errors, setErrors] = useState({});

  const save = useSave(saveNote, ['notes', 'note'], (id, values) => {
    if (note) {
      // Show the saved text at once. The note is also loaded again in the background.
      queryClient.setQueryData(['note', id], (old) => ({ ...old, ...values }));
      router.back();
    } else {
      router.replace(`/note/${id}`);
    }
  });
  // The note screen is under this one, so close both.
  const remove = useSave(deleteNote, ['notes'], () =>
    router.dismissTo(note.subject_id ? `/subject/${note.subject_id}` : '/subjects')
  );

  function check() {
    if (save.isPending) return;
    const found = {
      title: title.trim() ? '' : 'Write a title.',
      body: isPdf || body.trim() ? '' : 'Write your note.',
    };
    setErrors(found);
    if (found.title || found.body) return;

    const values = { id: note?.id, title: title.trim(), subject_id: subject };
    // Send the text only when it changed. The text of a PDF cannot be edited.
    if (!isPdf && body.trim() !== note?.body_text) values.body_text = body.trim();
    save.mutate(values);
  }

  return (
    <>
      <Input
        label="Title"
        placeholder="Example: Normal forms"
        value={title}
        onChangeText={setTitle}
        error={errors.title}
        maxLength={240}
      />
      <SubjectChips value={subject} onChange={setSubject} />
      {!isPdf && (
        <Input
          label="Note"
          placeholder="Write or paste your note here"
          value={body}
          onChangeText={setBody}
          error={errors.body}
          multiline
          textAlignVertical="top"
          style={styles.body}
        />
      )}
      <ErrorText error={save.error ?? remove.error} />
      <Button title="Save note" onPress={check} loading={save.isPending} />
      {note && (
        <DeleteButton
          title="Delete note"
          question="Delete this note and its summary? Its flashcards stay."
          onDelete={() => remove.mutate(note)}
          loading={remove.isPending}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  body: { minHeight: 260 },
});
