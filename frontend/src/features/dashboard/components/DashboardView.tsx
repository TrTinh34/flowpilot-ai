import { useQuery } from '@tanstack/react-query';
import {
  CheckCircle2,
  CircleAlert,
  CheckSquare,
  Clock,
  Columns3,
  FolderKanban,
  ListTodo,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '@/app/store/auth.store';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ProjectOverview } from './ProjectOverview';
import { PageHeader } from '@/components/common/PageHeader';
import { DashboardDemo } from '@/features/dashboard/components/DashboardDemo';
import { StatCard } from '@/features/dashboard/components/StatCard';
import { listProjects } from '@/features/project/api/project.api';
import { listMyTasks } from '@/features/task/api/task.api';
import { TaskMetadata } from '@/features/task/components/TaskMetadata';
import { useShellContext } from '@/layouts/useShellContext';
import { extractApiErrorMessage } from '@/services/api-client';

export function DashboardView() {
  const revision = useAuthStore((state) => state.sessionRevision);
  const { workspace, workspaceId } = useShellContext();
  const myTasks = useQuery({
    queryKey: ['my-tasks', revision, 0],
    queryFn: () => listMyTasks(0),
  });
  const projects = useQuery({
    queryKey: ['projects', revision, workspaceId ?? '', 0],
    queryFn: () => listProjects(workspaceId ?? '', 0),
    enabled: Boolean(workspaceId),
  });

  const assigned = myTasks.data?.data ?? [];
  const openTasks = assigned.filter(({ status }) => status !== 'DONE');
  const completedCount = assigned.length - openTasks.length;
  const due = openTasks
    .filter(({ dueDate }) => Boolean(dueDate))
    .sort((a, b) => (a.dueDate ?? '').localeCompare(b.dueDate ?? ''));
  const preview = [
    ...due,
    ...openTasks.filter((task) => !due.includes(task)),
    ...assigned.filter((task) => task.status === 'DONE'),
  ].slice(0, 5);
  const projectList = projects.data?.data ?? [];
  const today = new Date().toISOString().slice(0, 10);
  const overdueCount = due.filter(({ dueDate }) => dueDate && dueDate.slice(0, 10) < today).length;

  return (
    <div className="workspace-page dashboard-page">
      <PageHeader
        title="Workspace Dashboard"
        description={workspace?.name}
        actions={
          <>
            <Button asChild variant="outline">
              <Link to="/my-tasks">Open My Tasks</Link>
            </Button>
            <Button asChild>
              <Link to="/ai/planner">
                <Sparkles aria-hidden="true" /> Open AI Planner
              </Link>
            </Button>
          </>
        }
      />
      <section
        aria-label="Workspace metrics"
        className="dashboard-metrics grid grid-cols-2 gap-3 lg:grid-cols-4"
      >
        <StatCard
          label="Assigned to me"
          value={myTasks.isSuccess ? assigned.length : undefined}
          hint="Current page"
          icon={ListTodo}
        />
        <StatCard
          label="Open tasks"
          value={myTasks.isSuccess ? openTasks.length : undefined}
          hint={
            myTasks.isSuccess
              ? `${due.length} with due date`
              : myTasks.isError
                ? 'Unavailable'
                : 'Loading'
          }
          icon={Clock}
          toneClass="bg-[var(--color-info-bg)] text-[var(--info-text)]"
        />
        <StatCard
          label="Completed"
          value={myTasks.isSuccess ? completedCount : undefined}
          hint="Current page"
          icon={CheckCircle2}
          toneClass="bg-[var(--color-success-bg)] text-[var(--success-text)]"
        />
        <StatCard
          label="Overdue"
          value={myTasks.isSuccess ? overdueCount : undefined}
          hint="Assigned tasks on this page"
          icon={CircleAlert}
          toneClass="bg-[var(--color-error-bg)] text-[var(--color-error-text)]"
        />
      </section>
      <div className="dashboard-workspace-grid">
        {workspaceId ? (
          <ProjectOverview
            key={`${revision}:${workspaceId}`}
            workspaceId={workspaceId}
            revision={revision}
          />
        ) : (
          <section className="dashboard-project space-y-5 border border-border bg-card p-4 sm:p-5">
            <h2 className="text-section-title border-b border-border pb-4">Project overview</h2>
            <p className="text-secondary">Select a workspace to view project progress.</p>
          </section>
        )}
        <section aria-labelledby="dashboard-projects" className="workspace-panel min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h2 id="dashboard-projects" className="text-section-title">
              Workspace projects
            </h2>
            {workspaceId && projectList.length > 0 && (
              <Link
                to={`/workspaces/${workspaceId}/projects`}
                className="text-xs font-medium text-action-link hover:underline"
              >
                Projects
              </Link>
            )}
          </div>
          {!workspaceId && (
            <div className="mt-3">
              <EmptyState
                compact
                headingLevel="h3"
                icon={FolderKanban}
                title="No workspace selected"
                description="Create or join a workspace to organize projects."
                action={
                  <Button asChild variant="outline" size="sm">
                    <Link to="/workspaces">Workspaces</Link>
                  </Button>
                }
              />
            </div>
          )}
          {workspaceId && projects.isPending && (
            <div className="mt-3">
              <LoadingState label="Loading workspace projects" variant="list" />
            </div>
          )}
          {workspaceId && projects.isError && (
            <div className="mt-3">
              <ErrorState
                title="Could not load workspace projects"
                message={extractApiErrorMessage(projects.error)}
                onRetry={() => void projects.refetch()}
              />
            </div>
          )}
          {workspaceId &&
            projects.isSuccess &&
            (projectList.length ? (
              <ul className="mt-3 divide-y divide-border">
                {projectList.slice(0, 5).map((project) => (
                  <li
                    key={project.id}
                    className="flex min-w-0 flex-wrap items-center justify-between gap-2 py-3"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Link
                        to={`/projects/${project.id}/overview`}
                        className="min-w-0 wrap-anywhere text-sm font-medium text-foreground transition-colors hover:text-action-link hover:underline"
                      >
                        {project.name}
                      </Link>
                      <Badge tone={project.status === 'ACTIVE' ? 'success' : 'neutral'}>
                        {project.status === 'ACTIVE' ? 'Active' : 'Archived'}
                      </Badge>
                    </div>
                    <div className="flex shrink-0 items-center gap-2 text-xs">
                      <Link
                        to={`/projects/${project.id}/tasks`}
                        aria-label={`Tasks for ${project.name}`}
                        className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] px-2 py-1 font-medium text-action-link hover:bg-muted"
                      >
                        <CheckSquare className="size-3.5" aria-hidden="true" />
                        Tasks
                      </Link>
                      <Link
                        to={`/projects/${project.id}/board`}
                        aria-label={`Board for ${project.name}`}
                        className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] px-2 py-1 font-medium text-action-link hover:bg-muted"
                      >
                        <Columns3 className="size-3.5" aria-hidden="true" />
                        Board
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-3">
                <EmptyState
                  compact
                  headingLevel="h3"
                  icon={FolderKanban}
                  title="No projects in this workspace yet."
                  action={
                    <Button asChild variant="outline" size="sm">
                      <Link to={`/workspaces/${workspaceId}/projects`}>Open projects</Link>
                    </Button>
                  }
                />
              </div>
            ))}
        </section>
        <section aria-labelledby="dashboard-my-tasks" className="workspace-panel min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h2 id="dashboard-my-tasks" className="text-section-title">
              My Tasks
            </h2>
            {myTasks.isSuccess && assigned.length > 0 && (
              <Link to="/my-tasks" className="text-xs font-medium text-action-link hover:underline">
                View all
              </Link>
            )}
          </div>
          {myTasks.isPending && (
            <div className="mt-3">
              <LoadingState label="Loading assigned tasks" variant="list" />
            </div>
          )}
          {myTasks.isError && (
            <div className="mt-3">
              <ErrorState
                title="Could not load assigned tasks"
                message={extractApiErrorMessage(myTasks.error)}
                onRetry={() => void myTasks.refetch()}
              />
            </div>
          )}
          {myTasks.isSuccess &&
            (preview.length ? (
              <ul className="mt-3 divide-y divide-border">
                {preview.map((task) => (
                  <li
                    key={task.id}
                    className="flex min-w-0 flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <Link
                      to={`/tasks/${task.id}`}
                      className="min-w-0 wrap-anywhere text-sm font-medium text-foreground transition-colors hover:text-action-link hover:underline"
                    >
                      {task.title}
                    </Link>
                    <TaskMetadata task={task} />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-3">
                <EmptyState compact headingLevel="h3" title="No tasks assigned to you yet." />
              </div>
            ))}
        </section>
      </div>

      {import.meta.env.DEV && import.meta.env.VITE_USE_MOCK_API === 'true' && <DashboardDemo />}
    </div>
  );
}
