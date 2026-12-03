import { create } from 'zustand';
import type { AuthUser } from '@/features/auth/types/auth.types';

export type AuthStatus = 'idle' | 'restoring' | 'authenticated' | 'unauthenticated';

export interface AuthStore {
  /** In-memory access token. NEVER persisted to localStorage. */
  accessToken: string | null;
  expiresAt: number | null;
  user: AuthUser | null;
  status: AuthStatus;
  sessionRevision: number;

  setAuth: (accessToken: string, expiresIn: number, user: AuthUser | null) => void;
  setUser: (user: AuthUser | null) => void;
  clearAuth: () => void;
  setRestoring: () => void;
  updateToken: (accessToken: string, expiresIn: number) => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  accessToken: null,
  expiresAt: null,
  user: null,
  status: 'idle',
  sessionRevision: 0,

  setAuth(accessToken, expiresIn, user) {
    set((state) => ({
      accessToken,
      expiresAt: Date.now() + expiresIn * 1000,
      user,
      status: 'authenticated',
      sessionRevision: state.sessionRevision + 1,
    }));
  },

  setUser(user) {
    set({ user });
  },

  clearAuth() {
    set((state) => ({
      accessToken: null,
      expiresAt: null,
      user: null,
      status: 'unauthenticated',
      sessionRevision: state.sessionRevision + 1,
    }));
  },

  setRestoring() {
    set({ status: 'restoring' });
  },

  updateToken(accessToken, expiresIn) {
    set({
      accessToken,
      expiresAt: Date.now() + expiresIn * 1000,
      status: 'authenticated',
    });
  },
}));

export const selectIsRestoring = (s: AuthStore) => s.status === 'idle' || s.status === 'restoring';

export const selectIsAuthenticated = (s: AuthStore) =>
  s.status === 'authenticated' && s.accessToken !== null;

export const selectAccessToken = (s: AuthStore) => s.accessToken;
