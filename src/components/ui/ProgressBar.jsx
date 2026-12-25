import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { makeStyles, useTheme } from '@/context/settings';
import { darker } from '@/lib/study/metro';
import { radius } from '@/lib/theme';

// A short metro line. value is from 0 to 1, and a station shows where it is.
export default function ProgressBar({ value, color }) {
  const { colors } = useTheme();
  const styles = useStyles();
  const line = color ?? colors.signal;

  const part = useSharedValue(0);
  useEffect(() => {
    part.value = withTiming(value, { duration: 700 });
  }, [value, part]);
  const grow = useAnimatedStyle(() => ({ width: `${part.value * 100}%` }));

  return (
    <View style={styles.track}>
      <Animated.View style={[styles.fill, grow]}>
        <LinearGradient
          colors={[darker(line, 0.25), line]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[StyleSheet.absoluteFill, styles.round]}
        />
        <View style={[styles.station, { borderColor: line }]} />
      </Animated.View>
    </View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  track: { height: 8, marginVertical: 4, borderRadius: radius.round, backgroundColor: colors.track },
  round: { borderRadius: radius.round },
  fill: { height: '100%', minWidth: 16 },
  station: {
    position: 'absolute',
    right: 0,
    top: -4,
    width: 16,
    height: 16,
    borderRadius: radius.round,
    borderWidth: 4,
    backgroundColor: colors.white,
  },
}));
