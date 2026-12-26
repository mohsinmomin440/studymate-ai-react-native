import { useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import ChartColumn from 'lucide-react-native/icons/chart-column';
import Flame from 'lucide-react-native/icons/flame';
import Timer from 'lucide-react-native/icons/timer';
import { Text, View } from 'react-native';
import { getProfile } from '@/api/profile';
import Insights from '@/components/stats/Insights';
import Heatmap from '@/components/stats/Heatmap';
import WeakTopics from '@/components/stats/WeakTopics';
import BarChart from '@/components/ui/BarChart';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import EmptyState from '@/components/ui/EmptyState';
import ProgressBar from '@/components/ui/ProgressBar';
import QueryState from '@/components/ui/QueryState';
import Screen from '@/components/ui/Screen';
import { useSessions, useSubjects } from '@/lib/queries';
import { minutesText } from '@/lib/study/dates';
import { lastSevenDays, studyStreak, subjectTimes } from '@/lib/study/stats';
import { toHex } from '@/lib/subjectLook';
import { makeStyles, useTheme } from '@/context/settings';
import { radius, space } from '@/lib/theme';

export default function Stats() {
  const router = useRouter();
  const sessions = useSessions();
  const subjects = useSubjects();
  const profile = useQuery({ queryKey: ['profile'], queryFn: getProfile });

  const openFocus = () => router.push('/focus');

  return (
    <Screen title="Stats" back scroll>
      <QueryState query={sessions}>
        <QueryState query={subjects}>
          {sessions.data?.length === 0 ? (
            <EmptyState
              icon={ChartColumn}
              title="No study time yet"
              message="Finish a focus session and it will be counted here."
              buttonTitle="Start focus"
              onPress={openFocus}
            />
          ) : (
            <>
              <Numbers
                sessions={sessions.data ?? []}
                subjects={subjects.data ?? []}
                goal={profile.data?.daily_study_target_minutes}
              />
              <Button title="Start focus" icon={Timer} onPress={openFocus} />
            </>
          )}
        </QueryState>
      </QueryState>
      <WeakTopics />
    </Screen>
  );
}

function Numbers({ sessions, subjects, goal }) {
  const { colors, text } = useTheme();
  const styles = useStyles();
  const streak = studyStreak(sessions);
  const days = lastSevenDays(sessions);
  const today = days[6].minutes;
  const week = days.reduce((sum, day) => sum + day.minutes, 0);
  const times = subjectTimes(sessions, subjects);

  return (
    <>
      <LinearGradient colors={colors.boardGradient} style={styles.streak}>
        <Flame size={36} color={colors.led} />
        <View style={styles.flex}>
          <Text style={[text.title, styles.streakDays]}>
            {streak} {streak === 1 ? 'day' : 'days'} in a row
          </Text>
          <Text style={[text.small, styles.streakNote]}>
            {today > 0 ? 'You studied today.' : 'Study today to grow your streak.'}
          </Text>
        </View>
      </LinearGradient>

      <Insights sessions={sessions} />

      {goal && (
        <Card style={styles.group}>
          <Text style={text.bodyMedium}>
            Today: {minutesText(today)} of {minutesText(goal)}
          </Text>
          <ProgressBar value={Math.min(1, today / goal)} />
        </Card>
      )}

      <Card style={styles.group}>
        <Text style={text.heading} accessibilityRole="header">
          Last 12 weeks
        </Text>
        <Heatmap sessions={sessions} />
      </Card>

      <Card style={styles.group}>
        <Text style={text.heading} accessibilityRole="header">
          Last 7 days
        </Text>
        <Text style={text.small}>{minutesText(week)} in total</Text>
        <BarChart days={days} />
      </Card>

      <Card style={styles.group}>
        <Text style={text.heading} accessibilityRole="header">
          Subjects, last 7 days
        </Text>
        {times.length === 0 && <Text style={text.body}>No study time in these days.</Text>}
        {times.map((item) => (
          <View key={item.id} style={styles.subject}>
            <View style={styles.row}>
              <Text style={[text.body, styles.flex]}>{item.name}</Text>
              <Text style={text.bodyMedium}>{minutesText(item.minutes)}</Text>
            </View>
            <ProgressBar
              value={item.minutes / times[0].minutes}
              color={item.color_hex ? toHex(item.color_hex) : colors.muted}
            />
          </View>
        ))}
      </Card>
    </>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  flex: { flex: 1 },
  streakDays: { color: colors.led },
  streakNote: { color: colors.boardText },
  streak: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.lg,
    padding: space.side,
    borderRadius: radius.card,
  },
  group: { gap: space.sm },
  subject: { gap: space.xs, paddingVertical: space.xs },
  row: { flexDirection: 'row', gap: space.md },
}));
