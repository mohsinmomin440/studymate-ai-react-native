import { useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import ChartColumn from 'lucide-react-native/icons/chart-column';
import Plus from 'lucide-react-native/icons/plus';
import Timer from 'lucide-react-native/icons/timer';
import WandSparkles from 'lucide-react-native/icons/wand-sparkles';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getProfile } from '@/api/profile';
import CityRide from '@/components/metro/CityRide';
import TicketCard from '@/components/readiness/TicketCard';
import BoardTask from '@/components/tasks/BoardTask';
import TaskSheet from '@/components/tasks/TaskSheet';
import BoardButton from '@/components/ui/BoardButton';
import ErrorText from '@/components/ui/ErrorText';
import QueryState from '@/components/ui/QueryState';
import { makeStyles, useTheme } from '@/context/settings';
import { useExams, useSubjects, useTasks } from '@/lib/queries';
import { greeting } from '@/lib/study/dates';
import { examCountdown, homeTitle, nextExam } from '@/lib/study/exams';
import { groupTasks } from '@/lib/study/tasks';
import { toHex } from '@/lib/subjectLook';
import { radius, shadow, space, tabBarSpace } from '@/lib/theme';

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

  // The train drives on the line of the next exam.
  const exam = nextExam(exams.data ?? []);
  const subject = subjects.data?.find((item) => item.id === exam?.subject_id);
  const lineColor = (id) => {
    const found = subjects.data?.find((item) => item.id === id);
    return found && toHex(found.color_hex);
  };

  const firstName = profile.data?.full_name.trim().split(' ')[0];
  const today = groupTasks(tasks.data ?? []).today;
  const error = exams.error ?? subjects.error ?? profile.error;

  return (
    <ScrollView style={styles.screen} bounces={false}>
      <LinearGradient colors={colors.skyGradient} style={{ paddingTop: insets.top + space.lg }}>
        <View style={styles.top}>
          <View style={styles.hello}>
            <Text style={[text.bodyMedium, styles.onSky]}>
              {greeting()}
              {firstName ? `, ${firstName}` : ''}
            </Text>
            {exam && <Text style={styles.countdown}>{examCountdown(exam.exam_at)}</Text>}
          </View>
          <Text style={[text.title, styles.title]} accessibilityRole="header">
            {homeTitle(exam, subject?.chapters ?? [])}
          </Text>
        </View>
        <CityRide chapters={subject?.chapters ?? []} color={lineColor(subject?.id) ?? colors.signal} />
      </LinearGradient>

      <Animated.View
        entering={FadeInDown.duration(500)}
        style={[styles.content, { paddingBottom: insets.bottom + tabBarSpace }]}
      >
        <ErrorText error={error} />
        {exams.data && subjects.data && <TicketCard exam={exam} subject={subject} />}

        <View style={styles.shortcuts}>
          {SHORTCUTS.map(({ title, icon: Icon, path }) => (
            <Pressable
              key={title}
              onPress={() => router.push(path)}
              style={({ pressed }) => [styles.shortcut, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel={title}
            >
              <LinearGradient
                colors={colors.boardGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.shortcutIcon}
              >
                <Icon size={21} color={colors.led} />
              </LinearGradient>
              <Text style={styles.shortcutText} numberOfLines={1}>
                {title}
              </Text>
            </Pressable>
          ))}
        </View>

        <LinearGradient colors={colors.boardGradient} style={styles.board}>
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
        </LinearGradient>
      </Animated.View>

      {adding && <TaskSheet onClose={() => setAdding(false)} />}
    </ScrollView>
  );
}

const useStyles = makeStyles(({ colors, text }) => ({
  screen: { flex: 1, backgroundColor: colors.page },
  top: { paddingHorizontal: space.side, gap: space.xs },
  hello: { minHeight: 34, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  onSky: { color: colors.white },
  title: { color: colors.white, fontSize: 34, lineHeight: 41 },
  countdown: {
    ...text.button,
    fontSize: 15,
    overflow: 'hidden',
    borderRadius: radius.round,
    backgroundColor: colors.white,
    color: colors.onWhite,
    paddingHorizontal: space.md,
    paddingVertical: 5,
  },

  // The ticket lies a little over the bridge.
  content: { marginTop: -26, paddingHorizontal: space.side, gap: space.lg },

  shortcuts: { flexDirection: 'row', gap: space.sm },
  shortcut: {
    flex: 1,
    minHeight: 92,
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
    borderRadius: radius.card,
    backgroundColor: colors.card,
    boxShadow: shadow,
  },
  shortcutIcon: {
    width: 42,
    height: 42,
    borderRadius: radius.input,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { transform: [{ scale: 0.95 }] },
  shortcutText: { ...text.bodyMedium, fontSize: 14, lineHeight: 18 },

  board: { borderRadius: radius.card, padding: space.lg },
  boardTop: { flexDirection: 'row', alignItems: 'center', marginBottom: space.sm },
  boardTitle: { flex: 1, color: colors.white },
  empty: { color: colors.boardText, paddingVertical: space.sm },
}));
