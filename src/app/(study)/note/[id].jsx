import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Layers from 'lucide-react-native/icons/layers';
import Pencil from 'lucide-react-native/icons/pencil';
import { useState } from 'react';
import { Text } from 'react-native';
import { getNote, getSummary } from '@/api/notes';
import Button from '@/components/ui/Button';
import DeckSheet from '@/components/flashcards/DeckSheet';
import NoteQuestion from '@/components/notes/NoteQuestion';
import NoteSummary from '@/components/notes/NoteSummary';
import NoteText from '@/components/notes/NoteText';
import QueryState from '@/components/ui/QueryState';
import Screen from '@/components/ui/Screen';
import { useTheme } from '@/context/settings';

export default function Note() {
  const { text } = useTheme();
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const note = useQuery({ queryKey: ['note', id], queryFn: () => getNote(id) });
  const summary = useQuery({ queryKey: ['summary', id], queryFn: () => getSummary(id) });
  const [makingCards, setMakingCards] = useState(false);

  if (!note.data) {
    return (
      <Screen title="Note" back scroll>
        {note.data === null ? (
          <Text style={text.body}>This note was not found.</Text>
        ) : (
          <QueryState query={note} />
        )}
      </Screen>
    );
  }

  const { title, subject_id, body_text, extracted_text } = note.data;

  return (
    <Screen
      title={title}
      back
      scroll
      action={{
        icon: Pencil,
        label: 'Edit note',
        onPress: () => router.push(`/edit-note?id=${id}`),
      }}
    >
      <NoteSummary note={note.data} summary={summary} />
      {/* Making the summary also prepares the note for questions. */}
      {summary.data && <NoteQuestion noteId={id} />}
      <Button
        title="Make flashcards"
        type={summary.data ? 'primary' : 'plain'}
        icon={Layers}
        onPress={() => setMakingCards(true)}
      />

      <Text style={text.heading} accessibilityRole="header">
        {extracted_text ? 'Text of the PDF' : 'Note'}
      </Text>
      <NoteText words={extracted_text || body_text || ''} />

      {makingCards && (
        <DeckSheet note={note.data} subjectId={subject_id} onClose={() => setMakingCards(false)} />
      )}
    </Screen>
  );
}
