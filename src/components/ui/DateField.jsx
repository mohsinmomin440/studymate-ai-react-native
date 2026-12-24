import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import Calendar from 'lucide-react-native/icons/calendar';
import { Platform, Pressable, Text, View } from 'react-native';
import { dateText } from '@/lib/study/dates';
import { makeStyles, useTheme } from '@/context/settings';
import { radius, space } from '@/lib/theme';

// Date and time. value is a Date or null. (DateField.web.jsx is used in a browser.)
export default function DateField({ label, value, onChange, error }) {
  const { colors, text } = useTheme();
  const styles = useStyles();
  const start = value ?? new Date();

  // Android shows two dialogs: first the date, then the time.
  function openAndroid() {
    DateTimePickerAndroid.open({
      value: start,
      mode: 'date',
      onValueChange: (_event, day) => {
        DateTimePickerAndroid.open({
          value: start,
          mode: 'time',
          onValueChange: (_timeEvent, time) => {
            const result = new Date(day);
            result.setHours(time.getHours(), time.getMinutes(), 0, 0);
            onChange(result);
          },
        });
      },
    });
  }

  return (
    <View style={styles.box}>
      <Text style={text.bodyMedium}>{label}</Text>
      {Platform.OS === 'ios' ? (
        <DateTimePicker
          value={start}
          mode="datetime"
          display="compact"
          onValueChange={(_event, date) => onChange(date)}
        />
      ) : (
        <Pressable
          onPress={openAndroid}
          style={[styles.field, error && styles.fieldError]}
          accessibilityRole="button"
          accessibilityLabel={`${label}, ${dateText(value)}`}
        >
          <Calendar size={20} color={colors.muted} />
          <Text style={text.body}>{value ? dateText(value) : 'Choose date and time'}</Text>
        </Pressable>
      )}
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const useStyles = makeStyles(({ colors, text }) => ({
  box: { gap: space.sm },
  field: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    borderRadius: radius.input,
    borderWidth: 1.5,
    borderColor: 'transparent',
    backgroundColor: colors.soft,
    paddingHorizontal: space.lg,
  },
  fieldError: { borderColor: colors.danger },
  error: { ...text.small, color: colors.danger },
}));
