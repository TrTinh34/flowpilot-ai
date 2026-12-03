import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeftRight, Lock, Plus, Shield, Trash2, UserPlus } from 'lucide-react';
import { z } from 'zod';
import { useAuthStore } from '@/app/store/auth.store';
import { useUiStore } from '@/app/store/ui.store';
import { Avatar } from '@/components/common/Avatar';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { FormErrorBanner } from '@/components/common/FormErrorBanner';
import { LoadingState } from '@/components/common/LoadingState';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  changeWorkspaceRole,
  listWorkspaceMembers,
  listWorkspaces,
  removeWorkspaceMember,
  sendInvitation,
  transferWorkspace,
  type Workspace,
  type WorkspaceMember,
} from '@/features/workspace/api/workspace.api';
import { CreateWorkspaceDialog } from '@/features/workspace/components/CreateWorkspaceDialog';
import { TransferOwnershipDialog } from '@/features/workspace/components/TransferOwnershipDialog';
import { useWorkspaceSwitch } from '@/features/workspace/hooks/useWorkspaceSwitch';
import { queryKeys } from '@/lib/query-keys';
import { extractApiErrorMessage } from '@/services/api-client';

const inviteSchema = z.object({
  email: z.string().trim().min(1, 'Email is required.').email('Enter a valid email address.'),
  role: z.enum(['ADMIN', 'MEMBER']),
});

type InviteFormValues = z.infer<typeof inviteSchema>;

export function WorkspaceSettingsPage() {
  const revision = useAuthStore((s) => s.sessionRevision);
  const viewer = useAuthStore((s) => s.user);
  const activeWorkspaceId = useUiStore((s) => s.activeWorkspaceId);

  const workspacesQuery = useQuery({
    queryKey: queryKeys.workspaces(revision),
    queryFn: () => listWorkspaces(0),
  });

  const workspaces: Workspace[] = workspacesQuery.data?.data ?? [];
  const effectiveWorkspaceId =
    workspaces.find((w) => w.id === activeWorkspaceId)?.id ?? workspaces[0]?.id ?? '';
  const { switchWorkspace } = useWorkspaceSwitch(workspaces);

  if (workspacesQuery.isLoading) {
    return <LoadingState label="Loading workspaces..." />;
  }

  if (workspacesQuery.isError) {
    return (
      <ErrorState
        title="Unable to load workspaces"
        message={extractApiErrorMessage(workspacesQuery.error)}
        onRetry={() => void workspacesQuery.refetch()}
      />
    );
  }

  if (!effectiveWorkspaceId) {
    return (
      <EmptyState
        title="No workspace found"
        description="Create a workspace to manage settings and members."
      />
    );
  }

  return (
    <WorkspaceSettingsScoped
      key={`${revision}-${effectiveWorkspaceId}`}
      revision={revision}
      viewerId={viewer?.id ?? ''}
      viewerLabel={viewer ? `${viewer.displayName} (${viewer.email})` : 'Owner'}
      workspaceId={effectiveWorkspaceId}
      workspaces={workspaces}
      onSwitchWorkspace={(id) => void switchWorkspace(id)}
    />
  );
}

function WorkspaceSettingsScoped({
  revision,
  viewerId,
  viewerLabel,
  workspaceId,
  workspaces,
  onSwitchWorkspace,
}: {
  revision: number;
  viewerId: string;
  viewerLabel: string;
  workspaceId: string;
  workspaces: Workspace[];
  onSwitchWorkspace: (id: string) => void;
}) {
  const queryClient = useQueryClient();
  const [createOpen, setCreateOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);
  const [memberToRemove, setMemberToRemove] = useState<WorkspaceMember | null>(null);
  const [invitePreviewUrl, setInvitePreviewUrl] = useState<string | null>(null);
  const [inviteSentEmail, setInviteSentEmail] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const membersQuery = useQuery({
    queryKey: queryKeys.workspaceMembers(revision, workspaceId),
    queryFn: () => listWorkspaceMembers(workspaceId),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<InviteFormValues>({
    resolver: zodResolver(inviteSchema),
    defaultValues: { email: '', role: 'MEMBER' },
  });

  const refreshWorkspaceQueries = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.workspaces(revision) }),
      queryClient.invalidateQueries({ queryKey: queryKeys.workspaceMembers(revision, workspaceId) }),
    ]);
  };

  const inviteMutation = useMutation({
    mutationFn: (values: InviteFormValues) =>
      sendInvitation(workspaceId, values.email, values.role),
    onSuccess: (res, variables) => {
      setActionError(null);
      setInvitePreviewUrl(res.previewUrl ?? null);
      setInviteSentEmail(variables.email);
      reset();
    },
    onError: (err) => {
      setActionError(extractApiErrorMessage(err));
    },
  });

  const roleMutation = useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: 'ADMIN' | 'MEMBER' }) =>
      changeWorkspaceRole(workspaceId, userId, role),
    onSuccess: async () => {
      setActionError(null);
      await refreshWorkspaceQueries();
    },
    onError: (err) => setActionError(extractApiErrorMessage(err)),
  });

  const removeMutation = useMutation({
    mutationFn: (userId: string) => removeWorkspaceMember(workspaceId, userId),
    onSuccess: async (_, userId) => {
      setActionError(null);
      setMemberToRemove(null);
      await refreshWorkspaceQueries();
      if (userId === viewerId) {
        const nextWs = workspaces.find((w) => w.id !== workspaceId);
        if (nextWs) onSwitchWorkspace(nextWs.id);
      }
    },
    onError: (err) => {
      setActionError(extractApiErrorMessage(err));
      setMemberToRemove(null);
    },
  });

  const workspace = membersQuery.data?.workspace;
  const members = membersQuery.data?.data ?? [];
  const canAdmin = workspace?.role === 'OWNER' || workspace?.role === 'ADMIN';
  const isOwner = workspace?.role === 'OWNER';
  const eligibleTransferTargets = members.filter((m) => m.userId !== viewerId);

  if (membersQuery.isLoading) {
    return <LoadingState label="Loading workspace settings..." />;
  }

  if (membersQuery.isError) {
    return (
      <ErrorState
        title="Unable to load workspace settings"
        message={extractApiErrorMessage(membersQuery.error)}
        onRetry={() => void membersQuery.refetch()}
      />
    );
  }

  return (
    <div className="mx-auto max-w-[1040px] space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl md:text-3xl font-bold tracking-tight text-on-surface">
            Workspace Settings
          </h1>
          <p className="mt-1 text-sm text-on-surface-variant">
            Manage {workspace?.name} details, members, invitations, and ownership.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => setCreateOpen(true)}
            leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
          >
            Create Workspace
          </Button>
          {isOwner && eligibleTransferTargets.length > 0 && (
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => setTransferOpen(true)}
              leftIcon={<ArrowLeftRight className="h-4 w-4" aria-hidden="true" />}
            >
              Transfer Ownership
            </Button>
          )}
        </div>
      </div>

      {/* General Information (Read-Only per DEC-V2-003) */}
      <Card variant="elevated" className="p-6">
        <CardHeader>
          <CardTitle className="font-headline text-lg">General information</CardTitle>
          <CardDescription>
            Workspace identity is read-only in this release (workspace rename is not yet supported
            by the API).
          </CardDescription>
        </CardHeader>
        <CardContent className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-on-surface-variant">Workspace name</span>
            <div className="rounded-[var(--radius-default)] border border-outline-variant/60 bg-surface-container-low px-3 py-2 text-sm font-medium text-on-surface">
              {workspace?.name}
            </div>
          </div>
          <div className="space-y-1">
            <span className="text-xs font-semibold text-on-surface-variant">Your role</span>
            <div className="rounded-[var(--radius-default)] border border-outline-variant/60 bg-surface-container-low px-3 py-2 font-mono text-sm font-semibold text-primary">
              {workspace?.role}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Member Restricted Banner */}
      {!canAdmin && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-[var(--radius-md)] border border-outline-variant/70 bg-surface-container-low p-4 text-sm text-on-surface-variant"
        >
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-outline" aria-hidden="true" />
          <div>
            <div className="font-semibold text-on-surface">Member access (Restricted)</div>
            <p className="mt-0.5 text-xs">
              Only workspace owners and admins can invite members, change roles, or transfer
              ownership.
            </p>
          </div>
        </div>
      )}

      {/* Members & Roles */}
      <Card variant="elevated" className="p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="font-headline text-lg font-semibold text-on-surface">
              Members &amp; roles ({members.length})
            </h2>
            <p className="mt-0.5 text-xs text-on-surface-variant">
              Control who can access projects and manage workspace settings.
            </p>
          </div>
        </div>

        <FormErrorBanner message={actionError} />

        {canAdmin && (
          <form
            onSubmit={handleSubmit((values) => inviteMutation.mutate(values))}
            className="flex flex-col gap-3 rounded-[var(--radius-md)] border border-outline-variant/60 bg-surface-container-low p-4 sm:flex-row sm:items-end"
          >
            <label className="flex-1 flex flex-col gap-1">
              <span className="text-xs font-semibold text-on-surface">Invite member by email</span>
              <Input
                type="email"
                placeholder="colleague@northstar.io"
                hasError={Boolean(errors.email)}
                {...register('email')}
              />
              {errors.email && (
                <span role="alert" className="text-xs text-error">
                  {errors.email.message}
                </span>
              )}
            </label>

            <label className="flex flex-col gap-1 sm:w-36">
              <span className="text-xs font-semibold text-on-surface">Role</span>
              <select
                {...register('role')}
                className="h-10 rounded-[var(--radius-default)] border border-outline-variant/80 bg-surface-container-lowest px-3 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="MEMBER">MEMBER</option>
                <option value="ADMIN">ADMIN</option>
              </select>
            </label>

            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={inviteMutation.isPending}
              leftIcon={<UserPlus className="h-4 w-4" aria-hidden="true" />}
            >
              Invite
            </Button>
          </form>
        )}

        {(invitePreviewUrl || inviteSentEmail) && (
          <div
            role="status"
            className="rounded-[var(--radius-md)] border border-success/40 bg-success-container/40 p-3.5 text-xs text-on-surface space-y-1"
          >
            <div className="font-semibold text-success">
              {invitePreviewUrl
                ? 'Invitation created (share local acceptance link below)'
                : `Invitation email sent to ${inviteSentEmail}`}
            </div>
            {invitePreviewUrl && (
              <p className="break-all font-mono text-[11px] text-on-surface-variant">
                {invitePreviewUrl}
              </p>
            )}
          </div>
        )}

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Member</TableHead>
                <TableHead>Role</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {members.map((member) => {
                const isSelf = member.userId === viewerId;
                const canModifyRole = canAdmin && member.role !== 'OWNER' && !isSelf;
                const canRemove =
                  (canAdmin && member.role !== 'OWNER') || (isSelf && member.role !== 'OWNER');

                return (
                  <TableRow key={member.userId}>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <Avatar name={member.user.displayName} size="sm" />
                        <span className="font-medium text-on-surface">
                          {member.user.displayName}
                          {isSelf && (
                            <span className="ml-1.5 font-mono text-[10px] text-outline">(You)</span>
                          )}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {canModifyRole ? (
                        <select
                          aria-label={`Role for ${member.user.displayName}`}
                          value={member.role}
                          disabled={roleMutation.isPending}
                          onChange={(e) =>
                            roleMutation.mutate({
                              userId: member.userId,
                              role: e.target.value as 'ADMIN' | 'MEMBER',
                            })
                          }
                          className="h-8 rounded-[var(--radius-sm)] border border-outline-variant/80 bg-surface-container-lowest px-2 font-mono text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                          <option value="ADMIN">ADMIN</option>
                          <option value="MEMBER">MEMBER</option>
                        </select>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-surface-variant px-2.5 py-0.5 font-mono text-xs font-semibold text-primary">
                          <Shield className="h-3 w-3" aria-hidden="true" />
                          {member.role}
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {canRemove ? (
                        <Button
                          type="button"
                          variant="tertiary"
                          size="sm"
                          onClick={() => setMemberToRemove(member)}
                          aria-label={`Remove ${member.user.displayName}`}
                          leftIcon={<Trash2 className="h-3.5 w-3.5 text-error" aria-hidden="true" />}
                        >
                          {isSelf ? 'Leave' : 'Remove'}
                        </Button>
                      ) : (
                        <span className="font-mono text-xs text-outline">—</span>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </Card>

      <CreateWorkspaceDialog open={createOpen} onClose={() => setCreateOpen(false)} />

      <TransferOwnershipDialog
        open={transferOpen}
        onClose={() => setTransferOpen(false)}
        workspaceName={workspace?.name ?? 'Workspace'}
        currentOwnerLabel={viewerLabel}
        eligibleMembers={eligibleTransferTargets}
        onTransfer={async (targetUserId) => {
          await transferWorkspace(workspaceId, targetUserId);
          await refreshWorkspaceQueries();
        }}
      />

      <ConfirmDialog
        open={Boolean(memberToRemove)}
        onClose={() => setMemberToRemove(null)}
        onConfirm={() => {
          if (memberToRemove) removeMutation.mutate(memberToRemove.userId);
        }}
        title={
          memberToRemove?.userId === viewerId ? 'Leave workspace' : 'Remove workspace member'
        }
        description={
          memberToRemove?.userId === viewerId
            ? `Are you sure you want to leave ${workspace?.name}?`
            : `Remove ${memberToRemove?.user.displayName ?? 'this member'} from ${workspace?.name}?`
        }
        confirmLabel={memberToRemove?.userId === viewerId ? 'Leave' : 'Remove'}
        destructive
        isLoading={removeMutation.isPending}
      />
    </div>
  );
}
