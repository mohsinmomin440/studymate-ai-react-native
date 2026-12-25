import { Text, View } from 'react-native';
import Gauge from '@/components/readiness/Gauge';
import ProgressBar from '@/components/ui/ProgressBar';
import Sheet from '@/components/ui/Sheet';
import { makeStyles, useTheme } from '@/context/settings';
import { minutesText } from '@/lib/study/dates';
import { FULL_MINUTES, POINTS } from '@/lib/study/readiness';
import { space } from '@/lib/theme';

// Explains the readiness score. ready comes from readiness(), steps from nextSteps().
export default function ReadinessSheet({ subject, ready, steps, onClose }) {
  const { text } = useTheme();
  const styles = useStyles();
  const done = subject.chapters.filter((chapter) => chapter.is_completed).length;

  const parts = [
    {
      title: 'Chapters',
      points: ready.chapters,
      most: POINTS.chapters,
      note: subject.chapters.length > 0 ? `${done} of ${subject.chapters.length} done` : 'No chapters yet',
    },
    {
      title: 'Flashcards',
      points: ready.cards,
      most: POINTS.cards,
      note:
        ready.cardCount > 0
          ? `You remember about ${Math.round(ready.memory * 100)}% of ${ready.cardCount} cards`
          : 'No cards yet. Make a deck to earn these points',
    },
    {
      title: 'Study time',
      points: ready.time,
      most: POINTS.time,
      note: `${minutesText(ready.minutes)} of ${minutesText(FULL_MINUTES)} in the last 14 days`,
    },
  ];

  return (
    <Sheet title={`Ready for ${subject.name}`} onClose={onClose}>
      <View style={styles.top}>
        <Gauge score={ready.score} size={104} />
        <Text style={[text.body, styles.flex]}>
          This is a guide, not a promise of marks. It grows when you finish chapters, review cards and study.
        </Text>
      </View>

      {parts.map((part) => (
        <View key={part.title}>
          <View style={styles.row}>
            <Text style={[text.button, styles.flex]}>{part.title}</Text>
            <Text style={text.bodyMedium}>
              {part.points} of {part.most}
            </Text>
          </View>
          <ProgressBar value={part.points / part.most} />
          <Text style={text.small}>{part.note}</Text>
        </View>
      ))}

      {steps.length > 0 && (
        <View>
          <Text style={text.heading} accessibilityRole="header">
            What helps most now
          </Text>
          {steps.map((step) => (
            <View key={step.type} style={[styles.row, styles.step]}>
              <Text style={[text.bodyMedium, styles.flex]}>{step.title}</Text>
              <Text style={text.small}>{step.minutes} min</Text>
              <Text style={[text.button, styles.points]}>+{step.points}</Text>
            </View>
          ))}
        </View>
      )}
    </Sheet>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  flex: { flex: 1 },
  top: { flexDirection: 'row', alignItems: 'center', gap: space.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  step: { minHeight: 48, borderBottomWidth: 1, borderColor: colors.border },
  points: { minWidth: 36, textAlign: 'right' },
}));
