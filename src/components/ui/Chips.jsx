import { Pressable, Text, View } from 'react-native';
import { makeStyles, useTheme } from '@/context/settings';
import { radius, space } from '@/lib/theme';

// Choose one option. options is a list of { value, title }.
// multiple: choose many. Then value is a list.
export default function Chips({ label, options, value, onChange, error, multiple = false }) {
  const { text } = useTheme();
  const styles = useStyles();
  function press(option) {
    if (!multiple) onChange(option);
    else if (value.includes(option)) onChange(value.filter((item) => item !== option));
    else onChange([...value, option]);
  }

  return (
    <View style={styles.box}>
      {label && <Text style={text.bodyMedium}>{label}</Text>}
      <View style={styles.row} accessibilityRole={multiple ? 'list' : 'radiogroup'} accessibilityLabel={label}>
        {options.map((option) => {
          const selected = multiple ? value.includes(option.value) : option.value === value;
          return (
            <Pressable
              key={String(option.value)}
              onPress={() => press(option.value)}
              style={[styles.chip, selected && styles.selected]}
              accessibilityRole={multiple ? 'checkbox' : 'radio'}
              accessibilityLabel={option.title}
              aria-checked={selected}
            >
              <Text style={[text.bodyMedium, selected && styles.selectedText]} numberOfLines={1}>
                {option.title}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const useStyles = makeStyles(({ colors, text }) => ({
  box: { gap: space.sm },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  chip: {
    minHeight: 44,
    maxWidth: '100%',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
    borderRadius: radius.button,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  selected: { backgroundColor: colors.sign, borderColor: colors.sign },
  selectedText: { color: colors.white },
  error: { ...text.small, color: colors.danger },
}));
