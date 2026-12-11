import { LinearGradient } from 'expo-linear-gradient';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { makeStyles, useTheme } from '@/context/settings';
import { radius, space } from '@/lib/theme';
import Card from '@/components/ui/Card';
import ErrorText from '@/components/ui/ErrorText';
import QueryState from '@/components/ui/QueryState';

const FIRST_QUESTIONS = [
  'Explain normalization with a simple example',
  'What is the difference between a stack and a queue?',
  'How should I prepare for a viva?',
];
const ALWAYS = ['Make it simpler', 'Ask me a viva question on this'];

// The messages of one chat. ask is the request that is being sent now.
export default function ChatMessages({ chatId, messages, ask, onSend }) {
  const { colors, text } = useTheme();
  const styles = useStyles();
  if (chatId && !messages.data) return <QueryState query={messages} />;

  const list = messages.data ?? [];
  const last = list.at(-1);

  if (list.length === 0 && !ask.isPending) {
    return (
      <>
        <Text style={text.heading}>What do you want to understand?</Text>
        <Text style={text.body}>AI can make mistakes, so check important facts.</Text>
        <Suggestions list={FIRST_QUESTIONS} onSend={onSend} />
        <ErrorText error={ask.error} />
      </>
    );
  }

  return (
    <>
      {list.map((message) =>
        message.sender === 'user' ? (
          <Question key={message.id}>{message.content}</Question>
        ) : (
          <Card key={message.id} style={styles.answer}>
            <Text style={text.body} selectable>
              {message.content}
            </Text>
          </Card>
        )
      )}

      {ask.isPending ? (
        <>
          <Question>{ask.variables.message}</Question>
          <View style={styles.thinking} accessibilityLiveRegion="polite">
            <ActivityIndicator color={colors.accent} />
            <Text style={text.small}>Thinking</Text>
          </View>
        </>
      ) : (
        <>
          <ErrorText error={ask.error} />
          <Suggestions list={[...new Set([...ALWAYS, ...(last?.follow_ups ?? [])])]} onSend={onSend} />
        </>
      )}
    </>
  );
}

function Question({ children }) {
  const { colors, text } = useTheme();
  const styles = useStyles();
  return (
    <LinearGradient colors={colors.boardGradient} style={styles.question}>
      <Text style={[text.body, styles.questionText]} selectable>
        {children}
      </Text>
    </LinearGradient>
  );
}

function Suggestions({ list, onSend }) {
  const { text } = useTheme();
  const styles = useStyles();
  return (
    <View style={styles.suggestions}>
      {list.map((words) => (
        <Pressable
          key={words}
          onPress={() => onSend(words)}
          style={({ pressed }) => [styles.suggestion, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel={words}
        >
          <Text style={text.body}>{words}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  question: {
    alignSelf: 'flex-end',
    maxWidth: '85%',
    borderRadius: radius.card,
    borderBottomRightRadius: 6,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
  },
  answer: { borderBottomLeftRadius: 6 },
  questionText: { color: colors.white },
  thinking: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  suggestions: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  suggestion: {
    maxWidth: '100%',
    minHeight: 48,
    justifyContent: 'center',
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
  },
  pressed: { opacity: 0.8 },
}));
