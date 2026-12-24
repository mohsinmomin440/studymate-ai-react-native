import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/context/settings';
import { space } from '@/lib/theme';
import Button from '@/components/ui/Button';

// Asks once more before deleting.
export default function DeleteButton({ title, question, onDelete, loading }) {
  const { text } = useTheme();
  const [asking, setAsking] = useState(false);

  if (!asking) return <Button title={title} type="danger" onPress={() => setAsking(true)} />;

  return (
    <View style={styles.box}>
      <Text style={text.body}>{question}</Text>
      <View style={styles.row}>
        <View style={styles.half}>
          <Button title="Keep" type="plain" onPress={() => setAsking(false)} disabled={loading} />
        </View>
        <View style={styles.half}>
          <Button title="Yes, delete" type="danger" onPress={onDelete} loading={loading} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: space.md },
  row: { flexDirection: 'row', gap: space.sm },
  half: { flex: 1 },
});
