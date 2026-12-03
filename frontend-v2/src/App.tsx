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
    const store = useAuthStore.getState();
    if (store.status !== 'idle') return;

    const prevRevision = store.sessionRevision;
    store.setRestoring();
    (async () => {
      try {
        await refreshSession();
        const user = await getCurrentUser();
        const current = useAuthStore.getState();
        if (current.sessionRevision === prevRevision && current.accessToken) {
          current.setUser(user);
        }
      } catch {
        const current = useAuthStore.getState();
        if (current.sessionRevision === prevRevision && current.status === 'restoring') {
          current.clearAuth();
        }
      }
    })();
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
