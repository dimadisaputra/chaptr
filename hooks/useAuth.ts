import { useEffect } from "react";
import { supabase } from "../lib/supabase";
import { useStore } from "../store/useStore";

export const useAuth = () => {
  const { setSession, session, user, initialized } = useStore();

  useEffect(() => {
    // Check current session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  return {
    session,
    user,
    initialized,
    isAuthenticated: !!session,
  };
};
