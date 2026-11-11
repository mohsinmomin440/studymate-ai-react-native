import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import PressScale from '@/components/ui/PressScale';
import { makeStyles, useTheme } from '@/context/settings';
import { radius, space } from '@/lib/theme';

// Choose one option. options is a list of { value, title }.
// multiple: choose many. Then value is a list.
export default function Chips({ label, options, value, onChange, error, multiple = false }) {
  const { colors, text } = useTheme();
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
            <PressScale
              key={String(option.value)}
              onPress={() => press(option.value)}
              style={[styles.chip, selected && styles.selected]}
              accessibilityRole={multiple ? 'checkbox' : 'radio'}
              accessibilityLabel={option.title}
              aria-checked={selected}
            >
              {selected && (
                <Animated.View entering={FadeIn.duration(220)} style={StyleSheet.absoluteFill}>
                  <LinearGradient
                    colors={colors.signalGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={StyleSheet.absoluteFill}
                  />
                </Animated.View>
              )}
              <Text style={[text.bodyMedium, styles.title, selected && styles.selectedText]} numberOfLines={1}>
                {option.title}
              </Text>
            </PressScale>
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
    overflow: 'hidden',
  },
  selected: { borderColor: colors.signal },
  title: { zIndex: 1 }, // above the gradient in a browser
  selectedText: { color: colors.onSignal },
  error: { ...text.small, color: colors.danger },
}));
