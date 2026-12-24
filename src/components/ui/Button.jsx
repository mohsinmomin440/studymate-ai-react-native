import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { useTheme } from '@/context/settings';
import { radius, space } from '@/lib/theme';

// type: "primary" (one per screen), "dark", "plain", "danger", "link",
// or "white" and "dim" on a black board
export default function Button({
  title,
  onPress,
  type = 'primary',
  icon: Icon,
  disabled = false,
  loading = false,
}) {
  const { colors, text } = useTheme();
  const look = makeLooks(colors)[type];
  const blocked = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={blocked}
      accessibilityRole="button"
      accessibilityLabel={title}
      aria-disabled={blocked}
      aria-busy={loading}
      style={({ pressed }) => [
        styles.button,
        type === 'link' && styles.link,
        { backgroundColor: pressed ? look.pressed : look.background },
        blocked && styles.blocked,
      ]}
    >
      {loading && <ActivityIndicator color={look.color} />}
      {!loading && Icon && <Icon size={20} color={look.color} />}
      <Text style={[type === 'link' ? text.bodyMedium : text.button, { color: look.color }]}>
        {title}
      </Text>
    </Pressable>
  );
}

const makeLooks = (colors) => ({
  primary: { background: colors.signal, pressed: colors.signalPressed, color: colors.onSignal },
  dark: { background: colors.sign, pressed: colors.signPressed, color: colors.white },
  plain: { background: colors.soft, pressed: colors.line, color: colors.ink },
  danger: { background: colors.dangerSoft, pressed: colors.line, color: colors.danger },
  white: { background: colors.white, pressed: colors.whitePressed, color: colors.onWhite },
  dim: { background: colors.boardSoft, pressed: colors.signPressed, color: colors.white },
  link: { background: 'transparent', pressed: colors.soft, color: colors.link },
});

const styles = StyleSheet.create({
  button: {
    minHeight: 54,
    borderRadius: radius.button,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
  },
  link: { minHeight: 48, paddingHorizontal: space.md },
  blocked: { opacity: 0.6 },
});
