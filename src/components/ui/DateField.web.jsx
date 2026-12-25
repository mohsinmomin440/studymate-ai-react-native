import { Text, View } from 'react-native';
import { makeStyles, useTheme } from '@/context/settings';
import { fonts, radius, space } from '@/lib/theme';

// Same as DateField.jsx, but for testing the app in a browser.
export default function DateField({ label, value, onChange, error }) {
  const { colors, text } = useTheme();
  const styles = useStyles();
  return (
    <View style={styles.box}>
      <Text style={text.bodyMedium}>{label}</Text>
      <input
        type="datetime-local"
        aria-label={label}
        value={value ? toInputText(value) : ''}
        onChange={(event) => onChange(event.target.value ? new Date(event.target.value) : null)}
        style={{ ...inputStyle, backgroundColor: colors.card, color: colors.ink }}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

// "2026-12-30T17:00" in local time
function toInputText(date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

const inputStyle = {
  minHeight: 54,
  boxSizing: 'border-box',
  border: 0,
  borderRadius: radius.input,
  padding: `0 ${space.lg}px`,
  fontFamily: fonts.regular,
  fontSize: 16,
};

const useStyles = makeStyles(({ colors, text }) => ({
  box: { gap: space.sm },
  error: { ...text.small, color: colors.danger },
}));
