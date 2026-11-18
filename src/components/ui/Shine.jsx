import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { useTheme } from '@/context/settings';
import { useStarted } from '@/context/start';

const LIGHT = 90; // width of the light

// A light that moves over the main button once, when the button appears.
export default function Shine() {
  const { colors } = useTheme();
  const started = useStarted();
  const [width, setWidth] = useState(0);
  const part = useSharedValue(0);

  useEffect(() => {
    if (!started || width === 0) return;
    part.value = withDelay(600, withTiming(1, { duration: 900, easing: Easing.inOut(Easing.quad) }));
  }, [started, width, part]);
  const move = useAnimatedStyle(() => ({
    transform: [{ translateX: -LIGHT + part.value * (width + LIGHT) }, { skewX: '-20deg' }],
  }));

  return (
    <View
      style={[StyleSheet.absoluteFill, styles.box]}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
    >
      {width > 0 && (
        <Animated.View style={[styles.light, move]}>
          <LinearGradient
            colors={['transparent', colors.shine, 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { overflow: 'hidden', pointerEvents: 'none' },
  light: { position: 'absolute', top: 0, bottom: 0, left: 0, width: LIGHT },
});
