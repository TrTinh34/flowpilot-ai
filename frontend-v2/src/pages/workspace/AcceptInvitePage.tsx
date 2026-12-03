import { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Check, CheckCircle2, MailCheck, AlertTriangle } from 'lucide-react';
import { selectIsAuthenticated, useAuthStore } from '@/app/store/auth.store';
import { useUiStore } from '@/app/store/ui.store';
import { FormErrorBanner } from '@/components/common/FormErrorBanner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { acceptInvitation } from '@/features/workspace/api/workspace.api';
import { AuthLayout } from '@/layouts/AuthLayout';
import { extractApiErrorMessage } from '@/services/api-client';

export function AcceptInvitePage() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const hashToken = new URLSearchParams(location.hash.replace(/^#/, '')).get('token');
  const token = (hashToken ?? searchParams.get('token'))?.trim() ?? '';
  const isAuthenticated = useAuthStore(selectIsAuthenticated);
  const setActiveWorkspaceId = useUiStore((s) => s.setActiveWorkspaceId);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [acceptedWorkspaceId, setAcceptedWorkspaceId] = useState<string | null>(null);

  const acceptMutation = useMutation({
    mutationFn: () => acceptInvitation(token),
    onSuccess: (res) => {
      setAcceptedWorkspaceId(res.workspaceId);
      setActiveWorkspaceId(res.workspaceId);
      queryClient.invalidateQueries({ queryKey: ['workspaces'] });
    },
  });

  if (!token) {
    return (
      <AuthLayout>
        <Card variant="elevated" className="p-6 text-center">
          <CardHeader className="items-center">
            <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-error-container text-on-error-container">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <CardTitle>Invitation invalid or expired</CardTitle>
            <CardDescription>
              This invitation link is missing a valid token. Ask your workspace administrator to send
              a new invitation.
            </CardDescription>
          </CardHeader>
          <CardContent className="mt-4">
            <Link to="/dashboard">
              <Button variant="primary" className="w-full">
                Go to Dashboard
              </Button>
            </Link>
          </CardContent>
        </Card>
      </AuthLayout>
    );
  }

  if (acceptedWorkspaceId) {
    return (
      <AuthLayout>
        <Card variant="elevated" className="p-6 text-center">
          <CardHeader className="items-center">
            <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-success-container text-on-success-container">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <CardTitle>Welcome to the workspace</CardTitle>
            <CardDescription>
              Your invitation has been accepted and your workspace membership is now active.
            </CardDescription>
          </CardHeader>
          <CardContent className="mt-4 flex flex-col gap-2">
            <Button
              variant="primary"
              className="w-full"
              onClick={() => navigate(`/workspaces/${acceptedWorkspaceId}/projects`)}
            >
              Open Workspace Projects
            </Button>
            <Button variant="tertiary" className="w-full" onClick={() => navigate('/dashboard')}>
              Go to Dashboard
            </Button>
          </CardContent>
        </Card>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <Card variant="elevated" className="p-6">
        <CardHeader>
          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-surface-variant text-primary">
            <MailCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <CardTitle className="font-headline text-2xl font-bold text-on-surface">
            Workspace Invitation
          </CardTitle>
          <CardDescription className="text-sm text-on-surface-variant">
            Accept this invitation to join the workspace and collaborate on projects.
          </CardDescription>
        </CardHeader>

        <CardContent className="mt-5 space-y-4">
          {acceptMutation.error && (
            <FormErrorBanner message={extractApiErrorMessage(acceptMutation.error)} />
          )}

          {!isAuthenticated ? (
            <div className="space-y-3">
              <div className="rounded-[var(--radius-default)] border border-outline-variant/60 bg-surface-container-low p-3.5 text-sm text-on-surface-variant">
                Please sign in with your invited email address before accepting this invitation.
              </div>
              <Button
                variant="primary"
                className="w-full"
                onClick={() => navigate('/login', { state: { from: location } })}
              >
                Sign In to Accept Invitation
              </Button>
            </div>
          ) : (
            <Button
              variant="primary"
              className="w-full"
              isLoading={acceptMutation.isPending}
              leftIcon={<Check className="h-4 w-4" aria-hidden="true" />}
              onClick={() => acceptMutation.mutate()}
            >
              Accept Invitation
            </Button>
          )}
        </CardContent>
      </Card>
    </AuthLayout>
  );
}
