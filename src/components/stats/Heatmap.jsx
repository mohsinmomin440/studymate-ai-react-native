import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { makeStyles, useTheme } from '@/context/settings';
import { dateText, minutesText } from '@/lib/study/dates';
import { bestWeekday, heatLevel, studyWeeks } from '@/lib/study/stats';
import { space } from '@/lib/theme';

const WEEKS = 12;
const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

// Study time of the last 12 weeks. One column is a week, one box is a day, darker is more.
// Tap a day to see its time.
export default function Heatmap({ sessions }) {
  const { colors, text } = useTheme();
  const styles = useStyles();
  const [chosen, setChosen] = useState(null);
  const weeks = studyWeeks(sessions, WEEKS);
  const best = bestWeekday(weeks);

  let note = best ? `You study most on ${best}s` : 'No study time in these weeks';
  if (chosen) note = `${dateText(chosen.date).split(',')[0]}: ${minutesText(chosen.minutes)}`;

  return (
    <>
      <Text style={text.small} accessibilityLiveRegion="polite">
        {note}
      </Text>
      <View style={styles.chart}>
        <View style={styles.week}>
          {WEEKDAYS.map((name, index) => (
            <View key={index} style={styles.day}>
              <Text style={styles.weekday} allowFontScaling={false}>
                {name}
              </Text>
            </View>
          ))}
        </View>
        {weeks.map((week, index) => (
          <View key={index} style={styles.week}>
            {week.map((day, weekday) =>
              day ? (
                <Pressable
                  key={weekday}
                  onPress={() => setChosen(day)}
                  style={[
                    styles.day,
                    { backgroundColor: colors.heat[heatLevel(day.minutes)] },
                    chosen?.date.getTime() === day.date.getTime() && styles.chosen,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={`${dateText(day.date)}, ${minutesText(day.minutes)}`}
                />
              ) : (
                <View key={weekday} style={styles.day} />
              )
            )}
          </View>
        ))}
      </View>
      <View style={styles.legend}>
        <Text style={text.small}>None</Text>
        {colors.heat.map((color) => (
          <View key={color} style={[styles.sample, { backgroundColor: color }]} />
        ))}
        <Text style={text.small}>2h or more</Text>
      </View>
    </>
  );
}

const useStyles = makeStyles(({ colors, text }) => ({
  chart: { flexDirection: 'row', gap: 3 },
  week: { flex: 1, gap: 3 },
  day: { height: 24, borderRadius: 5, alignItems: 'center', justifyContent: 'center' },
  chosen: { borderWidth: 2, borderColor: colors.ink },
  weekday: { ...text.small, fontSize: 12, lineHeight: 16 },
  legend: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  sample: { width: 16, height: 16, borderRadius: 4 },
}));
