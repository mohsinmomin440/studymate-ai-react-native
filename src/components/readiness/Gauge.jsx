import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { useTheme } from '@/context/settings';
import { useStarted } from '@/context/start';
import { fonts } from '@/lib/theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const RADIUS = 42;
const AROUND = 2 * Math.PI * RADIUS;

// The readiness score in a ring. score is from 0 to 100.
export default function Gauge({ score, size = 84 }) {
  const { colors } = useTheme();
  const started = useStarted();
  const part = useSharedValue(0);

  useEffect(() => {
    if (!started) return;
    part.value = withTiming(score / 100, { duration: 700 });
  }, [score, part, started]);
  const fill = useAnimatedProps(() => ({ strokeDashoffset: AROUND * (1 - part.value) }));

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Circle cx="50" cy="50" r={RADIUS} fill="none" stroke={colors.track} strokeWidth="11" />
        <AnimatedCircle
          animatedProps={fill}
          cx="50"
          cy="50"
          r={RADIUS}
          fill="none"
          stroke={colors.signal}
          strokeWidth="11"
          strokeLinecap={score > 0 ? 'round' : 'butt'}
          strokeDasharray={[AROUND, AROUND]}
          transform="rotate(-90 50 50)"
        />
      </Svg>
      <View style={[StyleSheet.absoluteFill, styles.middle]}>
        <Text style={[styles.score, { fontSize: size * 0.27, color: colors.ink }]} allowFontScaling={false}>
          {score}%
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  middle: { alignItems: 'center', justifyContent: 'center' },
  score: { fontFamily: fonts.bold },
});
