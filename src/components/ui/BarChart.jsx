import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { minutesText } from '@/lib/study/dates';
import { makeStyles, useTheme } from '@/context/settings';
import { space } from '@/lib/theme';

const HEIGHT = 140;

// Study time of each day. days is a list of { label, minutes }.
export default function BarChart({ days }) {
  const styles = useStyles();
  const most = Math.max(...days.map((day) => day.minutes), 1);

  return (
    <View style={styles.chart}>
      {days.map((day, index) => (
        <View
          key={day.label}
          style={styles.day}
          accessible
          accessibilityLabel={`${day.label}, ${minutesText(day.minutes)}`}
        >
          <Text style={styles.value} numberOfLines={1} adjustsFontSizeToFit>
            {day.minutes > 0 ? minutesText(day.minutes) : ''}
          </Text>
          <Bar height={Math.max(2, (day.minutes / most) * HEIGHT)} index={index} />
          <Text style={styles.label} numberOfLines={1} adjustsFontSizeToFit>
            {day.label}
          </Text>
        </View>
      ))}
    </View>
  );
}

// The bars grow up one after another.
function Bar({ height, index }) {
  const { colors } = useTheme();
  const styles = useStyles();
  const now = useSharedValue(2);
  useEffect(() => {
    const grow = withTiming(height, { duration: 600, easing: Easing.out(Easing.cubic) });
    now.value = withDelay(index * 60, grow);
  }, [height, index, now]);
  const size = useAnimatedStyle(() => ({ height: now.value }));

  return (
    <Animated.View style={[styles.bar, size]}>
      <LinearGradient colors={colors.signalGradient} style={StyleSheet.absoluteFill} />
    </Animated.View>
  );
}

const useStyles = makeStyles(({ colors, text }) => ({
  chart: { flexDirection: 'row', alignItems: 'flex-end', minHeight: HEIGHT + 44 },
  day: { flex: 1, alignItems: 'center', gap: space.xs },
  bar: {
    width: 26,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    overflow: 'hidden',
  },
  value: { ...text.small, fontSize: 12, color: colors.ink },
  label: { ...text.small, fontSize: 13 },
}));
