import { Outlet } from 'react-router-dom';
import { AppShellLayout } from '@/layouts/AppShellLayout';

export function AppShellRoute() {
  return (
    <AppShellLayout>
      <Outlet />
    </AppShellLayout>
  );
}
