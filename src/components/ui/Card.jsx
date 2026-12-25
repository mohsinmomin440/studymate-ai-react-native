import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '@/context/settings';
import { radius, shadow, space } from '@/lib/theme';

// A white box with a soft shadow, or a box in another color. It can be tapped only when onPress is given.
export default function Card({ children, onPress, color, style, label }) {
  const { colors } = useTheme();
  const look = [styles.card, { backgroundColor: color ?? colors.card }, style];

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
  card: { borderRadius: radius.card, padding: space.lg, boxShadow: shadow },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
});
