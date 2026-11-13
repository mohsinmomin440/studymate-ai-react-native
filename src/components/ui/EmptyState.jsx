import { LinearGradient } from 'expo-linear-gradient';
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
      <LinearGradient
        colors={colors.signalGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.icon}
      >
        <Icon size={34} color={colors.onSignal} />
      </LinearGradient>
      <Text style={[text.heading, styles.center]}>{title}</Text>
      <Text style={[text.body, styles.message]}>{message}</Text>
      {buttonTitle && <Button title={buttonTitle} onPress={onPress} />}
    </View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  box: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: space.xl, gap: space.md },
  icon: {
    width: 80,
    height: 80,
    borderRadius: radius.card,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space.sm,
  },
  center: { textAlign: 'center' },
  message: { textAlign: 'center', color: colors.muted, maxWidth: 300 },
}));
