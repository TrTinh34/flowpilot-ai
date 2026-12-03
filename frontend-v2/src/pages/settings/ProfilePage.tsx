import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Building2, CheckSquare, LogOut } from 'lucide-react';
import { useAuthStore } from '@/app/store/auth.store';
import { useUiStore } from '@/app/store/ui.store';
import { Avatar } from '@/components/common/Avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { logout } from '@/features/auth/api/auth.api';
import { listWorkspaces } from '@/features/workspace/api/workspace.api';
import { queryKeys } from '@/lib/query-keys';

export function ProfilePage() {
  const user = useAuthStore((s) => s.user);
  const revision = useAuthStore((s) => s.sessionRevision);
  const activeWorkspaceId = useUiStore((s) => s.activeWorkspaceId);
  const navigate = useNavigate();

  const workspacesQuery = useQuery({
    queryKey: queryKeys.workspaces(revision),
    queryFn: () => listWorkspaces(0),
  });

  const activeWorkspace =
    workspacesQuery.data?.data.find((w) => w.id === activeWorkspaceId) ??
    workspacesQuery.data?.data[0];

  const handleSignOut = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="mx-auto max-w-[920px] space-y-6">
      {/* Identity Header Card */}
      <Card variant="elevated" className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <Avatar name={user?.displayName || user?.email || 'User'} size="lg" />
            <div className="min-w-0">
              <h1 className="font-headline text-2xl font-bold tracking-tight text-on-surface truncate">
                {user?.displayName ?? 'Member'}
              </h1>
              <p className="text-sm text-on-surface-variant truncate">{user?.email ?? '—'}</p>
            </div>
          </div>
          {activeWorkspace && (
            <span className="rounded-full bg-surface-variant px-3 py-1 font-mono text-xs font-semibold text-primary">
              {activeWorkspace.name} · {activeWorkspace.role}
            </span>
          )}
        </div>
      </Card>

      {/* Profile Information (Read-only per DEC-V2-003) */}
      <Card variant="elevated" className="p-6">
        <CardHeader>
          <CardTitle className="font-headline text-lg">Profile information</CardTitle>
          <CardDescription>
            Account details are read-only in this release (profile editing and password changes are
            not yet supported by the API).
          </CardDescription>
        </CardHeader>
        <CardContent className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-on-surface-variant">Display name</span>
            <div className="rounded-[var(--radius-default)] border border-outline-variant/60 bg-surface-container-low px-3 py-2 text-sm font-medium text-on-surface">
              {user?.displayName ?? '—'}
            </div>
          </div>
          <div className="space-y-1">
            <span className="text-xs font-semibold text-on-surface-variant">Email address</span>
            <div className="rounded-[var(--radius-default)] border border-outline-variant/60 bg-surface-container-low px-3 py-2 text-sm font-medium text-on-surface break-all">
              {user?.email ?? '—'}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Account & Quick Navigation */}
      <Card variant="elevated" className="p-6">
        <CardHeader>
          <CardTitle className="font-headline text-lg">Account &amp; session</CardTitle>
          <CardDescription>
            Navigate to workspace administration or sign out of your current session.
          </CardDescription>
        </CardHeader>
        <CardContent className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Link to="/workspaces">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                leftIcon={<Building2 className="h-4 w-4" aria-hidden="true" />}
              >
                Workspace Settings
              </Button>
            </Link>
            <Link to="/my-tasks">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                leftIcon={<CheckSquare className="h-4 w-4" aria-hidden="true" />}
              >
                My Tasks
              </Button>
            </Link>
          </div>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={() => void handleSignOut()}
            leftIcon={<LogOut className="h-4 w-4" aria-hidden="true" />}
          >
            Sign Out
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
