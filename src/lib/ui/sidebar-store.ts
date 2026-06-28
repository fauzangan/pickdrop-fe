import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

// Desktop sidebar collapse state, shared between the sidebar itself and the
// header toggle, and persisted so the preference survives reloads.
interface SidebarState {
  collapsed: boolean;
  toggle: () => void;
  setCollapsed: (value: boolean) => void;
}

export const useSidebarStore = create<SidebarState>()(
  persist(
    (set) => ({
      collapsed: false,
      toggle: () => set((state) => ({ collapsed: !state.collapsed })),
      setCollapsed: (value) => set({ collapsed: value }),
    }),
    {
      name: "pd-sidebar",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
