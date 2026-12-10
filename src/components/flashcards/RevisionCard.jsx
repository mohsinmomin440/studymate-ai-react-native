import { useRouter } from 'expo-router';
import Brain from 'lucide-react-native/icons/brain';
import LinkRow from '@/components/ui/LinkRow';
import { useDecks } from '@/lib/queries';
import { isCardDue } from '@/lib/study/flashcards';

// Opens smart revision from Home. Shows nothing when no card is due.
export default function RevisionCard() {
  const router = useRouter();
  const counts = (useDecks().data ?? [])
    .map((deck) => deck.flashcards.filter((card) => isCardDue(card)).length)
    .filter((count) => count > 0);
  const total = counts.reduce((sum, count) => sum + count, 0);
  if (total === 0) return null;

  return (
    <LinkRow
      icon={Brain}
      title="Smart revision"
      note={`${total} ${total === 1 ? 'card' : 'cards'} due in ${counts.length} ${counts.length === 1 ? 'deck' : 'decks'}`}
      onPress={() => router.push('/revise')}
    />
  );
}
