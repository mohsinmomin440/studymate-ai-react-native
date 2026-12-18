import { useRouter } from 'expo-router';
import BookOpen from 'lucide-react-native/icons/book-open';
import Plus from 'lucide-react-native/icons/plus';
import { useState } from 'react';
import { Text, View } from 'react-native';
import Appear from '@/components/ui/Appear';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import DecksList from '@/components/flashcards/DecksList';
import EmptyState from '@/components/ui/EmptyState';
import MetroMap from '@/components/metro/MetroMap';
import NotesList from '@/components/notes/NotesList';
import ProgressBar from '@/components/ui/ProgressBar';
import QueryState from '@/components/ui/QueryState';
import Screen from '@/components/ui/Screen';
import SubjectIcon from '@/components/subjects/SubjectIcon';
import SubjectSheet from '@/components/subjects/SubjectSheet';
import { useDecks, useExams, useNotes, useSubjects } from '@/lib/queries';
import { chapterProgress, nextExam } from '@/lib/study/exams';
import { toHex } from '@/lib/subjectLook';
import { makeStyles, useTheme } from '@/context/settings';
import { radius, space } from '@/lib/theme';

export default function Subjects() {
  const styles = useStyles();
  const router = useRouter();
  const exams = useExams();
  const subjects = useSubjects();
  const notes = useNotes();
  const decks = useDecks();
  const [adding, setAdding] = useState(false);

  // Notes and decks stay when their subject is deleted. Show them here, so they are not lost.
  const looseNotes = notes.data?.some((note) => !note.subject_id);
  const looseDecks = decks.data?.some((deck) => !deck.subject_id);

  // The main line of the map is the subject of the next exam, or the first subject.
  const examSubject = nextExam(exams.data ?? [])?.subject_id;
  const main = subjects.data?.find((item) => item.id === examSubject) ?? subjects.data?.[0];
  const others = (subjects.data ?? []).filter((item) => item !== main);

  const openSubject = (id) => router.push(`/subject/${id}`);

  return (
    <Screen title="Subjects" note="Each subject is one line" tab scroll>
      <QueryState query={subjects}>
        {subjects.data?.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No subjects yet"
            message="Add a subject, then add its chapters."
            buttonTitle="Add subject"
            onPress={() => setAdding(true)}
          />
        ) : (
          <>
            <View style={styles.map}>
              <MetroMap main={main} others={others} />
            </View>
            {subjects.data?.map((subject, index) => (
              <Appear key={subject.id} index={index + 1}>
                <SubjectCard subject={subject} onPress={() => openSubject(subject.id)} />
              </Appear>
            ))}
            <Button title="Add subject" icon={Plus} onPress={() => setAdding(true)} />
          </>
        )}
      </QueryState>

      {looseNotes && <NotesList subjectId={null} />}
      {looseDecks && <DecksList subjectId={null} />}

      {adding && <SubjectSheet onClose={() => setAdding(false)} onSaved={openSubject} />}
    </Screen>
  );
}

function SubjectCard({ subject, onPress }) {
  const { text } = useTheme();
  const styles = useStyles();
  const { chapters } = subject;
  const done = chapters.filter((chapter) => chapter.is_completed).length;

  return (
    <Card onPress={onPress} label={subject.name} style={styles.card}>
      <SubjectIcon icon={subject.icon_name} color={subject.color_hex} />
      <View style={styles.words}>
        <Text style={text.button}>{subject.name}</Text>
        <Text style={text.small}>
          {chapters.length === 0 ? 'No chapters yet' : `${done} of ${chapters.length} chapters done`}
        </Text>
        {chapters.length > 0 && (
          <ProgressBar value={chapterProgress(chapters)} color={toHex(subject.color_hex)} />
        )}
      </View>
    </Card>
  );
}

const useStyles = makeStyles(() => ({
  map: { borderRadius: radius.card, overflow: 'hidden' },
  card: { flexDirection: 'row', alignItems: 'center', gap: space.lg },
  words: { flex: 1, gap: space.xs },
}));
