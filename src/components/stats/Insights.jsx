import { Text } from 'react-native';
import Card from '@/components/ui/Card';
import { makeStyles, useTheme } from '@/context/settings';
import { useExams } from '@/lib/queries';
import { studyInsights } from '@/lib/study/stats';
import { space } from '@/lib/theme';

// What the study times say about the student. Shows nothing when there is not enough data.
export default function Insights({ sessions }) {
  const { colors, text } = useTheme();
  const styles = useStyles();
  const list = studyInsights(sessions, useExams().data ?? []);
  if (list.length === 0) return null;

  return (
    <Card color={colors.highlight} style={styles.card}>
      <Text style={text.heading} accessibilityRole="header">
        Your study insights
      </Text>
      {list.map((sentence) => (
        <Text key={sentence} style={text.body}>
          {sentence}
        </Text>
      ))}
    </Card>
  );
}

const useStyles = makeStyles(() => ({ card: { gap: space.sm } }));
