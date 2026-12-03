import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Lock, Save, UserPlus } from 'lucide-react';
import { useAuthStore } from '@/app/store/auth.store';
import { useUiStore } from '@/app/store/ui.store';
import { Avatar } from '@/components/common/Avatar';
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
  addProjectMember,
  getProjectMembers,
  updateProject,
  type ProjectRole,
  type ProjectStatus,
} from '@/features/project/api/project.api';
import { listWorkspaceMembers } from '@/features/workspace/api/workspace.api';
import { queryKeys } from '@/lib/query-keys';
import { extractApiErrorMessage } from '@/services/api-client';

export function ProjectSettingsPage() {
  const { projectId = '' } = useParams();
  const revision = useAuthStore((s) => s.sessionRevision);
  const activeWorkspaceId = useUiStore((s) => s.activeWorkspaceId);
  const setActiveWorkspaceId = useUiStore((s) => s.setActiveWorkspaceId);

  const membersQuery = useQuery({
    queryKey: queryKeys.projectMembers(revision, projectId),
    queryFn: () => getProjectMembers(projectId),
    enabled: Boolean(projectId),
  });

  const projectWorkspaceId = membersQuery.data?.project.workspaceId;
  useEffect(() => {
    if (projectWorkspaceId && projectWorkspaceId !== activeWorkspaceId) {
      setActiveWorkspaceId(projectWorkspaceId);
    }
  }, [projectWorkspaceId, activeWorkspaceId, setActiveWorkspaceId]);

  if (membersQuery.isLoading) {
    return <LoadingState label="Loading project settings..." />;
  }

  if (membersQuery.isError) {
    return (
      <ErrorState
        title="Unable to load project settings"
        message={extractApiErrorMessage(membersQuery.error)}
        onRetry={() => void membersQuery.refetch()}
      />
    );
  }

  const data = membersQuery.data;
  if (!data) {
    return (
      <EmptyState
        title="Project not found"
        description="The requested project could not be loaded."
      />
    );
  }

  return (
    <ProjectSettingsScoped
      key={`${revision}-${projectId}-${data.project.name}-${data.project.status}`}
      revision={revision}
      projectId={projectId}
      workspaceId={data.project.workspaceId}
      initialName={data.project.name}
      initialStatus={data.project.status}
      members={data.data}
      canManage={data.canManage}
      canAssignManager={data.canAssignManager}
    />
  );
}

function ProjectSettingsScoped({
  revision,
  projectId,
  workspaceId,
  initialName,
  initialStatus,
  members,
  canManage,
  canAssignManager,
}: {
  revision: number;
  projectId: string;
  workspaceId: string;
  initialName: string;
  initialStatus: ProjectStatus;
  members: Array<{ userId: string; role: ProjectRole; user: { displayName: string } }>;
  canManage: boolean;
  canAssignManager: boolean;
}) {
  const queryClient = useQueryClient();
  const [name, setName] = useState(initialName);
  const [status, setStatus] = useState<ProjectStatus>(initialStatus);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [selectedUserId, setSelectedUserId] = useState('');
  const [selectedRole, setSelectedRole] = useState<ProjectRole>('MEMBER');
  const [memberError, setMemberError] = useState<string | null>(null);

  const workspaceMembersQuery = useQuery({
    queryKey: queryKeys.workspaceMembers(revision, workspaceId),
    queryFn: () => listWorkspaceMembers(workspaceId),
    enabled: canManage && Boolean(workspaceId),
  });

  const eligibleMembers = (workspaceMembersQuery.data?.data ?? []).filter(
    (wm) => !members.some((pm) => pm.userId === wm.userId),
  );
  const effectiveUserId = eligibleMembers.some((m) => m.userId === selectedUserId)
    ? selectedUserId
    : eligibleMembers[0]?.userId ?? '';

  const invalidateProjectQueries = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.projectMembers(revision, projectId) }),
      queryClient.invalidateQueries({ queryKey: queryKeys.projectMetrics(revision, projectId) }),
      queryClient.invalidateQueries({ queryKey: queryKeys.projects(revision, workspaceId) }),
    ]);
  };

  const updateMutation = useMutation({
    mutationFn: () => updateProject(projectId, { name: name.trim(), status }),
    onSuccess: async () => {
      setSaveError(null);
      setSaveMessage('Project settings updated.');
      await invalidateProjectQueries();
    },
    onError: (err) => {
      setSaveMessage(null);
      setSaveError(extractApiErrorMessage(err));
    },
  });

  const addMemberMutation = useMutation({
    mutationFn: () =>
      addProjectMember(projectId, {
        userId: effectiveUserId,
        role: canAssignManager && selectedRole === 'MANAGER' ? 'MANAGER' : 'MEMBER',
      }),
    onSuccess: async () => {
      setMemberError(null);
      setSelectedUserId('');
      await invalidateProjectQueries();
    },
    onError: (err) => setMemberError(extractApiErrorMessage(err)),
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManage || updateMutation.isPending) return;
    if (!name.trim()) {
      setSaveError('Project name is required.');
      return;
    }
    updateMutation.mutate();
  };

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManage || !effectiveUserId || addMemberMutation.isPending) return;
    addMemberMutation.mutate();
  };

  return (
    <div className="mx-auto max-w-[1040px] space-y-6">
      <div>
        <h1 className="font-headline text-2xl md:text-3xl font-bold tracking-tight text-on-surface">
          Project Settings &amp; Members
        </h1>
        <p className="mt-1 text-sm text-on-surface-variant">
          Manage project details, lifecycle status, and team access within this workspace.
        </p>
      </div>

      {!canManage && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-[var(--radius-md)] border border-outline-variant/70 bg-surface-container-low p-4 text-sm text-on-surface-variant"
        >
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-outline" aria-hidden="true" />
          <div>
            <div className="font-semibold text-on-surface">Viewer access (Read-only)</div>
            <p className="mt-0.5 text-xs">
              Only workspace admins/owners or project managers can update project settings or add
              members.
            </p>
          </div>
        </div>
      )}

      {/* Project Details (Danger Zone / Delete Project omitted per DEC-V2-003) */}
      <Card variant="elevated" className="p-6">
        <CardHeader>
          <CardTitle className="font-headline text-lg">Project details</CardTitle>
          <CardDescription>Update project name and active/archived status.</CardDescription>
        </CardHeader>
        <CardContent className="mt-4">
          <form onSubmit={handleSave} className="space-y-4">
            <FormErrorBanner message={saveError} />
            {saveMessage && (
              <div
                role="status"
                className="rounded-[var(--radius-md)] border border-success/40 bg-success-container/40 px-3.5 py-2.5 text-xs font-semibold text-success"
              >
                {saveMessage}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface">Project name</span>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={!canManage || updateMutation.isPending}
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-on-surface">Status</span>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                  disabled={!canManage || updateMutation.isPending}
                  className="h-10 rounded-[var(--radius-default)] border border-outline-variant/80 bg-surface-container-lowest px-3 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60"
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="ARCHIVED">ARCHIVED</option>
                </select>
              </label>
            </div>

            {canManage && (
              <div className="flex justify-end">
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  isLoading={updateMutation.isPending}
                  leftIcon={<Save className="h-4 w-4" aria-hidden="true" />}
                >
                  Save Project Settings
                </Button>
              </div>
            )}
          </form>
        </CardContent>
      </Card>

      {/* Project Members (Remove Member omitted per DEC-V2-003) */}
      <Card variant="elevated" className="p-6 space-y-5">
        <div>
          <h2 className="font-headline text-lg font-semibold text-on-surface">
            Project members ({members.length})
          </h2>
          <p className="mt-0.5 text-xs text-on-surface-variant">
            Assign workspace members to this project and configure their project roles.
          </p>
        </div>

        <FormErrorBanner message={memberError} />

        {canManage && initialStatus === 'ACTIVE' && (
          <form
            onSubmit={handleAddMember}
            className="flex flex-col gap-3 rounded-[var(--radius-md)] border border-outline-variant/60 bg-surface-container-low p-4 sm:flex-row sm:items-end"
          >
            <label className="flex-1 flex flex-col gap-1">
              <span className="text-xs font-semibold text-on-surface">Add workspace member</span>
              <select
                value={effectiveUserId}
                onChange={(e) => setSelectedUserId(e.target.value)}
                disabled={eligibleMembers.length === 0 || addMemberMutation.isPending}
                className="h-10 rounded-[var(--radius-default)] border border-outline-variant/80 bg-surface-container-lowest px-3 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60"
              >
                {eligibleMembers.length === 0 ? (
                  <option value="">All workspace members are already in this project</option>
                ) : (
                  eligibleMembers.map((m) => (
                    <option key={m.userId} value={m.userId}>
                      {m.user.displayName} ({m.role})
                    </option>
                  ))
                )}
              </select>
            </label>

            <label className="flex flex-col gap-1 sm:w-40">
              <span className="text-xs font-semibold text-on-surface">Project role</span>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value as ProjectRole)}
                disabled={addMemberMutation.isPending}
                className="h-10 rounded-[var(--radius-default)] border border-outline-variant/80 bg-surface-container-lowest px-3 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="MEMBER">MEMBER</option>
                {canAssignManager && <option value="MANAGER">MANAGER</option>}
              </select>
            </label>

            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={!effectiveUserId}
              isLoading={addMemberMutation.isPending}
              leftIcon={<UserPlus className="h-4 w-4" aria-hidden="true" />}
            >
              Add Member
            </Button>
          </form>
        )}

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Member</TableHead>
                <TableHead>Project Role</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {members.map((member) => (
                <TableRow key={member.userId}>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <Avatar name={member.user.displayName} size="sm" />
                      <span className="font-medium text-on-surface">{member.user.displayName}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex rounded-full bg-surface-variant px-2.5 py-0.5 font-mono text-xs font-semibold text-primary">
                      {member.role}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
