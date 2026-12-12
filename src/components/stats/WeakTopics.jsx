import { useRouter } from 'expo-router';
import TriangleAlert from 'lucide-react-native/icons/triangle-alert';
import { Text } from 'react-native';
import LinkRow from '@/components/ui/LinkRow';
import { useTheme } from '@/context/settings';
import { useDecks } from '@/lib/queries';
import { weakDecks } from '@/lib/study/flashcards';

// The decks with the most forgotten cards. Shows nothing when there are none.
export default function WeakTopics() {
  const { text } = useTheme();
  const router = useRouter();
  const weak = weakDecks(useDecks().data ?? []).slice(0, 3);
  if (weak.length === 0) return null;

  return (
    <>
      <Text style={text.heading} accessibilityRole="header">
        Weak topics
      </Text>
      {weak.map((deck) => (
        <LinkRow
          key={deck.id}
          icon={TriangleAlert}
          title={deck.title}
          note={`You forgot ${deck.weak} of ${deck.total} ${deck.total === 1 ? 'card' : 'cards'}`}
          onPress={() => router.push(`/deck/${deck.id}`)}
        />
      ))}
    </>
  );
}
