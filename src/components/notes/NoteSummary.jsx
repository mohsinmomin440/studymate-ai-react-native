import { useMutation, useQueryClient } from '@tanstack/react-query';
import Sparkles from 'lucide-react-native/icons/sparkles';
import { Text, View } from 'react-native';
import { makeSummary } from '@/api/ai';
import { makeStyles, useTheme } from '@/context/settings';
import { space } from '@/lib/theme';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import ErrorText from '@/components/ui/ErrorText';
import ListenButton from '@/components/ui/ListenButton';
import Loading from '@/components/ui/Loading';

// AI summary and key points of a note. summary is the query from the note screen.
export default function NoteSummary({ note, summary }) {
  const { colors, text } = useTheme();
  const styles = useStyles();
  const queryClient = useQueryClient();
  const make = useMutation({
    mutationFn: () => makeSummary(note.id),
    // The server is still saving the summary, so show the answer directly.
    onSuccess: ({ summary: summaryText, keyPoints }) =>
      queryClient.setQueryData(['summary', note.id], {
        summary_text: summaryText,
        key_points: keyPoints,
        updated_at: note.updated_at,
      }),
  });

  if (summary.isPending) return <Loading />;

  const saved = summary.data;
  const isOld = saved && new Date(saved.updated_at) < new Date(note.updated_at);

  return (
    <>
      {saved && (
        <Card color={colors.highlight} style={styles.card}>
          <Text style={text.heading} accessibilityRole="header">
            AI summary
          </Text>
          <Text style={text.body} selectable>
            {saved.summary_text}
          </Text>
          {saved.key_points.length > 0 && <Text style={text.button}>Key points</Text>}
          {saved.key_points.map((point, index) => (
            <View key={index} style={styles.point}>
              <Text style={text.body}>•</Text>
              <Text style={[text.body, styles.words]} selectable>
                {point}
              </Text>
            </View>
          ))}
          <ListenButton words={[saved.summary_text, ...saved.key_points].join('\n')} />
          <Text style={[text.small, styles.hint]}>AI can make mistakes. Check important facts.</Text>
        </Card>
      )}
      {isOld && <Text style={text.body}>The note changed after this summary was made.</Text>}

      <ErrorText error={make.error ?? summary.error} />
      {saved ? (
        <Button
          title="Make summary again"
          type="link"
          onPress={() => make.mutate()}
          loading={make.isPending}
        />
      ) : (
        <Button
          title={make.isPending ? 'Reading your note' : 'Make AI summary'}
          icon={Sparkles}
          onPress={() => make.mutate()}
          loading={make.isPending}
        />
      )}
    </>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  card: { gap: space.md },
  point: { flexDirection: 'row', gap: space.sm },
  words: { flex: 1 },
  hint: { color: colors.ink },
}));
