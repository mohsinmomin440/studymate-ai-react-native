import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import ArrowRight from 'lucide-react-native/icons/arrow-right';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import ChartColumn from 'lucide-react-native/icons/chart-column';
import Plus from 'lucide-react-native/icons/plus';
import Timer from 'lucide-react-native/icons/timer';
import WandSparkles from 'lucide-react-native/icons/wand-sparkles';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getProfile } from '@/api/profile';
import MetroMap from '@/components/metro/MetroMap';
import BoardTask from '@/components/tasks/BoardTask';
import TaskSheet from '@/components/tasks/TaskSheet';
import BoardButton from '@/components/ui/BoardButton';
import ErrorText from '@/components/ui/ErrorText';
import QueryState from '@/components/ui/QueryState';
import { makeStyles, useTheme } from '@/context/settings';
import { useExams, useSubjects, useTasks } from '@/lib/queries';
import { greeting } from '@/lib/study/dates';
import { examCountdown, homeTitle, nextExam } from '@/lib/study/exams';
import { nextStop } from '@/lib/study/metro';
import { groupTasks } from '@/lib/study/tasks';
import { toHex } from '@/lib/subjectLook';
import { radius, space, tabBarSpace } from '@/lib/theme';

const SHORTCUTS = [
  { title: 'Focus', icon: Timer, path: '/focus' },
  { title: 'Exams', icon: CalendarDays, path: '/exams' },
  { title: 'Planner', icon: WandSparkles, path: '/planner' },
  { title: 'Stats', icon: ChartColumn, path: '/stats' },
];

export default function Home() {
  const { colors, text } = useTheme();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [adding, setAdding] = useState(false);

  const profile = useQuery({ queryKey: ['profile'], queryFn: getProfile });
  const exams = useExams();
  const subjects = useSubjects();
  const tasks = useTasks();

  // The main line of the map is the subject of the next exam.
  const exam = nextExam(exams.data ?? []);
  const subject = subjects.data?.find((item) => item.id === exam?.subject_id);
  const others = (subjects.data ?? []).filter((item) => item !== subject);
  const lineColor = (id) => {
    const found = subjects.data?.find((item) => item.id === id);
    return found && toHex(found.color_hex);
  };

  const firstName = profile.data?.full_name.trim().split(' ')[0];
  const today = groupTasks(tasks.data ?? []).today;
  const error = exams.error ?? subjects.error ?? profile.error;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.scroll} bounces={false}>
      <View style={[styles.top, { paddingTop: insets.top + space.md }]}>
        <View style={styles.flex}>
          <Text style={text.bodyMedium}>
            {greeting()}
            {firstName ? `, ${firstName}` : ''}
          </Text>
          <Text style={text.title} accessibilityRole="header">
            {homeTitle(exam, subject?.chapters ?? [])}
          </Text>
        </View>
        {exam && <Text style={styles.countdown}>{examCountdown(exam.exam_at)}</Text>}
      </View>

      <MetroMap main={subject ?? null} others={others} />
      {error && (
        <View style={styles.error}>
          <ErrorText error={error} />
        </View>
      )}
      {exams.data && subjects.data && <NextStop exam={exam} subject={subject} />}

      <View style={styles.shortcuts}>
        {SHORTCUTS.map(({ title, icon: Icon, path }) => (
          <Pressable
            key={title}
            onPress={() => router.push(path)}
            style={({ pressed }) => [styles.shortcut, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel={title}
          >
            <Icon size={23} color={colors.accent} />
            <Text style={styles.shortcutText} numberOfLines={1}>
              {title}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={[styles.board, { paddingBottom: insets.bottom + tabBarSpace }]}>
        <View style={styles.boardTop}>
          <Text style={[text.heading, styles.boardTitle]} accessibilityRole="header">
            Today
          </Text>
          <BoardButton icon={Plus} label="Add task" onPress={() => setAdding(true)} />
        </View>
        <QueryState query={tasks}>
          {today.length === 0 && <Text style={[text.body, styles.empty]}>No tasks for today.</Text>}
          {today.map((task) => (
            <BoardTask key={task.id} task={task} color={lineColor(task.subject_id)} />
          ))}
        </QueryState>
      </View>

      {adding && <TaskSheet onClose={() => setAdding(false)} />}
    </ScrollView>
  );
}

// The main button of Home: the next thing to do for the exam.
function NextStop({ exam, subject }) {
  const { colors, text } = useTheme();
  const styles = useStyles();
  const router = useRouter();
  const step = findNextStep(exam, subject);

  return (
    <Pressable
      onPress={() => router.push(step.path)}
      style={({ pressed }) => [styles.next, pressed && styles.nextPressed]}
      accessibilityRole="button"
      accessibilityLabel={`${step.note}: ${step.title}`}
    >
      <View style={styles.flex}>
        <Text style={[text.bodyMedium, styles.onSignal]}>{step.note}</Text>
        <Text style={[text.title, styles.nextTitle]} numberOfLines={2}>
          {step.title}
        </Text>
      </View>
      <View style={styles.arrow}>
        <ArrowRight size={26} color={colors.signal} strokeWidth={3} />
      </View>
    </Pressable>
  );
}

function findNextStep(exam, subject) {
  if (!exam) return { note: 'No exam yet', title: 'Add your next exam', path: '/exams' };
  if (!subject) return { note: exam.title, title: 'Choose a subject', path: '/exams' };

  const path = `/subject/${subject.id}`;
  const { chapters } = subject;
  if (chapters.length === 0) return { note: subject.name, title: 'Add chapters', path };

  const next = chapters[nextStop(chapters)];
  if (!next) return { note: 'All chapters done', title: 'Revise for the exam', path };
  return { note: 'Next stop', title: next.title, path };
}

const useStyles = makeStyles(({ colors, text }) => ({
  // The board color is behind everything, so there is no white gap at the bottom.
  screen: { flex: 1, backgroundColor: colors.board },
  scroll: { flexGrow: 1 },
  flex: { flex: 1 },
  top: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: space.md,
    paddingHorizontal: space.side,
    paddingBottom: space.md,
    backgroundColor: colors.sheet,
  },
  countdown: {
    ...text.button,
    fontSize: 15,
    overflow: 'hidden',
    borderRadius: 8,
    backgroundColor: colors.sign,
    color: colors.white,
    paddingHorizontal: space.md,
    paddingVertical: 6,
  },
  error: { padding: space.side, backgroundColor: colors.sheet },
  next: {
    minHeight: 88,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingHorizontal: space.side,
    paddingVertical: space.md,
    backgroundColor: colors.signal,
  },
  nextPressed: { backgroundColor: colors.signalPressed },
  onSignal: { color: colors.onSignal },
  nextTitle: { color: colors.onSignal, fontSize: 25, lineHeight: 31 },
  arrow: {
    width: 52,
    height: 52,
    borderRadius: radius.button,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shortcuts: {
    flexDirection: 'row',
    gap: space.sm,
    paddingHorizontal: space.side,
    paddingVertical: space.md,
    backgroundColor: colors.sheet,
  },
  shortcut: {
    flex: 1,
    minHeight: 72,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.xs,
    borderRadius: radius.card,
    backgroundColor: colors.soft,
  },
  pressed: { opacity: 0.7 },
  shortcutText: { ...text.bodyMedium, fontSize: 14 },
  board: { flexGrow: 1, paddingHorizontal: space.side, paddingTop: space.md, backgroundColor: colors.board },
  boardTop: { flexDirection: 'row', alignItems: 'center', marginBottom: space.sm },
  boardTitle: { flex: 1, color: colors.white },
  empty: { color: colors.boardText, paddingVertical: space.sm },
}));
