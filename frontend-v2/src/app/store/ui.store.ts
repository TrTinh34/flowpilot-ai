import { create } from 'zustand';

const ACTIVE_WORKSPACE_KEY = 'flowpilot_active_workspace_id';

function readStoredWorkspaceId(): string | null {
  try {
    return typeof sessionStorage !== 'undefined'
      ? sessionStorage.getItem(ACTIVE_WORKSPACE_KEY)
      : null;
  } catch {
    return null;
  }
}

function writeStoredWorkspaceId(workspaceId: string | null): void {
  try {
    if (typeof sessionStorage === 'undefined') return;
    if (workspaceId) {
      sessionStorage.setItem(ACTIVE_WORKSPACE_KEY, workspaceId);
    } else {
      sessionStorage.removeItem(ACTIVE_WORKSPACE_KEY);
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export interface UiStore {
  activeWorkspaceId: string | null;
  commandPaletteOpen: boolean;
  mobileNavOpen: boolean;
  inspectorTaskId: string | null;
  setActiveWorkspaceId: (workspaceId: string | null) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  toggleCommandPalette: () => void;
  setMobileNavOpen: (open: boolean) => void;
  setInspectorTaskId: (taskId: string | null) => void;
}

export const useUiStore = create<UiStore>((set) => ({
  activeWorkspaceId: readStoredWorkspaceId(),
  commandPaletteOpen: false,
  mobileNavOpen: false,
  inspectorTaskId: null,

  setActiveWorkspaceId(workspaceId) {
    writeStoredWorkspaceId(workspaceId);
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

  setInspectorTaskId(taskId) {
    set({ inspectorTaskId: taskId });
  },
}));
