import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useTheme } from '@/context/settings';

export default function Loading() {
  const { colors } = useTheme();
  return (
    <View style={styles.box}>
      <ActivityIndicator size="large" color={colors.accent} accessibilityLabel="Loading" />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flex: 1, minHeight: 160, alignItems: 'center', justifyContent: 'center' },
});
