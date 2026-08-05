import { create } from "zustand";
import { Session, User } from "@supabase/supabase-js";

interface AuthState {
  session: Session | null;
  user: User | null;
  initialized: boolean;
  setSession: (session: Session | null) => void;
  setInitialized: (initialized: boolean) => void;
  setUser: (user: User | null) => void;
  signOut: () => void;
}

export const useStore = create<AuthState>((set) => ({
  session: null,
  user: null,
  initialized: false,
  setSession: (session) =>
    set({ session, user: session?.user ?? null, initialized: true }),
  setInitialized: (initialized) => set({ initialized }),
  setUser: (user) => set({ user }),
  signOut: () => set({ session: null, user: null }),
}));
