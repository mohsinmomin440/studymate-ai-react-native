import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Layers from 'lucide-react-native/icons/layers';
import Pencil from 'lucide-react-native/icons/pencil';
import Plus from 'lucide-react-native/icons/plus';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { getCards } from '@/api/decks';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import CardReview from '@/components/flashcards/CardReview';
import CardSheet from '@/components/flashcards/CardSheet';
import MemoryCurve from '@/components/flashcards/MemoryCurve';
import DeckSheet from '@/components/flashcards/DeckSheet';
import EmptyState from '@/components/ui/EmptyState';
import Loading from '@/components/ui/Loading';
import QueryState from '@/components/ui/QueryState';
import Screen from '@/components/ui/Screen';
import { useDecks } from '@/lib/queries';
import { dateText } from '@/lib/study/dates';
import { isCardDue, isCardWeak } from '@/lib/study/flashcards';
import { makeStyles, useTheme } from '@/context/settings';
import { space } from '@/lib/theme';

export default function Deck() {
  const { text } = useTheme();
  const styles = useStyles();
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const decks = useDecks();
  const deck = decks.data?.find((item) => item.id === id);
  const cards = useQuery({ queryKey: ['cards', id], queryFn: () => getCards(id) });

  const [editing, setEditing] = useState(false);
  // null: closed, {}: new card, { card }: edit this card
  const [sheet, setSheet] = useState(null);
  // { cards, practice } of this review. The list stays the same until the review ends.
  const [reviewing, setReviewing] = useState(null);

  function leave() {
    if (router.canGoBack()) router.back();
    else router.replace('/subjects');
  }

  if (!deck) {
    return (
      <Screen title="Flashcards" back scroll>
        <QueryState query={decks}>
          {decks.isFetching ? <Loading /> : <Text style={text.body}>This deck was not found.</Text>}
        </QueryState>
      </Screen>
    );
  }

  if (reviewing) {
    return (
      <Screen title={deck.title} back scroll>
        <CardReview cards={reviewing.cards} practice={reviewing.practice} onFinish={() => setReviewing(null)} />
        <Button title={reviewing.practice ? 'Stop practice' : 'Stop review'} type="link" onPress={() => setReviewing(null)} />
      </Screen>
    );
  }

  const due = cards.data?.filter((card) => isCardDue(card)) ?? [];
  const weak = cards.data?.filter(isCardWeak) ?? [];

  return (
    <Screen
      title={deck.title}
      back
      scroll
      action={{ icon: Pencil, label: 'Edit deck', onPress: () => setEditing(true) }}
    >
      <QueryState query={cards}>
        {cards.data?.length === 0 ? (
          <EmptyState
            icon={Layers}
            title="No cards yet"
            message="Write a question on the front and its answer on the back."
            buttonTitle="Add card"
            onPress={() => setSheet({})}
          />
        ) : (
          <>
            <Text style={text.body}>
              {due.length > 0
                ? `${due.length} of ${cards.data?.length} cards to review today.`
                : 'Nothing to review today. Each card comes back on its date.'}
            </Text>
            {due.length > 0 && <Button title="Start review" onPress={() => setReviewing({ cards: due })} />}
            {weak.length > 0 && (
              <Button
                title={`Practice ${weak.length} weak ${weak.length === 1 ? 'card' : 'cards'}`}
                type="dark"
                onPress={() => setReviewing({ cards: weak, practice: true })}
              />
            )}
            <MemoryCurve cards={cards.data ?? []} />
            {cards.data?.map((card) => (
              <Card
                key={card.id}
                onPress={() => setSheet({ card })}
                label={`Edit ${card.front_text}`}
                style={styles.card}
              >
                <Text style={text.bodyMedium}>{card.front_text}</Text>
                <Text style={text.body}>{card.back_text}</Text>
                <Text style={[text.small, styles.date]}>
                  {isCardDue(card) ? 'To review today' : `Next review: ${dayText(card)}`}
                </Text>
              </Card>
            ))}
            <View style={styles.add}>
              <Button title="Add card" type="plain" icon={Plus} onPress={() => setSheet({})} />
            </View>
          </>
        )}
      </QueryState>

      {editing && (
        <DeckSheet deck={deck} onClose={() => setEditing(false)} onDeleted={leave} />
      )}
      {sheet && <CardSheet card={sheet.card} deckId={id} onClose={() => setSheet(null)} />}
    </Screen>
  );
}

// Only the day. The time of a review does not matter.
function dayText(card) {
  return dateText(card.next_review_at).split(',')[0];
}

const useStyles = makeStyles(({ colors }) => ({
  card: { gap: space.xs },
  date: { color: colors.muted, marginTop: space.xs },
  add: { alignItems: 'flex-start' },
}));
