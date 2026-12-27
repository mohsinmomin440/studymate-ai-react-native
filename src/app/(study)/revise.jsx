import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import Brain from 'lucide-react-native/icons/brain';
import { useState } from 'react';
import { Text } from 'react-native';
import { getDueCards } from '@/api/decks';
import CardReview from '@/components/flashcards/CardReview';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import Loading from '@/components/ui/Loading';
import QueryState from '@/components/ui/QueryState';
import Screen from '@/components/ui/Screen';
import { useTheme } from '@/context/settings';
import { smartOrder } from '@/lib/study/readiness';

const MOST = 20; // cards in one round, about 10 minutes

// Smart revision: the due cards of all decks together, the most forgotten first.
export default function Revise() {
  const { text } = useTheme();
  const router = useRouter();
  const due = useQuery({ queryKey: ['cards', 'due'], queryFn: getDueCards });
  // The cards of this round. The list stays the same until the round ends.
  const [round, setRound] = useState(null);

  const cards = smartOrder(due.data ?? []);
  const count = Math.min(MOST, cards.length);

  function goHome() {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }

  if (round) {
    return (
      <Screen title="Smart revision" back scroll>
        <CardReview cards={round} onFinish={() => setRound(null)} />
        <Button title="Stop revision" type="link" onPress={() => setRound(null)} />
      </Screen>
    );
  }

  return (
    <Screen title="Smart revision" back scroll>
      <QueryState query={due}>
        {/* After a round the old list still has the finished cards, so wait for the new one. */}
        {due.isFetching && <Loading />}
        {!due.isFetching && cards.length === 0 && (
          <EmptyState
            icon={Brain}
            title="Nothing to revise"
            message="You are up to date. Each card comes back on its date."
            buttonTitle="Go back"
            onPress={goHome}
          />
        )}
        {!due.isFetching && cards.length > 0 && (
          <>
            <Text style={text.heading}>
              {cards.length} {cards.length === 1 ? 'card is' : 'cards are'} due
            </Text>
            <Text style={text.body}>
              Cards of all your subjects come together. The ones you have forgotten most come first, then the new ones.
            </Text>
            <Button
              title={`Revise ${count} ${count === 1 ? 'card' : 'cards'}`}
              icon={Brain}
              onPress={() => setRound(cards.slice(0, MOST))}
            />
          </>
        )}
      </QueryState>
    </Screen>
  );
}
