import { useState } from 'react';
import { Text } from 'react-native';
import Button from '@/components/ui/Button';
import { useTheme } from '@/context/settings';

const FIRST_LETTERS = 3000;

// The text of a note. A long PDF makes the phone slow, so first only its start is shown.
export default function NoteText({ words }) {
  const { text } = useTheme();
  const [all, setAll] = useState(false);
  const short = !all && words.length > FIRST_LETTERS;

  return (
    <>
      <Text style={text.body} selectable>
        {short ? `${words.slice(0, FIRST_LETTERS)}...` : words}
      </Text>
      {short && <Button title="Show all text" type="link" onPress={() => setAll(true)} />}
    </>
  );
}
