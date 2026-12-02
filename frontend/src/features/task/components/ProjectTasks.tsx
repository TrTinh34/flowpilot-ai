import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CheckSquare } from 'lucide-react';
import { useAuthStore } from '@/app/store/auth.store';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { ProjectWorkspaceHeader } from '@/features/project/components/ProjectWorkspaceHeader';
import { Pagination } from '@/components/common/Pagination';
import { getProjectMembers } from '@/features/project/api/project.api';
import { listProjectTasks } from '@/features/task/api/task.api';
import { TaskList } from './TaskList';
import { CreateProjectTask } from './CreateProjectTask';
import { extractApiErrorMessage } from '@/services/api-client';

export function ProjectTasks({ projectId }: { projectId: string }) {
  const revision = useAuthStore((state) => state.sessionRevision);
  const [page, setPage] = useState(0);
  const tasks = useQuery({
    queryKey: ['project-tasks', revision, projectId, page],
    queryFn: () => listProjectTasks(projectId, page),
  });
  const project = useQuery({
    queryKey: ['project-members', revision, projectId],
    queryFn: () => getProjectMembers(projectId),
  });
  const assignees = new Map(
    project.data?.data.map(({ userId, user }) => [userId, user.displayName]),
  );

  return (
    <div className="workspace-page">
      <ProjectWorkspaceHeader
        project={project.data?.project}
        section="tasks"
        actions={
          project.isSuccess &&
          project.data.canManage &&
          project.data.project.status === 'ACTIVE' && (
            <CreateProjectTask projectId={projectId} members={project.data.data} />
          )
        }
      />
      {(tasks.isPending || project.isPending) && (
        <LoadingState label="Loading project tasks" variant="list" />
      )}
      {tasks.isError && (
        <ErrorState
          title="Could not load project tasks"
          message={extractApiErrorMessage(tasks.error)}
          onRetry={() => void tasks.refetch()}
        />
      )}
      {project.isError && (
        <ErrorState
          title="Could not load project details"
          message={extractApiErrorMessage(project.error)}
          onRetry={() => void project.refetch()}
        />
      )}
      {tasks.isSuccess &&
        (tasks.data.data.length ? (
          <TaskList tasks={tasks.data.data} assignees={assignees} />
        ) : (
          <EmptyState
            icon={CheckSquare}
            title="No tasks on this page."
            description={
              project.data?.canManage && project.data?.project.status === 'ACTIVE'
                ? 'Use Create task to add work to this project.'
                : undefined
            }
          />
        ))}
      <Pagination
        page={page}
        hasNext={tasks.isSuccess && tasks.data.data.length >= tasks.data.size}
        onPageChange={setPage}
      />
    </div>
  );
}
