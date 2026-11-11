import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { makeStyles, useTheme } from '@/context/settings';
import { touch } from '@/lib/haptics';
import { radius } from '@/lib/theme';

const PADDING = 4;

// Two or more choices in one bar. A blue gradient slides to the open one.
// options is a list of { value, title }.
export default function Switcher({ options, value, onChange, disabled = false }) {
  const { colors, text } = useTheme();
  const styles = useStyles();
  const [width, setWidth] = useState(0);
  const part = Math.max(0, width - 2 * PADDING) / options.length;
  const index = options.findIndex((option) => option.value === value);

  const place = useSharedValue(index);
  useEffect(() => {
    place.value = withSpring(index, { duration: 450, dampingRatio: 0.8 });
  }, [index, place]);
  const slide = useAnimatedStyle(() => ({ transform: [{ translateX: place.value * part }] }));

  return (
    <View
      style={styles.bar}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      accessibilityRole="tablist"
    >
      <Animated.View style={[styles.pill, { width: part }, slide]}>
        <LinearGradient
          colors={colors.signalGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
      {options.map((option) => {
        const open = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => {
              touch();
              if (!open) onChange(option.value);
            }}
            disabled={disabled}
            style={styles.option}
            accessibilityRole="tab"
            accessibilityLabel={option.title}
            aria-selected={open}
          >
            <Text style={[text.bodyMedium, { color: open ? colors.onSignal : colors.muted }]} numberOfLines={1}>
              {option.title}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  bar: { height: 54, flexDirection: 'row', padding: PADDING, borderRadius: radius.button, backgroundColor: colors.soft },
  pill: {
    position: 'absolute',
    left: PADDING,
    top: PADDING,
    bottom: PADDING,
    borderRadius: radius.button - PADDING,
    overflow: 'hidden',
  },
  option: { flex: 1, alignItems: 'center', justifyContent: 'center' },
}));
