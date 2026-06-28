import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { AuthUser } from "@/types/auth";

// Client-side auth identity for UI (name, role, permission gating). Tokens are NOT
// kept here — they live in cookies (see auth/cookies.ts). Persisted to localStorage
// so the UI knows who is logged in immediately on reload, without a /me round-trip.
interface AuthState {
  user: AuthUser | null;
  hasHydrated: boolean;
  setUser: (user: AuthUser) => void;
  clear: () => void;
  setHasHydrated: (value: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      hasHydrated: false,
      setUser: (user) => set({ user }),
      clear: () => set({ user: null }),
      setHasHydrated: (value) => set({ hasHydrated: value }),
    }),
    {
      name: "pd-auth",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ user: state.user }),
      onRehydrateStorage: () => (state) => state?.setHasHydrated(true),
    },
  ),
);
