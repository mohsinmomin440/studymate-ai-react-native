import { useRouter } from 'expo-router';
import BookOpen from 'lucide-react-native/icons/book-open';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import CircleDot from 'lucide-react-native/icons/circle-dot';
import FileText from 'lucide-react-native/icons/file-text';
import Layers from 'lucide-react-native/icons/layers';
import ListChecks from 'lucide-react-native/icons/list-checks';
import { useState } from 'react';
import { Text } from 'react-native';
import Input from '@/components/ui/Input';
import LinkRow from '@/components/ui/LinkRow';
import Screen from '@/components/ui/Screen';
import { useTheme } from '@/context/settings';
import { useDecks, useExams, useNotes, useSubjects, useTasks } from '@/lib/queries';
import { searchAll } from '@/lib/study/search';

const ICONS = {
  Subject: BookOpen,
  Chapter: CircleDot,
  Note: FileText,
  Flashcards: Layers,
  Task: ListChecks,
  Exam: CalendarDays,
};
const MOST = 30;

// Finds subjects, chapters, notes, decks, tasks and exams by name.
export default function Search() {
  const { text } = useTheme();
  const router = useRouter();
  const [words, setWords] = useState('');
  const results = searchAll(words, {
    subjects: useSubjects().data,
    tasks: useTasks().data,
    exams: useExams().data,
    notes: useNotes().data,
    decks: useDecks().data,
  });

  function open({ path }) {
    // Tasks is a tab, so go back to it. push would open a second copy of the tabs.
    if (path === '/tasks') router.dismissTo(path);
    else router.push(path);
  }

  return (
    <Screen title="Search" back scroll>
      <Input
        label="Search everything"
        placeholder="Example: joins"
        value={words}
        onChangeText={setWords}
        autoCorrect={false}
        autoFocus
        maxLength={100}
      />
      {words.trim() === '' && (
        <Text style={text.body}>Find subjects, chapters, notes, flashcards, tasks and exams by name.</Text>
      )}
      {words.trim() !== '' && results.length === 0 && <Text style={text.body}>Nothing found.</Text>}
      {results.slice(0, MOST).map((item) => (
        <LinkRow
          key={`${item.type} ${item.id}`}
          icon={ICONS[item.type]}
          title={item.title}
          note={item.note}
          onPress={() => open(item)}
        />
      ))}
      {results.length > MOST && <Text style={text.small}>Write more letters to see fewer results.</Text>}
    </Screen>
  );
}
