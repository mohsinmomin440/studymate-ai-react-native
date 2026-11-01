import AsyncStorage from '@react-native-async-storage/async-storage';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createContext, useContext, useEffect, useEffectEvent, useRef, useState } from 'react';
import { Vibration } from 'react-native';
import { addSession } from '@/api/sessions';
import { askToNotify, setFocusAlarm } from '@/lib/reminders';
import { useSession } from '@/context/session';
import { finishedSession, newTimer, timeLeft } from '@/lib/study/timer';

// timer: see newTimer() in lib/study/timer.js. unsaved: finished sessions that are not in the database yet.
const EMPTY = { timer: newTimer('study', null), unsaved: [] };

const FocusContext = createContext(null);

// The timer lives here and not in the Focus screen, so it goes on when the student leaves the screen.
export function useFocusTimer() {
  return useContext(FocusContext);
}

// The time left in ms. Only the component that uses it renders every second, not the whole app.
export function useTimeLeft() {
  const { timer } = useFocusTimer();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!timer.endsAt) return;
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [timer.endsAt]);

  // now can be a little old right after Start, so never show more than there was at Start.
  return Math.min(timer.leftMs, timeLeft(timer, now));
}

export function FocusProvider({ children }) {
  const queryClient = useQueryClient();
  const userId = useSession().session?.user.id;
  const storageKey = `focus-${userId}`;

  const [state, setState] = useState(EMPTY);
  const latest = useRef(EMPTY); // same as state, but never old inside async code
  const { timer } = state;

  function show(newState) {
    latest.current = newState;
    setState(newState);
  }

  // Shows the new values and keeps them on the phone, in case the app is closed.
  function change(values) {
    const newState = { ...latest.current, ...values };
    show(newState);
    AsyncStorage.setItem(storageKey, JSON.stringify(newState));
  }

  const save = useMutation({
    scope: { id: 'focus' }, // one save at a time, so no session is saved twice
    mutationFn: async () => {
      while (latest.current.unsaved.length > 0) {
        await addSession(latest.current.unsaved[0]);
        change({ unsaved: latest.current.unsaved.slice(1) });
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['sessions'] }),
  });

  // Ends this part, saves its study time and gets the next part ready.
  function finish(nextPhase) {
    const session = finishedSession(timer);
    change({
      timer: newTimer(nextPhase, timer.subjectId),
      unsaved: session ? [...latest.current.unsaved, session] : latest.current.unsaved,
    });
    if (session) save.mutate();
  }

  const tick = useEffectEvent(() => {
    if (timeLeft(timer) > 0) return;
    finish(timer.phase === 'study' ? 'break' : 'study');
    Vibration.vibrate(600);
  });

  useEffect(() => {
    if (!timer.endsAt) return;
    const interval = setInterval(() => tick(), 1000);
    return () => clearInterval(interval);
  }, [timer.endsAt]);

  // The phone tells the student when the time is over, also when the app is closed.
  useEffect(() => {
    setFocusAlarm(timer.phase, timer.endsAt);
  }, [timer.phase, timer.endsAt]);

  // Each student has their own timer on this phone.
  const open = useEffectEvent((saved) => {
    show(saved ? JSON.parse(saved) : EMPTY);
    if (latest.current.unsaved.length > 0) save.mutate();
  });

  useEffect(() => {
    let active = true;
    const loading = userId ? AsyncStorage.getItem(`focus-${userId}`) : Promise.resolve(null);
    loading.then((saved) => active && open(saved));
    return () => {
      active = false;
    };
  }, [userId]);

  const value = {
    timer,
    chooseSubject: (subjectId) => change({ timer: { ...timer, subjectId } }),
    start: () => {
      askToNotify();
      change({
        timer: {
          ...timer,
          startedAt: timer.startedAt ?? Date.now(),
          endsAt: Date.now() + timer.leftMs,
        },
      });
    },
    pause: () => change({ timer: { ...timer, leftMs: timeLeft(timer), endsAt: null } }),
    stop: () => finish('study'),
    save,
    hasUnsaved: state.unsaved.length > 0,
  };

  return <FocusContext.Provider value={value}>{children}</FocusContext.Provider>;
}
