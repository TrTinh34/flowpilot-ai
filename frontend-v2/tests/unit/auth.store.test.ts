import { beforeEach, describe, expect, it } from 'vitest';
import {
  selectAccessToken,
  selectIsAuthenticated,
  selectIsRestoring,
  useAuthStore,
} from '@/app/store/auth.store';

describe('auth.store (V2-S1-01)', () => {
  beforeEach(() => {
    useAuthStore.setState({
      accessToken: null,
      expiresAt: null,
      user: null,
      status: 'idle',
      sessionRevision: 0,
    });
  });

  it('starts in restoring/idle state and transitions to authenticated via setAuth', () => {
    expect(selectIsRestoring(useAuthStore.getState())).toBe(true);
    expect(selectIsAuthenticated(useAuthStore.getState())).toBe(false);

    useAuthStore.getState().setAuth('tok-123', 900, {
      id: 'u1',
      email: 'elena@northstar.io',
      displayName: 'Elena Rostova',
    });

    const state = useAuthStore.getState();
    expect(selectIsAuthenticated(state)).toBe(true);
    expect(selectAccessToken(state)).toBe('tok-123');
    expect(state.sessionRevision).toBe(1);
    expect(window.localStorage.getItem('accessToken')).toBeNull();
  });

  it('updates token without clearing user and increments revision on clearAuth', () => {
    useAuthStore.getState().setAuth('tok-1', 900, {
      id: 'u1',
      email: 'elena@northstar.io',
      displayName: 'Elena Rostova',
    });
    useAuthStore.getState().updateToken('tok-2', 900);
    expect(useAuthStore.getState().accessToken).toBe('tok-2');
    expect(useAuthStore.getState().user?.displayName).toBe('Elena Rostova');

    useAuthStore.getState().clearAuth();
    expect(useAuthStore.getState().status).toBe('unauthenticated');
    expect(useAuthStore.getState().accessToken).toBeNull();
    expect(useAuthStore.getState().sessionRevision).toBe(2);
  });
});
