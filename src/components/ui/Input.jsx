import Eye from 'lucide-react-native/icons/eye';
import EyeOff from 'lucide-react-native/icons/eye-off';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { makeStyles, useTheme } from '@/context/settings';
import { radius, space } from '@/lib/theme';

// Text box with a label above and an error below. icon: a small picture on the left.
// A password box gets a button that shows the password. Other props go to TextInput.
export default function Input({ label, error, style, icon: Icon, secureTextEntry = false, ...props }) {
  const { colors, text } = useTheme();
  const styles = useStyles();
  const [active, setActive] = useState(false);
  const [hidden, setHidden] = useState(true);
  const EyeIcon = hidden ? Eye : EyeOff;

  return (
    <View style={styles.box}>
      <Text style={text.bodyMedium}>{label}</Text>
      <View style={[styles.field, active && styles.active, error && styles.fieldError]}>
        {Icon && (
          <View style={styles.icon}>
            <Icon size={20} color={active ? colors.accent : colors.muted} />
          </View>
        )}
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={colors.muted}
          style={[text.body, styles.input, style]}
          onFocus={() => setActive(true)}
          onBlur={() => setActive(false)}
          secureTextEntry={secureTextEntry && hidden}
          {...props}
        />
        {secureTextEntry && (
          <Pressable
            onPress={() => setHidden(!hidden)}
            style={styles.eye}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
          >
            <EyeIcon size={20} color={colors.muted} />
          </Pressable>
        )}
      </View>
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
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.input,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  active: { borderColor: colors.signal },
  fieldError: { borderColor: colors.danger },
  icon: { paddingLeft: space.lg },
  // The blue border shows the active box, so the browser needs no line of its own.
  input: { flex: 1, minWidth: 0, minHeight: 52, paddingHorizontal: space.lg, paddingVertical: space.md, outlineWidth: 0 },
  eye: { width: 48, height: 52, alignItems: 'center', justifyContent: 'center' },
  error: { ...text.small, color: colors.danger },
}));
