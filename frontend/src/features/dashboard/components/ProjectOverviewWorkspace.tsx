import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/app/store/auth.store';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { getProjectMembers } from '@/features/project/api/project.api';
import { ProjectWorkspaceHeader } from '@/features/project/components/ProjectWorkspaceHeader';
import { extractApiErrorMessage } from '@/services/api-client';
import { AuditLogTable } from './AuditLogTable';
import { ProjectMetricsChart } from './ProjectMetricsChart';

export function ProjectOverviewWorkspace({ projectId }: { projectId: string }) {
  const revision = useAuthStore((state) => state.sessionRevision);
  const access = useQuery({
    queryKey: ['project-members', revision, projectId],
    queryFn: () => getProjectMembers(projectId),
  });

  return (
    <div className="workspace-page">
      <ProjectWorkspaceHeader project={access.data?.project} section="overview" />
      {access.isPending && <LoadingState label="Loading project" variant="detail" />}
      {access.isError && (
        <ErrorState
          title="Could not load project"
          message={extractApiErrorMessage(access.error)}
          onRetry={() => void access.refetch()}
        />
      )}
      {access.isSuccess && (
        <>
          <section className="workspace-panel" aria-label="Project progress">
            <h2 className="text-section-title mb-4">Project progress</h2>
            <ProjectMetricsChart projectId={projectId} revision={revision} />
          </section>
          {access.data.canManage && (
            <div className="workspace-panel">
              <AuditLogTable projectId={projectId} revision={revision} />
            </div>
          )}
        </>
      )}
    </div>
  );
}
