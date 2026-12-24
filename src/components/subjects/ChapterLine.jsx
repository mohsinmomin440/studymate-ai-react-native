import { useRouter } from 'expo-router';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import Check from 'lucide-react-native/icons/check';
import Pencil from 'lucide-react-native/icons/pencil';
import { Pressable, Text, View } from 'react-native';
import { updateChapter } from '@/api/subjects';
import ErrorText from '@/components/ui/ErrorText';
import { useFocusTimer } from '@/context/focus';
import { makeStyles, useTheme } from '@/context/settings';
import { useSave } from '@/lib/queries';
import { dateText } from '@/lib/study/dates';
import { isLightColor, nextStop } from '@/lib/study/metro';
import { toHex } from '@/lib/subjectLook';
import { radius, space } from '@/lib/theme';

// The chapters of a subject as stations of its metro line. The last station is the exam.
export default function ChapterLine({ subject, exam, onEdit }) {
  const { colors, text } = useTheme();
  const styles = useStyles();
  const router = useRouter();
  const color = toHex(subject.color_hex);
  const next = nextStop(subject.chapters);

  return (
    <View>
      {subject.chapters.map((chapter, index) => (
        <Station
          key={chapter.id}
          chapter={chapter}
          subjectId={subject.id}
          color={color}
          isFirst={index === 0}
          isNext={index === next}
          reached={index <= next}
          passed={index < next}
          onEdit={() => onEdit(chapter)}
        />
      ))}

      <Pressable onPress={() => router.push('/exams')} style={styles.row} accessibilityRole="button">
        <View style={styles.rail}>
          <Piece color={color} strong={next === subject.chapters.length} />
          <View style={styles.exam}>
            <CalendarDays size={18} color={colors.sheet} />
          </View>
        </View>
        <Text style={text.button}>{exam ? `Exam: ${dateText(exam.exam_at)}` : 'Add the exam date'}</Text>
      </Pressable>
    </View>
  );
}

// Half of a row of the line. The part that is not reached yet is lighter, like on the map.
function Piece({ color, strong, lower = false }) {
  const styles = useStyles();
  return (
    <View
      style={[
        styles.piece,
        lower ? styles.lowerHalf : styles.upperHalf,
        { backgroundColor: color },
        !strong && styles.notReached,
      ]}
    />
  );
}

function Station({ chapter, subjectId, color, isFirst, isNext, reached, passed, onEdit }) {
  const { colors, text } = useTheme();
  const styles = useStyles();
  const router = useRouter();
  const { timer, chooseSubject } = useFocusTimer();
  const toggle = useSave(
    () => updateChapter(chapter.id, { is_completed: !chapter.is_completed }),
    ['subjects']
  );
  // While saving, already show the new tick.
  const done = toggle.isPending ? !chapter.is_completed : chapter.is_completed;

  // A timer that is already on keeps its subject.
  function study() {
    if (!timer.startedAt) chooseSubject(subjectId);
    router.push('/focus');
  }

  return (
    <>
      <View style={styles.row}>
        <Pressable
          onPress={() => toggle.mutate()}
          disabled={toggle.isPending}
          style={[styles.main, isNext && styles.next]}
          accessibilityRole="checkbox"
          accessibilityLabel={chapter.title}
          aria-checked={done}
        >
          <View style={styles.rail}>
            {!isFirst && <Piece color={color} strong={reached} />}
            <Piece color={color} strong={passed} lower />
            <View
              style={[
                styles.station,
                { borderColor: color },
                done && { backgroundColor: color },
                isNext && !done && styles.nextStation,
              ]}
            >
              {done && (
                <Check size={16} color={isLightColor(color) ? colors.onWhite : colors.white} strokeWidth={4} />
              )}
              {isNext && !done && <View style={[styles.dot, { backgroundColor: color }]} />}
            </View>
          </View>
          <Text style={[isNext ? text.button : text.bodyMedium, styles.title, done && styles.titleDone]}>
            {chapter.title}
          </Text>
        </Pressable>
        {isNext && (
          <Pressable onPress={study} style={styles.start} accessibilityRole="button" accessibilityLabel="Start focus">
            <Text style={styles.startText}>Start</Text>
          </Pressable>
        )}
        <Pressable
          onPress={onEdit}
          style={styles.edit}
          accessibilityRole="button"
          accessibilityLabel={`Edit ${chapter.title}`}
        >
          <Pencil size={18} color={colors.muted} />
        </Pressable>
      </View>
      <ErrorText error={toggle.error} />
    </>
  );
}

const useStyles = makeStyles(({ colors, text }) => ({
  row: { minHeight: 54, flexDirection: 'row', alignItems: 'center', gap: space.md },
  main: { flex: 1, alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: space.md },
  next: { minHeight: 64 },
  title: { flex: 1, paddingVertical: space.sm },
  titleDone: { color: colors.muted },

  // The colored line runs through all rows and starts and ends in the middle of a station.
  rail: { width: 40, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
  piece: { position: 'absolute', width: 12 },
  upperHalf: { top: 0, bottom: '50%' },
  lowerHalf: { top: '50%', bottom: 0 },
  notReached: { opacity: 0.38 },
  station: {
    width: 30,
    height: 30,
    borderRadius: radius.round,
    borderWidth: 4,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    // A thin ring in the color of the screen, so the station stands out on its line.
    outlineWidth: 2,
    outlineColor: colors.sheet,
    outlineStyle: 'solid',
  },
  nextStation: { width: 40, height: 40, borderWidth: 6, borderColor: colors.onWhite },
  dot: { width: 14, height: 14, borderRadius: radius.round },
  exam: {
    width: 36,
    height: 36,
    borderRadius: radius.button,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },

  start: {
    minHeight: 44,
    justifyContent: 'center',
    borderRadius: radius.button,
    backgroundColor: colors.signal,
    paddingHorizontal: space.lg,
  },
  startText: { ...text.button, fontSize: 16, color: colors.onSignal },
  edit: { width: 40, height: 48, alignItems: 'center', justifyContent: 'center' },
}));
