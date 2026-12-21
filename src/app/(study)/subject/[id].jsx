import { useLocalSearchParams, useRouter } from 'expo-router';
import Camera from 'lucide-react-native/icons/camera';
import ListPlus from 'lucide-react-native/icons/list-plus';
import Pencil from 'lucide-react-native/icons/pencil';
import Plus from 'lucide-react-native/icons/plus';
import Route from 'lucide-react-native/icons/route';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { addChapter, deleteChapter, updateChapter } from '@/api/subjects';
import DecksList from '@/components/flashcards/DecksList';
import NotesList from '@/components/notes/NotesList';
import Gauge from '@/components/readiness/Gauge';
import ReadinessSheet from '@/components/readiness/ReadinessSheet';
import ChapterLine from '@/components/subjects/ChapterLine';
import RouteSheet from '@/components/subjects/RouteSheet';
import SubjectSheet from '@/components/subjects/SubjectSheet';
import SyllabusSheet from '@/components/subjects/SyllabusSheet';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Chips from '@/components/ui/Chips';
import DeleteButton from '@/components/ui/DeleteButton';
import EmptyState from '@/components/ui/EmptyState';
import ErrorText from '@/components/ui/ErrorText';
import Input from '@/components/ui/Input';
import Loading from '@/components/ui/Loading';
import QueryState from '@/components/ui/QueryState';
import Screen from '@/components/ui/Screen';
import Sheet from '@/components/ui/Sheet';
import { useTheme } from '@/context/settings';
import { useDecks, useExams, useNotes, useSave, useSessions, useSubjects } from '@/lib/queries';
import { daysUntil } from '@/lib/study/dates';
import { nextExam } from '@/lib/study/exams';
import { examForecast, nextSteps, readiness } from '@/lib/study/readiness';
import { toHex } from '@/lib/subjectLook';
import { space } from '@/lib/theme';

export default function Subject() {
  const { text } = useTheme();
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const subjects = useSubjects();
  const exams = useExams();
  const notes = useNotes();
  const decks = useDecks();
  const sessions = useSessions();
  const subject = subjects.data?.find((item) => item.id === id);

  const [tab, setTab] = useState('chapters');
  const [explaining, setExplaining] = useState(false);
  const [editing, setEditing] = useState(false);
  // null: closed, {}: new chapter, { id, title }: edit this chapter
  const [chapter, setChapter] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [routing, setRouting] = useState(false);

  function leave() {
    if (router.canGoBack()) router.back();
    else router.replace('/subjects');
  }

  if (!subject) {
    return (
      <Screen title="Subject" back scroll>
        <QueryState query={subjects}>
          {subjects.isFetching ? <Loading /> : <Text style={text.body}>This subject was not found.</Text>}
        </QueryState>
      </Screen>
    );
  }

  const { chapters } = subject;
  const nextOrder = Math.max(-1, ...chapters.map((item) => item.order_index)) + 1;
  const done = chapters.filter((item) => item.is_completed).length;
  const exam = nextExam((exams.data ?? []).filter((item) => item.subject_id === id));

  // The score needs all the data. Without it a wrong low number would be shown.
  const ready = decks.data && sessions.data && readiness(subject, decks.data, sessions.data);

  // "Notes 4", or only "Notes" while loading
  const withCount = (title, list) =>
    list ? `${title} ${list.filter((item) => item.subject_id === id).length}` : title;

  return (
    <Screen
      title={subject.name}
      note={chapters.length > 0 ? `${done} of ${chapters.length} chapters done` : ''}
      color={toHex(subject.color_hex)}
      back
      scroll
      action={{ icon: Pencil, label: 'Edit subject', onPress: () => setEditing(true) }}
    >
      {ready && (
        <Card onPress={() => setExplaining(true)} label="See your readiness score" style={styles.ready}>
          <Gauge score={ready.score} size={72} />
          <View style={styles.words}>
            <Text style={text.button}>Ready for the exam</Text>
            <Text style={text.small}>See how to raise this score</Text>
          </View>
        </Card>
      )}

      <Chips
        value={tab}
        onChange={setTab}
        options={[
          { value: 'chapters', title: 'Chapters' },
          { value: 'notes', title: withCount('Notes', notes.data) },
          { value: 'cards', title: withCount('Decks', decks.data) },
        ]}
      />

      {tab === 'chapters' && chapters.length === 0 && (
        <EmptyState
          icon={ListPlus}
          title="No chapters yet"
          message="Each chapter is a stop on the way to the exam."
          buttonTitle="Add chapter"
          onPress={() => setChapter({})}
        />
      )}
      {tab === 'chapters' && chapters.length > 0 && (
        <>
          <Card>
            <ChapterLine subject={subject} exam={exam} onEdit={setChapter} />
          </Card>
          {exam && daysUntil(exam.exam_at) > 0 && done < chapters.length && (
            <Button title="Plan route to exam" icon={Route} onPress={() => setRouting(true)} />
          )}
          <Button title="Add chapter" type="dark" icon={Plus} onPress={() => setChapter({})} />
        </>
      )}
      {tab === 'chapters' && (
        <Button title="Add from syllabus photo" type="plain" icon={Camera} onPress={() => setScanning(true)} />
      )}
      {tab === 'notes' && <NotesList subjectId={subject.id} />}
      {tab === 'cards' && <DecksList subjectId={subject.id} />}

      {routing && <RouteSheet subject={subject} exam={exam} onClose={() => setRouting(false)} />}
      {scanning && (
        <SyllabusSheet subjectId={subject.id} nextOrder={nextOrder} onClose={() => setScanning(false)} />
      )}
      {explaining && (
        <ReadinessSheet
          subject={subject}
          forecast={exam && examForecast(subject, decks.data, sessions.data, exam.exam_at)}
          ready={ready}
          steps={nextSteps(subject, decks.data, sessions.data)}
          onClose={() => setExplaining(false)}
        />
      )}
      {editing && (
        <SubjectSheet subject={subject} onClose={() => setEditing(false)} onDeleted={leave} />
      )}
      {chapter && (
        <ChapterSheet
          chapter={chapter}
          subjectId={subject.id}
          nextOrder={nextOrder}
          onClose={() => setChapter(null)}
        />
      )}
    </Screen>
  );
}

function ChapterSheet({ chapter, subjectId, nextOrder, onClose }) {
  const isNew = !chapter.id;
  const [title, setTitle] = useState(chapter.title ?? '');
  const [error, setError] = useState('');

  const save = useSave(
    () =>
      isNew
        ? addChapter(subjectId, title, nextOrder)
        : updateChapter(chapter.id, { title: title.trim() }),
    ['subjects'],
    onClose
  );
  const remove = useSave(() => deleteChapter(chapter.id), ['subjects'], onClose);

  function check() {
    if (save.isPending) return;
    if (title.trim()) save.mutate();
    else setError('Write a chapter name.');
  }

  return (
    <Sheet title={isNew ? 'New chapter' : 'Edit chapter'} onClose={onClose}>
      <Input
        label="Chapter name"
        placeholder="Example: Normalization"
        value={title}
        onChangeText={setTitle}
        onSubmitEditing={check}
        error={error}
        maxLength={180}
        autoFocus
      />
      <ErrorText error={save.error ?? remove.error} />
      <Button title="Save chapter" onPress={check} loading={save.isPending} />
      {!isNew && (
        <DeleteButton
          title="Delete chapter"
          question="Delete this chapter?"
          onDelete={() => remove.mutate()}
          loading={remove.isPending}
        />
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  ready: { flexDirection: 'row', alignItems: 'center', gap: space.lg },
  words: { flex: 1 },
});
