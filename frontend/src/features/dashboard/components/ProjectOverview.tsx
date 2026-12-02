import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { Pagination } from '@/components/common/Pagination';
import { Select } from '@/components/ui/select';
import { getProjectMembers, listProjects } from '@/features/project/api/project.api';
import { extractApiErrorMessage } from '@/services/api-client';
import { AuditLogTable } from './AuditLogTable';
import { ProjectMetricsChart } from './ProjectMetricsChart';

export function ProjectOverview({
  workspaceId,
  revision,
}: {
  workspaceId: string;
  revision: number;
}) {
  const [page, setPage] = useState(0);
  const [selectedId, setSelectedId] = useState('');
  const projects = useQuery({
    queryKey: ['projects', revision, workspaceId, page],
    queryFn: () => listProjects(workspaceId, page),
  });
  const activeProjects = projects.data?.data.filter(({ status }) => status === 'ACTIVE') ?? [];
  const projectId = activeProjects.find(({ id }) => id === selectedId)?.id ?? activeProjects[0]?.id;
  const access = useQuery({
    queryKey: ['project-members', revision, projectId ?? ''],
    queryFn: () => getProjectMembers(projectId ?? ''),
    enabled: projects.isSuccess && Boolean(projectId),
  });

  return (
    <section
      aria-labelledby="project-overview"
      className="dashboard-project min-w-0 space-y-5 border border-border bg-card p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <h2 id="project-overview" className="text-section-title">
          Project overview
        </h2>
        {projectId && (
          <Link
            to={`/projects/${projectId}/board`}
            className="text-sm font-medium text-action-link hover:underline"
          >
            Open board
          </Link>
        )}
      </div>
      {projects.isPending && <LoadingState label="Loading projects for overview" variant="list" />}
      {projects.isError && (
        <ErrorState
          headingLevel="h3"
          title="Could not load projects for overview"
          message={extractApiErrorMessage(projects.error)}
          onRetry={() => void projects.refetch()}
        />
      )}
      {projects.isSuccess && (
        <>
          {projectId ? (
            <div className="grid min-w-0 max-w-sm gap-1.5">
              <label htmlFor="overview-project" className="text-sm font-medium">
                Project
              </label>
              <Select
                id="overview-project"
                name="project"
                value={projectId}
                onChange={(event) => setSelectedId(event.currentTarget.value)}
              >
                {activeProjects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </Select>
            </div>
          ) : (
            <EmptyState compact headingLevel="h3" title="No active projects on this page." />
          )}
          <Pagination
            label="Project list pagination"
            page={page}
            hasNext={projects.data.data.length === projects.data.size}
            onPageChange={setPage}
          />
          {projectId && (
            <>
              <ProjectMetricsChart projectId={projectId} revision={revision} />
              {access.isPending && <LoadingState label="Checking audit access" variant="list" />}
              {access.isError && (
                <ErrorState
                  headingLevel="h3"
                  title="Could not check audit access"
                  message={extractApiErrorMessage(access.error)}
                  onRetry={() => void access.refetch()}
                />
              )}
              {access.isSuccess && access.data.canManage && (
                <AuditLogTable key={projectId} projectId={projectId} revision={revision} />
              )}
            </>
          )}
        </>
      )}
    </section>
  );
}
