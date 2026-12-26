import { useQueryClient } from '@tanstack/react-query';
import { createContext, useContext, useEffect, useState } from 'react';
import { deleteLists, keepLists, openLists } from '@/lib/savedLists';
import { supabase } from '@/lib/supabase';

const SessionContext = createContext(null);

// Any screen can call useSession() to know who is logged in.
export function useSession() {
  return useContext(SessionContext);
}

export function SessionProvider({ children }) {
  const queryClient = useQueryClient();
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  // True after "Forgot password", so the app asks for a new password first.
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    let userId = null;
    let stopKeeping = () => {};

    async function changeUser(newId) {
      stopKeeping();
      stopKeeping = () => {};
      queryClient.clear(); // never show one student's data to another
      if (userId) await deleteLists(userId);
      userId = newId;
      if (!newId) return;
      await openLists(queryClient, newId);
      stopKeeping = keepLists(queryClient, newId);
    }

    // Runs once at start with the saved login, then on every login and logout.
    // One change at a time, so the lists of two students never mix.
    let queue = Promise.resolve();
    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      queue = queue.then(async () => {
        const newId = newSession?.user.id ?? null;
        if (newId !== userId) await changeUser(newId);
        setSession(newSession);
        setLoading(false);
      });
    });
    return () => {
      data.subscription.unsubscribe();
      stopKeeping();
    };
  }, [queryClient]);

  const value = {
    session,
    loading,
    isGuest: session?.user.is_anonymous ?? false,
    resetting,
    setResetting,
  };

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
