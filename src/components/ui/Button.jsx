import { LinearGradient } from 'expo-linear-gradient';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import PressScale from '@/components/ui/PressScale';
import Shine from '@/components/ui/Shine';
import { useTheme } from '@/context/settings';
import { touch } from '@/lib/haptics';
import { radius, space } from '@/lib/theme';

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

  return (
    <PressScale
      onPress={() => {
        touch();
        onPress();
      }}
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
      ]}
    >
      {look.gradient && (
        <LinearGradient colors={look.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.fill, look.border && styles.inside]}>
          {type === 'primary' && !blocked && <Shine />}
        </LinearGradient>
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
    </PressScale>
  );
}

const makeLooks = (colors) => ({
  primary: {
    gradient: colors.signalGradient,
    color: colors.onSignal,
    shadow: colors.signalShadow,
  },
  dark: { gradient: colors.boardGradient, color: colors.white },
  plain: { gradient: colors.plainGradient, border: colors.border, color: colors.ink },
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
  fill: { position: 'absolute', top: -1, bottom: -1, left: -1, right: -1, borderRadius: radius.button, overflow: 'hidden' },
  inside: { top: 0, bottom: 0, left: 0, right: 0, borderRadius: radius.button - 1 }, // the border stays visible
  title: { flexShrink: 1, textAlign: 'center' },
  small: { minHeight: 46, paddingVertical: space.sm },
  link: { minHeight: 48, paddingHorizontal: space.md },
  blocked: { opacity: 0.6 },
});
