import * as Speech from 'expo-speech';
import Square from 'lucide-react-native/icons/square';
import Volume2 from 'lucide-react-native/icons/volume-2';
import { useEffect, useState } from 'react';
import Button from '@/components/ui/Button';
import { speechParts } from '@/lib/study/notes';

// Reads the given words aloud with the voice of the phone. It needs no AI.
export default function ListenButton({ words }) {
  const [speaking, setSpeaking] = useState(false);

  // Be quiet when the student leaves the screen or the words change.
  useEffect(() => () => void Speech.stop(), [words]);

  function toggle() {
    if (speaking) {
      Speech.stop();
      setSpeaking(false);
      return;
    }
    const end = () => setSpeaking(false);
    const parts = speechParts(words);
    parts.forEach((part, index) =>
      Speech.speak(part, {
        language: 'en-IN',
        onDone: index === parts.length - 1 ? end : undefined,
        onStopped: end,
        onError: end,
      })
    );
    setSpeaking(parts.length > 0);
  }

  return (
    <Button title={speaking ? 'Stop' : 'Listen'} type="plain" icon={speaking ? Square : Volume2} onPress={toggle} />
  );
}
