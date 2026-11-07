import PressScale from '@/components/ui/PressScale';
import { makeStyles, useTheme } from '@/context/settings';
import { radius } from '@/lib/theme';

// Square icon button on a dark board. light: a white one, for a colored header.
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
    <PressScale
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      aria-disabled={disabled}
      style={[
        styles.button,
        { width: size, height: size },
        light && styles.light,
        disabled && styles.faded,
      ]}
    >
      <Icon size={22} color={light ? colors.onWhite : colors.white} />
    </PressScale>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  button: {
    borderRadius: radius.button,
    backgroundColor: colors.onBoard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  light: { backgroundColor: colors.white },
  faded: { opacity: 0.6 },
}));
