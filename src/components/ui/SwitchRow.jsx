import { StyleSheet, Switch, Text, View } from 'react-native';
import { useTheme } from '@/context/settings';
import { space } from '@/lib/theme';

// A line with an on/off switch.
export default function SwitchRow({ title, note, value, onChange, disabled = false }) {
  const { colors, text } = useTheme();
  return (
    <View style={styles.row}>
      <View style={styles.words}>
        <Text style={text.bodyMedium}>{title}</Text>
        {note ? <Text style={text.small}>{note}</Text> : null}
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        disabled={disabled}
        accessibilityLabel={title}
        trackColor={{ false: colors.line, true: colors.sign }}
        thumbColor={colors.white}
        ios_backgroundColor={colors.line}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: space.md },
  words: { flex: 1 },
});
