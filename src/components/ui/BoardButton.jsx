import { Pressable } from 'react-native';
import { makeStyles, useTheme } from '@/context/settings';
import { radius } from '@/lib/theme';

// Square icon button on a black board. light: a white one, for a colored header.
export default function BoardButton({
  icon: Icon,
  label,
  onPress,
  disabled = false,
  light = false,
  size = 48,
}) {
  const { colors } = useTheme();
  const styles = useStyles();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      aria-disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        { width: size, height: size },
        light && styles.light,
        (pressed || disabled) && styles.faded,
      ]}
    >
      <Icon size={22} color={light ? colors.onWhite : colors.white} />
    </Pressable>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  button: {
    borderRadius: radius.button,
    backgroundColor: colors.boardSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  light: { backgroundColor: colors.white },
  faded: { opacity: 0.6 },
}));
