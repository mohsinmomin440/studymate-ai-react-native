import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { askNote } from '@/api/ai';
import { useTheme } from '@/context/settings';
import { space } from '@/lib/theme';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import ErrorText from '@/components/ui/ErrorText';
import Input from '@/components/ui/Input';

// Ask a question. The AI answers only from this note.
export default function NoteQuestion({ noteId }) {
  const { text } = useTheme();
  const [question, setQuestion] = useState('');
  const [error, setError] = useState('');
  const ask = useMutation({ mutationFn: (words) => askNote(noteId, words) });

  function check() {
    if (ask.isPending) return;
    setError(question.trim() ? '' : 'Write a question.');
    if (question.trim()) ask.mutate(question.trim());
  }

  return (
    <View style={styles.box}>
      <Input
        label="Ask about this note"
        placeholder="Example: What is 2NF?"
        value={question}
        onChangeText={setQuestion}
        error={error}
        maxLength={1500}
        multiline
      />
      <Button title="Ask" type="dark" onPress={check} loading={ask.isPending} />
      <ErrorText error={ask.error} />
      {ask.data && (
        <Card style={styles.answer}>
          <Text style={text.small}>{ask.variables}</Text>
          {!ask.data.groundedInDocument && (
            <Text style={text.bodyMedium}>This is not in your note.</Text>
          )}
          <Text style={text.body} selectable accessibilityLiveRegion="polite">
            {ask.data.answer}
          </Text>
        </Card>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: space.md },
  answer: { gap: space.sm },
});
