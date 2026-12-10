import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Text, View } from 'react-native';
import Animated, { FlipInEasyY } from 'react-native-reanimated';
import { reviewCard } from '@/api/decks';
import { scheduleCard } from '@/lib/study/flashcards';
import { makeStyles, useTheme } from '@/context/settings';
import { space } from '@/lib/theme';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import ErrorText from '@/components/ui/ErrorText';
import ListenButton from '@/components/ui/ListenButton';
import ProgressBar from '@/components/ui/ProgressBar';

const BUTTONS = [
  { answer: 'again', title: 'Again', type: 'plain' },
  { answer: 'good', title: 'Good', type: 'primary' },
  { answer: 'easy', title: 'Easy', type: 'dark' },
];

// Shows the given cards one by one. Tap to see the answer, then choose how it went.
// practice: only look at the cards again. Nothing is saved, so the review dates stay the same.
export default function CardReview({ cards, practice = false, onFinish }) {
  const { colors, text } = useTheme();
  const styles = useStyles();
  const queryClient = useQueryClient();
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const card = cards[index];

  function goOn() {
    setFlipped(false);
    if (index + 1 < cards.length) setIndex(index + 1);
    else onFinish();
  }

  const review = useMutation({
    mutationFn: reviewCard,
    onSuccess: () => {
      // Load the new dates in the background, so the next card opens at once.
      queryClient.invalidateQueries({ queryKey: ['cards'] });
      queryClient.invalidateQueries({ queryKey: ['decks'] });
      goOn();
    },
  });

  return (
    <>
      <View style={styles.progress}>
        <Text style={text.bodyMedium}>
          Card {index + 1} of {cards.length}
        </Text>
        <ProgressBar value={index / cards.length} />
      </View>

      {/* A new key starts the turn of the card again. */}
      <Animated.View key={`${card.id} ${flipped}`} entering={FlipInEasyY.duration(300)}>
        <Card
          onPress={() => setFlipped(!flipped)}
          color={flipped ? colors.highlight : colors.card}
          style={styles.card}
          label={flipped ? `Answer: ${card.back_text}` : `Question: ${card.front_text}`}
        >
          <Text style={[text.small, styles.side]}>
            {[flipped ? 'Answer' : 'Question', card.flashcard_decks?.title].filter(Boolean).join('  ·  ')}
          </Text>
          <Text style={[text.heading, styles.words]}>{flipped ? card.back_text : card.front_text}</Text>
          <Text style={[text.small, styles.side]}>
            Tap to see the {flipped ? 'question' : 'answer'}
          </Text>
        </Card>
      </Animated.View>

      <ListenButton key={`${card.id} ${flipped} voice`} words={flipped ? card.back_text : card.front_text} />

      <ErrorText error={review.error} />
      {flipped && practice && (
        <Button title={index + 1 < cards.length ? 'Next card' : 'Finish'} onPress={goOn} />
      )}
      {flipped && !practice && (
        <View style={styles.answers}>
          {BUTTONS.map(({ answer, title, type }) => (
            <View key={answer} style={styles.answer}>
              <Button
                title={title}
                type={type}
                onPress={() => review.mutate({ card, answer })}
                disabled={review.isPending}
              />
              <Text style={[text.small, styles.gap]}>{gapText(card, answer)}</Text>
            </View>
          ))}
        </View>
      )}
      {!flipped && <Button title="Show answer" onPress={() => setFlipped(true)} />}
    </>
  );
}

// When the card comes back: "1 day" or "6 days"
function gapText(card, answer) {
  const days = scheduleCard(card, answer).interval_days;
  return days === 1 ? '1 day' : `${days} days`;
}

const useStyles = makeStyles(({ colors }) => ({
  progress: { gap: space.sm },
  card: { minHeight: 340, justifyContent: 'space-between', gap: space.lg, padding: space.xl },
  side: { color: colors.ink, textAlign: 'center' },
  words: { textAlign: 'center' },
  answers: { flexDirection: 'row', gap: space.sm },
  answer: { flex: 1, gap: space.xs },
  gap: { textAlign: 'center' },
}));
