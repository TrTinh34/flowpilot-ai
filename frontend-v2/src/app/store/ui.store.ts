import { create } from 'zustand';

export interface UiStore {
  activeWorkspaceId: string | null;
  commandPaletteOpen: boolean;
  mobileNavOpen: boolean;
  setActiveWorkspaceId: (workspaceId: string | null) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  toggleCommandPalette: () => void;
  setMobileNavOpen: (open: boolean) => void;
}

export const useUiStore = create<UiStore>((set) => ({
  activeWorkspaceId: null,
  commandPaletteOpen: false,
  mobileNavOpen: false,

  setActiveWorkspaceId(workspaceId) {
    set({ activeWorkspaceId: workspaceId });
  },

  setCommandPaletteOpen(open) {
    set({ commandPaletteOpen: open });
  },

  toggleCommandPalette() {
    set((state) => ({ commandPaletteOpen: !state.commandPaletteOpen }));
  },

  setMobileNavOpen(open) {
    set({ mobileNavOpen: open });
  },
}));
