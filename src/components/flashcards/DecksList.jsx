import { useRouter } from 'expo-router';
import Layers from 'lucide-react-native/icons/layers';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { useDecks } from '@/lib/queries';
import { isCardDue } from '@/lib/study/flashcards';
import { makeStyles, useTheme } from '@/context/settings';
import { space } from '@/lib/theme';
import Button from '@/components/ui/Button';
import DeckSheet from '@/components/flashcards/DeckSheet';
import LinkRow from '@/components/ui/LinkRow';
import QueryState from '@/components/ui/QueryState';

// Flashcard decks of one subject. subjectId null: decks without a subject.
export default function DecksList({ subjectId }) {
  const { text } = useTheme();
  const styles = useStyles();
  const router = useRouter();
  const decks = useDecks();
  const list = decks.data?.filter((deck) => deck.subject_id === subjectId) ?? [];
  const [adding, setAdding] = useState(false);

  return (
    <View style={styles.box}>
      <Text style={text.heading} accessibilityRole="header">
        {subjectId ? 'Flashcards' : 'Flashcards without a subject'}
      </Text>
      <QueryState query={decks}>
        {list.length === 0 && <Text style={[text.body, styles.empty]}>No flashcards yet.</Text>}
        {list.map((deck) => (
          <LinkRow
            key={deck.id}
            icon={Layers}
            title={deck.title}
            note={cardsText(deck.flashcards)}
            onPress={() => router.push(`/deck/${deck.id}`)}
          />
        ))}
      </QueryState>

      {subjectId && (
        <View style={styles.button}>
          <Button title="New deck" type="plain" icon={Layers} onPress={() => setAdding(true)} />
        </View>
      )}
      {adding && <DeckSheet subjectId={subjectId} onClose={() => setAdding(false)} />}
    </View>
  );
}

// "10 cards  ·  4 to review"
function cardsText(cards) {
  const due = cards.filter((card) => isCardDue(card)).length;
  const total = `${cards.length} ${cards.length === 1 ? 'card' : 'cards'}`;
  return due > 0 ? `${total}  ·  ${due} to review` : total;
}

const useStyles = makeStyles(({ colors }) => ({
  box: { gap: space.md, marginTop: space.sm },
  empty: { color: colors.muted },
  button: { alignItems: 'flex-start' },
}));
