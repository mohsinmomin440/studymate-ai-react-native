import { useQueryClient } from '@tanstack/react-query';
import { createContext, useContext, useEffect, useRef, useState } from 'react';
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
  const userId = useRef(null);

  useEffect(() => {
    // Runs once at start with the saved login, then on every login and logout.
    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      const newId = newSession?.user.id ?? null;
      if (newId !== userId.current) {
        queryClient.clear(); // never show one student's data to another
        userId.current = newId;
      }
      setSession(newSession);
      setLoading(false);
    });
    return () => data.subscription.unsubscribe();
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
