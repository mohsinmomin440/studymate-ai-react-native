import { LinearGradient } from 'expo-linear-gradient';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useTheme } from '@/context/settings';
import { touch } from '@/lib/haptics';
import { radius, space } from '@/lib/theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const SPRING = { duration: 250, dampingRatio: 0.6 };

// type: "primary" (one per screen), "dark", "plain", "danger", "link",
// or "white" and "dim" on a dark board. small: a lower button inside a row.
export default function Button({
  title,
  onPress,
  type = 'primary',
  icon: Icon,
  disabled = false,
  loading = false,
  small = false,
}) {
  const { colors, text } = useTheme();
  const look = makeLooks(colors)[type];
  const blocked = disabled || loading;

  // The button gets a little smaller while it is pressed.
  const scale = useSharedValue(1);
  const press = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <AnimatedPressable
      onPress={() => {
        touch();
        onPress();
      }}
      onPressIn={() => scale.set(withSpring(0.96, SPRING))}
      onPressOut={() => scale.set(withSpring(1, SPRING))}
      disabled={blocked}
      accessibilityRole="button"
      accessibilityLabel={title}
      aria-disabled={blocked}
      aria-busy={loading}
      style={[
        styles.button,
        type === 'link' && styles.link,
        small && styles.small,
        { backgroundColor: look.background, borderColor: look.border ?? 'transparent' },
        look.shadow && !blocked && { boxShadow: look.shadow },
        blocked && styles.blocked,
        press,
      ]}
    >
      {look.gradient && (
        <LinearGradient colors={look.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.fill} />
      )}
      {loading && <ActivityIndicator color={look.color} />}
      {/* The View keeps the icon above the gradient in a browser. */}
      {!loading && Icon && (
        <View>
          <Icon size={20} color={look.color} />
        </View>
      )}
      <Text style={[type === 'link' ? text.bodyMedium : text.button, styles.title, { color: look.color }]}>
        {title}
      </Text>
    </AnimatedPressable>
  );
}

const makeLooks = (colors) => ({
  primary: {
    gradient: colors.signalGradient,
    color: colors.onSignal,
    shadow: '0 6px 16px rgba(196, 15, 60, 0.32)',
  },
  dark: { gradient: colors.boardGradient, color: colors.white },
  plain: { background: colors.card, border: colors.border, color: colors.ink },
  danger: { background: colors.dangerSoft, color: colors.danger },
  white: { background: colors.white, color: colors.onWhite },
  dim: { background: colors.onBoard, color: colors.white },
  link: { color: colors.link },
});

const styles = StyleSheet.create({
  button: {
    minHeight: 56,
    borderRadius: radius.button,
    borderWidth: 1,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
  },
  // One pixel bigger on each side, so it also covers the border.
  fill: { position: 'absolute', top: -1, bottom: -1, left: -1, right: -1, borderRadius: radius.button },
  title: { flexShrink: 1, textAlign: 'center' },
  small: { minHeight: 46, paddingVertical: space.sm },
  link: { minHeight: 48, paddingHorizontal: space.md },
  blocked: { opacity: 0.6 },
});
