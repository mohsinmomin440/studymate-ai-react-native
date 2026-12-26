import AsyncStorage from '@react-native-async-storage/async-storage';
import { dehydrate, hydrate } from '@tanstack/react-query';

// Keeps a copy of the main lists on the phone. The app opens with this copy at once,
// and loads the new data from Supabase in the background.

const LISTS = ['subjects', 'tasks', 'exams', 'notes', 'decks', 'sessions', 'profile', 'plan'];
const WAIT = 1000; // ms. Many changes at the same time are saved once.

// Each student has their own copy.
const storageKey = (userId) => `lists-${userId}`;

export async function openLists(queryClient, userId) {
  try {
    const saved = await AsyncStorage.getItem(storageKey(userId));
    if (saved) hydrate(queryClient, JSON.parse(saved));
  } catch {
    // Without the copy the app still works. It only loads everything again.
  }
}

// Saves the lists after every change. Returns a function that stops it.
export function keepLists(queryClient, userId) {
  let timer = null;

  function save() {
    timer = null;
    const lists = dehydrate(queryClient, {
      shouldDehydrateMutation: () => false,
      shouldDehydrateQuery: ({ queryKey, state }) =>
        state.status === 'success' && LISTS.includes(queryKey[0]),
    });
    AsyncStorage.setItem(storageKey(userId), JSON.stringify(lists)).catch(() => {});
  }

  const unsubscribe = queryClient.getQueryCache().subscribe((event) => {
    if (event.type === 'updated' && event.action.type === 'success') timer ??= setTimeout(save, WAIT);
  });

  return () => {
    clearTimeout(timer);
    unsubscribe();
  };
}

export function deleteLists(userId) {
  return AsyncStorage.removeItem(storageKey(userId)).catch(() => {});
}
