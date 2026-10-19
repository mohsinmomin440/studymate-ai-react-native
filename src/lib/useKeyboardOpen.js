import { useEffect, useState } from 'react';
import { Keyboard } from 'react-native';

// True while the keyboard is on the screen.
export function useKeyboardOpen() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () => setOpen(true));
    const hide = Keyboard.addListener('keyboardDidHide', () => setOpen(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  return open;
}
