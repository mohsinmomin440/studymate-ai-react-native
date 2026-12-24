import { StatusBar } from 'expo-status-bar';
import LockKeyhole from 'lucide-react-native/icons/lock-keyhole';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { AppState, Modal, StyleSheet, View } from 'react-native';
import { unlock } from '@/lib/lock';
import { useSession } from '@/context/session';
import { useSettings, useTheme } from '@/context/settings';
import EmptyState from '@/components/ui/EmptyState';

const LOCK_AFTER = 30 * 1000; // away from the app, in ms

// Covers the app until the student uses the fingerprint or phone PIN.
// It locks when the app starts, and after 30 seconds in the background.
export default function LockScreen() {
  const { session } = useSession();
  const { lock } = useSettings();
  const { dark, colors } = useTheme();
  const [locked, setLocked] = useState(lock && !!session);
  const asking = useRef(false);
  const leftAt = useRef(null);

  async function ask() {
    if (asking.current) return;
    asking.current = true;
    try {
      if (await unlock()) setLocked(false);
    } finally {
      asking.current = false;
    }
  }

  const askNow = useEffectEvent(ask);
  useEffect(() => {
    if (locked) askNow();
  }, [locked]);

  const onAppState = useEffectEvent((state) => {
    if (asking.current) return; // the PIN screen of the phone also hides the app
    if (state === 'background') leftAt.current = Date.now();
    if (state === 'active' && leftAt.current) {
      if (lock && session && Date.now() - leftAt.current > LOCK_AFTER) setLocked(true);
      leftAt.current = null;
    }
  });
  useEffect(() => {
    const listener = AppState.addEventListener('change', (state) => onAppState(state));
    return () => listener.remove();
  }, []);

  if (!locked || !session) return null;

  // A Modal, so it also covers open bottom sheets. The back button does nothing.
  return (
    <Modal visible onRequestClose={() => {}}>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <View style={[styles.screen, { backgroundColor: colors.sheet }]}>
        <EmptyState
          icon={LockKeyhole}
          title="StudyMate AI is locked"
          message="Use your fingerprint or phone PIN to continue."
          buttonTitle="Unlock"
          onPress={ask}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({ screen: { flex: 1 } });
