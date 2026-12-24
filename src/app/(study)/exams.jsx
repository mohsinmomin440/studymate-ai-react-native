import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import Plus from 'lucide-react-native/icons/plus';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import EmptyState from '@/components/ui/EmptyState';
import ExamSheet from '@/components/exams/ExamSheet';
import QueryState from '@/components/ui/QueryState';
import Screen from '@/components/ui/Screen';
import { useExams, useSubjects } from '@/lib/queries';
import { dateText, daysUntil } from '@/lib/study/dates';
import { examCountdown } from '@/lib/study/exams';
import { darker, isLightColor } from '@/lib/study/metro';
import { toHex } from '@/lib/subjectLook';
import { makeStyles, useTheme } from '@/context/settings';
import { radius, space } from '@/lib/theme';

export default function Exams() {
  const { text } = useTheme();
  const router = useRouter();
  const exams = useExams();
  const subjects = useSubjects();
  // null: closed, {}: new exam, { exam }: edit this exam
  const [sheet, setSheet] = useState(null);

  const upcoming = (exams.data ?? []).filter((exam) => daysUntil(exam.exam_at) >= 0);
  const finished = (exams.data ?? []).filter((exam) => daysUntil(exam.exam_at) < 0).reverse();

  const lineColor = (exam) => {
    const subject = subjects.data?.find((item) => item.id === exam.subject_id);
    return subject && toHex(subject.color_hex);
  };

  return (
    <Screen title="Exams" back scroll>
      <QueryState query={subjects}>
        <QueryState query={exams}>
          {/* An exam belongs to a subject, so a subject must come first. */}
          {subjects.data?.length === 0 && (
            <EmptyState
              icon={CalendarDays}
              title="Add a subject first"
              message="An exam needs a subject. Its chapters are the stops on the way."
              buttonTitle="Go to Subjects"
              onPress={() => router.dismissTo('/subjects')}
            />
          )}
          {subjects.data?.length > 0 && upcoming.length === 0 && (
            <EmptyState
              icon={CalendarDays}
              title="No coming exams"
              message="Add an exam to see its line on Home."
            />
          )}

          {upcoming.map((exam) => (
            <ExamCard key={exam.id} exam={exam} color={lineColor(exam)} onPress={() => setSheet({ exam })} />
          ))}
          {subjects.data?.length > 0 && (
            <Button title="Add exam" icon={Plus} onPress={() => setSheet({})} />
          )}

          {finished.length > 0 && <Text style={text.heading}>Finished</Text>}
          {finished.map((exam) => (
            <ExamCard key={exam.id} exam={exam} onPress={() => setSheet({ exam })} />
          ))}
        </QueryState>
      </QueryState>

      {sheet && <ExamSheet exam={sheet.exam} onClose={() => setSheet(null)} />}
    </Screen>
  );
}

// A coming exam is a ticket in its line color. A finished exam is a plain card.
function ExamCard({ exam, color, onPress }) {
  const { colors, text } = useTheme();
  const styles = useStyles();
  const past = daysUntil(exam.exam_at) < 0;
  const line = color ?? colors.sign;
  const onLine = !past && { color: isLightColor(line) ? colors.onWhite : colors.white };

  return (
    <Card onPress={onPress} label={`${exam.subject_name}, ${exam.title}`} style={styles.card}>
      {!past && (
        <LinearGradient
          colors={[line, darker(line, isLightColor(line) ? 0.12 : 0.45)]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[StyleSheet.absoluteFill, styles.fill]}
        />
      )}
      <View style={styles.words}>
        <Text style={[text.heading, onLine]}>{exam.subject_name}</Text>
        <Text style={[text.body, onLine]}>{exam.title}</Text>
        <Text style={[text.small, onLine]}>
          {[dateText(exam.exam_at), exam.location].filter(Boolean).join('  ·  ')}
        </Text>
      </View>
      {!past && <Text style={styles.countdown}>{examCountdown(exam.exam_at)}</Text>}
    </Card>
  );
}

const useStyles = makeStyles(({ colors, text }) => ({
  card: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  fill: { borderRadius: radius.card },
  words: { flex: 1 },
  countdown: {
    ...text.button,
    fontSize: 15,
    overflow: 'hidden',
    borderRadius: radius.round,
    backgroundColor: colors.white,
    color: colors.onWhite,
    paddingHorizontal: space.md,
    paddingVertical: 6,
  },
}));
