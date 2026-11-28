import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/app/store/auth.store';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { PageHeader } from '@/components/common/PageHeader';
import { Pagination } from '@/components/common/Pagination';
import { FieldLabel } from '@/components/ui/field-label';
import { Select } from '@/components/ui/select';
import { getProjectMembers, listProjects } from '@/features/project/api/project.api';
import { useShellContext } from '@/layouts/useShellContext';
import { extractApiErrorMessage } from '@/services/api-client';
import { AiPlanWorkflow } from './AiPlanWorkflow';

function WorkspacePlanner({ workspaceId, revision }: { workspaceId: string; revision: number }) {
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState('');
  const projects = useQuery({
    queryKey: ['projects', revision, workspaceId, page],
    queryFn: () => listProjects(workspaceId, page),
  });
  const active = projects.data?.data.filter(({ status }) => status === 'ACTIVE') ?? [];
  const project = active.find(({ id }) => id === selected) ?? active[0];
  const projectId = project?.id ?? '';
  const access = useQuery({
    queryKey: ['project-members', revision, projectId],
    queryFn: () => getProjectMembers(projectId),
    enabled: projects.isSuccess && Boolean(projectId),
  });

  if (projects.isPending) return <LoadingState label="Loading projects" variant="list" />;
  if (projects.isError)
    return (
      <ErrorState
        title="Could not load projects"
        message={extractApiErrorMessage(projects.error)}
        onRetry={() => void projects.refetch()}
      />
    );

  return (
    <>
      {project ? (
        <div className="max-w-sm">
          <FieldLabel label="Project" htmlFor="ai-project">
            <Select
              id="ai-project"
              name="project"
              value={projectId}
              onChange={(event) => setSelected(event.currentTarget.value)}
            >
              {active.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </Select>
          </FieldLabel>
        </div>
      ) : (
        <EmptyState compact title="No active projects on this page." />
      )}
      <Pagination
        label="Project list pagination"
        page={page}
        hasNext={projects.data.data.length === projects.data.size}
        onPageChange={setPage}
      />
      {project && access.isPending && (
        <LoadingState label="Checking project access" variant="list" />
      )}
      {project && access.isError && (
        <ErrorState
          title="Could not check project access"
          message={extractApiErrorMessage(access.error)}
          onRetry={() => void access.refetch()}
        />
      )}
      {project &&
        access.isSuccess &&
        (access.data.canManage && access.data.project.status === 'ACTIVE' ? (
          <AiPlanWorkflow key={projectId} project={project} revision={revision} />
        ) : (
          <EmptyState
            compact
            title="AI planning is unavailable for this project"
            description="Choose an active project you can manage."
          />
        ))}
    </>
  );
}

export function AiPlanner() {
  const revision = useAuthStore((store) => store.sessionRevision);
  const { workspace } = useShellContext();
  return (
    <div className="w-full min-w-0 space-y-6 px-page-gutter py-6">
      <PageHeader title="AI Planner" description={workspace?.name} />
      {workspace ? (
        <WorkspacePlanner
          key={`${revision}:${workspace.id}`}
          workspaceId={workspace.id}
          revision={revision}
        />
      ) : (
        <EmptyState
          title="No workspace selected"
          description="Join or create a workspace to plan a project."
        />
      )}
    </div>
  );
}
