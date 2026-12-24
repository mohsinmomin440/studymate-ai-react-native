import { Text, TextInput, View } from 'react-native';
import { makeStyles, useTheme } from '@/context/settings';
import { radius, space } from '@/lib/theme';

// Text box with a label above and an error below. Other props go to TextInput.
export default function Input({ label, error, style, ...props }) {
  const { colors, text } = useTheme();
  const styles = useStyles();
  return (
    <View style={styles.box}>
      <Text style={text.bodyMedium}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.muted}
        style={[text.body, styles.input, error && styles.inputError, style]}
        {...props}
      />
      {error ? (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles(({ colors, text }) => ({
  box: { gap: space.sm },
  input: {
    minHeight: 54,
    borderRadius: radius.input,
    borderWidth: 1.5,
    borderColor: 'transparent',
    backgroundColor: colors.soft,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
  },
  inputError: { borderColor: colors.danger },
  error: { ...text.small, color: colors.danger },
}));
