import { useState } from 'react';
import { deleteCard, saveCard } from '@/api/decks';
import { useSave } from '@/lib/queries';
import Button from '@/components/ui/Button';
import DeleteButton from '@/components/ui/DeleteButton';
import ErrorText from '@/components/ui/ErrorText';
import Input from '@/components/ui/Input';
import Sheet from '@/components/ui/Sheet';

// Add a flashcard, or edit the given one.
export default function CardSheet({ card, deckId, onClose }) {
  const [front, setFront] = useState(card?.front_text ?? '');
  const [back, setBack] = useState(card?.back_text ?? '');
  const [errors, setErrors] = useState({});

  const save = useSave(saveCard, ['cards', 'decks'], onClose);
  const remove = useSave(deleteCard, ['cards', 'decks'], onClose);

  function check() {
    if (save.isPending) return;
    const found = {
      front: front.trim() ? '' : 'Write the question.',
      back: back.trim() ? '' : 'Write the answer.',
    };
    setErrors(found);
    if (found.front || found.back) return;

    save.mutate({
      id: card?.id,
      deck_id: deckId,
      front_text: front.trim(),
      back_text: back.trim(),
    });
  }

  return (
    <Sheet title={card ? 'Edit card' : 'New card'} onClose={onClose}>
      <Input
        label="Question"
        placeholder="Example: What is a primary key?"
        value={front}
        onChangeText={setFront}
        error={errors.front}
        maxLength={400}
        multiline
      />
      <Input
        label="Answer"
        placeholder="Example: A column that identifies each row."
        value={back}
        onChangeText={setBack}
        error={errors.back}
        maxLength={800}
        multiline
      />
      <ErrorText error={save.error ?? remove.error} />
      <Button title="Save card" onPress={check} loading={save.isPending} />
      {card && (
        <DeleteButton
          title="Delete card"
          question="Delete this card?"
          onDelete={() => remove.mutate(card.id)}
          loading={remove.isPending}
        />
      )}
    </Sheet>
  );
}
