import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { makeStyles, useTheme } from '@/context/settings';
import { touch } from '@/lib/haptics';
import { useKeyboardOpen } from '@/lib/useKeyboardOpen';
import { fonts, radius, space, tabBarHeight } from '@/lib/theme';

const PADDING = 6;

// The floating bar at the bottom. A blue gradient slides to the open tab.
// tabs is a list of { name, title, icon }. The other props come from Expo Router.
export default function TabBar({ tabs, state, insets, navigateToTab }) {
  const { colors } = useTheme();
  const styles = useStyles();
  const keyboardOpen = useKeyboardOpen();
  const [barWidth, setBarWidth] = useState(0);
  const tabWidth = Math.max(0, barWidth - 2 * PADDING - 2) / state.routes.length; // 2 for the border

  const place = useSharedValue(state.index);
  useEffect(() => {
    place.value = withSpring(state.index, { duration: 450, dampingRatio: 0.8 });
  }, [state.index, place]);
  const slide = useAnimatedStyle(() => ({ transform: [{ translateX: place.value * tabWidth }] }));

  if (keyboardOpen) return null;

  return (
    <View
      style={[styles.bar, { bottom: insets.bottom + space.md }]}
      onLayout={(event) => setBarWidth(event.nativeEvent.layout.width)}
      accessibilityRole="tablist"
    >
      <Animated.View style={[styles.pill, { width: tabWidth }, slide]}>
        <LinearGradient
          colors={colors.signalGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
      {state.routes.map((route, index) => {
        const { title, icon: Icon } = tabs.find((tab) => tab.name === route.name);
        const open = state.index === index;
        const color = open ? colors.onSignal : colors.muted;
        return (
          <Pressable
            key={route.key}
            onPress={() => {
              touch();
              navigateToTab(route.key);
            }}
            style={styles.tab}
            accessibilityRole="tab"
            accessibilityLabel={title}
            aria-selected={open}
          >
            <TabIcon icon={Icon} open={open} color={color} />
            <Text style={[styles.title, { color }]} numberOfLines={1} maxFontSizeMultiplier={1.1}>
              {title}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// The icon of the open tab jumps up a little.
function TabIcon({ icon: Icon, open, color }) {
  const size = useSharedValue(open ? 1.12 : 1);
  useEffect(() => {
    size.value = withSpring(open ? 1.12 : 1, { duration: 450, dampingRatio: 0.5 });
  }, [open, size]);
  const grow = useAnimatedStyle(() => ({ transform: [{ scale: size.value }] }));

  return (
    <Animated.View style={grow}>
      <Icon size={22} color={color} />
    </Animated.View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  bar: {
    position: 'absolute',
    left: space.lg,
    right: space.lg,
    height: tabBarHeight,
    flexDirection: 'row',
    padding: PADDING,
    borderRadius: radius.tab,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.tabBar,
    boxShadow: '0 8px 24px rgba(11, 14, 22, 0.30)',
  },
  pill: {
    position: 'absolute',
    left: PADDING,
    top: PADDING,
    bottom: PADDING,
    borderRadius: 18,
    overflow: 'hidden',
  },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 },
  title: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 16 },
}));
