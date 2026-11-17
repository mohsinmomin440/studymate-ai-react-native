import { useEffect } from 'react';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { useStarted } from '@/context/start';

const STEP = 80; // ms between two parts of a screen

// Its content fades in and moves up. index 0 comes first, then 1, 2...
// It waits for the start animation, so the student can see it.
export default function Appear({ index = 0, style, children }) {
  const started = useStarted();
  const shown = useSharedValue(0);

  useEffect(() => {
    if (!started) return;
    const move = withTiming(1, { duration: 450, easing: Easing.out(Easing.cubic) });
    shown.value = withDelay(Math.min(index, 6) * STEP, move);
  }, [started, index, shown]);
  const appear = useAnimatedStyle(() => ({
    opacity: shown.value,
    transform: [{ translateY: 24 * (1 - shown.value) }],
  }));

  return <Animated.View style={[style, appear]}>{children}</Animated.View>;
}
