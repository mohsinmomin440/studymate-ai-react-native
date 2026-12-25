import { LinearGradient } from 'expo-linear-gradient';
import { Text, View } from 'react-native';
import { minutesText } from '@/lib/study/dates';
import { makeStyles, useTheme } from '@/context/settings';
import { space } from '@/lib/theme';

const HEIGHT = 140;

// Study time of each day. days is a list of { label, minutes }.
export default function BarChart({ days }) {
  const { colors } = useTheme();
  const styles = useStyles();
  const most = Math.max(...days.map((day) => day.minutes), 1);

  return (
    <View style={styles.chart}>
      {days.map((day) => (
        <View
          key={day.label}
          style={styles.day}
          accessible
          accessibilityLabel={`${day.label}, ${minutesText(day.minutes)}`}
        >
          <Text style={styles.value} numberOfLines={1} adjustsFontSizeToFit>
            {day.minutes > 0 ? minutesText(day.minutes) : ''}
          </Text>
          <LinearGradient
            colors={colors.signalGradient}
            style={[styles.bar, { height: Math.max(2, (day.minutes / most) * HEIGHT) }]}
          />
          <Text style={styles.label} numberOfLines={1} adjustsFontSizeToFit>
            {day.label}
          </Text>
        </View>
      ))}
    </View>
  );
}

const useStyles = makeStyles(({ colors, text }) => ({
  chart: { flexDirection: 'row', alignItems: 'flex-end', minHeight: HEIGHT + 44 },
  day: { flex: 1, alignItems: 'center', gap: space.xs },
  bar: {
    width: 26,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
  value: { ...text.small, fontSize: 12, color: colors.ink },
  label: { ...text.small, fontSize: 13 },
}));
