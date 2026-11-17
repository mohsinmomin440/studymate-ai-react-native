import { Pressable } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const SPRING = { duration: 250, dampingRatio: 0.6 };

// A Pressable that gets a little smaller while it is pressed and jumps back.
// Used by buttons, cards and chips. Other props go to Pressable.
export default function PressScale({ style, children, ...props }) {
  const scale = useSharedValue(1);
  const press = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <AnimatedPressable
      onPressIn={() => scale.set(withSpring(0.96, SPRING))}
      onPressOut={() => scale.set(withSpring(1, SPRING))}
      style={[style, press]}
      {...props}
    >
      {children}
    </AnimatedPressable>
  );
}
