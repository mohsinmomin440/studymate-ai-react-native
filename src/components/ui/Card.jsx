import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '@/context/settings';
import { radius, space } from '@/lib/theme';

// A soft colored box. It can be tapped only when onPress is given.
export default function Card({ children, onPress, color, style, label }) {
  const { colors } = useTheme();
  const look = [styles.card, { backgroundColor: color ?? colors.soft }, style];

  if (!onPress) return <View style={look}>{children}</View>;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [look, pressed && styles.pressed]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.card, padding: space.lg },
  pressed: { opacity: 0.8 },
});
