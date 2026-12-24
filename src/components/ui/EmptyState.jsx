import { Text, View } from 'react-native';
import { makeStyles, useTheme } from '@/context/settings';
import { radius, space } from '@/lib/theme';
import Button from '@/components/ui/Button';

// Shown when a screen has nothing to list yet. The button is optional.
export default function EmptyState({ icon: Icon, title, message, buttonTitle, onPress }) {
  const { colors, text } = useTheme();
  const styles = useStyles();
  return (
    <View style={styles.box}>
      <View style={styles.icon}>
        <Icon size={32} color={colors.accent} />
      </View>
      <Text style={[text.heading, styles.center]}>{title}</Text>
      <Text style={[text.body, styles.message]}>{message}</Text>
      {buttonTitle && <Button title={buttonTitle} onPress={onPress} />}
    </View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  box: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space.xl, gap: space.md },
  icon: {
    width: 80,
    height: 80,
    borderRadius: radius.sheet,
    backgroundColor: colors.highlight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space.sm,
  },
  center: { textAlign: 'center' },
  message: { textAlign: 'center', color: colors.muted, maxWidth: 300 },
}));
