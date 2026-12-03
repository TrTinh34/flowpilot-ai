import { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { AppRouter } from '@/app/router/AppRouter';
import { useAuthStore } from '@/app/store/auth.store';
import { getCurrentUser } from '@/features/auth/api/auth.api';
import { queryClient } from '@/lib/query-client';
import { refreshSession } from '@/services/api-client';

function SessionBootstrap() {
  useEffect(() => {
    let active = true;
    const store = useAuthStore.getState();
    if (store.status !== 'idle') return;

    store.setRestoring();
    (async () => {
      try {
        const tokenData = await refreshSession();
        const user = await getCurrentUser();
        if (active) {
          useAuthStore.getState().setAuth(tokenData.accessToken, tokenData.expiresIn, user);
        }
      } catch {
        if (active && useAuthStore.getState().status === 'restoring') {
          useAuthStore.getState().clearAuth();
        }
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  return null;
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <SessionBootstrap />
        <AppRouter />
      </BrowserRouter>
    </QueryClientProvider>
  );
}
