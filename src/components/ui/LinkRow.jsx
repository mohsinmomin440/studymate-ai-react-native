import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/context/settings';
import { space } from '@/lib/theme';
import Card from '@/components/ui/Card';

// A card with an icon that opens another screen. Used for notes and decks.
export default function LinkRow({ icon: Icon, title, note, onPress }) {
  const { colors, text } = useTheme();
  return (
    <Card onPress={onPress} label={title} style={styles.row}>
      <Icon size={22} color={colors.accent} />
      <View style={styles.words}>
        <Text style={text.bodyMedium} numberOfLines={2}>
          {title}
        </Text>
        <Text style={text.small}>{note}</Text>
      </View>
      <ChevronRight size={20} color={colors.muted} />
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  words: { flex: 1 },
});
