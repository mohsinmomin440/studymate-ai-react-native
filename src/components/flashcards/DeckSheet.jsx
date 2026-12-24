import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';
import { addDeck, deleteDeck, updateDeck } from '@/api/decks';
import { useSave } from '@/lib/queries';
import { makeStyles, useTheme } from '@/context/settings';
import Button from '@/components/ui/Button';
import Chips from '@/components/ui/Chips';
import DeleteButton from '@/components/ui/DeleteButton';
import ErrorText from '@/components/ui/ErrorText';
import Input from '@/components/ui/Input';
import Sheet from '@/components/ui/Sheet';
import SubjectChips from '@/components/subjects/SubjectChips';

const COUNTS = [
  { value: 5, title: '5' },
  { value: 10, title: '10' },
  { value: 15, title: '15' },
];
const BY_HAND = { value: 0, title: 'None' };

// Make a deck. note: AI makes the cards from this note.
// deck: edit this deck instead.
export default function DeckSheet({ deck, note, subjectId, onClose, onDeleted }) {
  const { text } = useTheme();
  const styles = useStyles();
  const router = useRouter();
  const [title, setTitle] = useState((deck ?? note)?.title.slice(0, 180) ?? '');
  const [subject, setSubject] = useState(deck?.subject_id ?? subjectId ?? null);
  const [count, setCount] = useState(10);
  const [error, setError] = useState('');

  const add = useSave(addDeck, ['decks'], (id) => {
    onClose();
    router.push(`/deck/${id}`);
  });
  const update = useSave(updateDeck, ['decks'], onClose);
  const remove = useSave(deleteDeck, ['decks'], onDeleted);
  const saving = add.isPending || update.isPending;

  function check() {
    if (saving) return;
    if (!title.trim()) {
      setError('Write a topic.');
      return;
    }
    if (deck) {
      update.mutate({ id: deck.id, title: title.trim(), subject_id: subject });
    } else {
      const sourceText = note ? note.extracted_text || note.body_text : '';
      add.mutate({ title: title.trim(), subjectId: subject, sourceText, count });
    }
  }

  let buttonTitle = 'Save deck';
  if (!deck && count > 0) buttonTitle = add.isPending ? 'Making cards' : 'Make cards';

  return (
    <Sheet title={deck ? 'Edit deck' : 'New deck'} onClose={onClose}>
      <Input
        label="Topic"
        placeholder="Example: Normal forms"
        value={title}
        onChangeText={setTitle}
        error={error}
        maxLength={180}
      />
      {deck ? (
        <SubjectChips value={subject} onChange={setSubject} />
      ) : (
        <>
          <Chips
            label="Cards made by AI"
            options={note ? COUNTS : [BY_HAND, ...COUNTS]}
            value={count}
            onChange={setCount}
          />
          <Text style={[text.small, styles.hint]}>
            {note
              ? 'AI reads the first 12,000 letters of this note. Check the cards before you learn them.'
              : 'Choose None to write your own cards. Check AI cards before you learn them.'}
          </Text>
        </>
      )}

      <ErrorText error={add.error ?? update.error ?? remove.error} />
      <Button title={buttonTitle} onPress={check} loading={saving} />
      {deck && (
        <DeleteButton
          title="Delete deck"
          question="Delete this deck and all its cards?"
          onDelete={() => remove.mutate(deck.id)}
          loading={remove.isPending}
        />
      )}
    </Sheet>
  );
}

const useStyles = makeStyles(({ colors }) => ({
  hint: { color: colors.muted },
}));
