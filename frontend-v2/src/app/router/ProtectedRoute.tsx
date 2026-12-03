import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore, selectIsAuthenticated, selectIsRestoring } from '@/app/store/auth.store';
import { LoadingState } from '@/components/common/LoadingState';

export function ProtectedRoute() {
  const isRestoring = useAuthStore(selectIsRestoring);
  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  const location = useLocation();

  if (isRestoring) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-background p-4">
        <LoadingState label="Restoring your session" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}

export function PublicOnlyRoute({ redirectTo = '/dashboard' }: { redirectTo?: string }) {
  const location = useLocation();
  const isRestoring = useAuthStore(selectIsRestoring);
  const isAuthenticated = useAuthStore(selectIsAuthenticated);

  if (isRestoring) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-background p-4">
        <LoadingState label="Restoring your session" />
      </div>
    );
  }

  if (isAuthenticated) {
    const from = (
      location.state as { from?: { pathname: string; search?: string; hash?: string } } | null
    )?.from;
    return <Navigate to={from ?? redirectTo} replace />;
  }

  return <Outlet />;
}
