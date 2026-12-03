import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, FolderKanban, Plus, Sparkles } from 'lucide-react';
import { useAuthStore } from '@/app/store/auth.store';
import { useUiStore } from '@/app/store/ui.store';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { PriorityBadge } from '@/components/common/PriorityBadge';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getDashboardMetrics, listProjectAudit } from '@/features/dashboard/api/dashboard.api';
import { listProjects } from '@/features/project/api/project.api';
import { listWorkspaceMyTasks } from '@/features/task/api/workspace-tasks.api';
import { listWorkspaces } from '@/features/workspace/api/workspace.api';
import { CreateWorkspaceDialog } from '@/features/workspace/components/CreateWorkspaceDialog';
import { queryKeys } from '@/lib/query-keys';
import { extractApiErrorMessage } from '@/services/api-client';

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

export function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const revision = useAuthStore((s) => s.sessionRevision);
  const activeWorkspaceId = useUiStore((s) => s.activeWorkspaceId);
  const [createWsOpen, setCreateWsOpen] = useState(false);

  const workspacesQuery = useQuery({
    queryKey: queryKeys.workspaces(revision),
    queryFn: () => listWorkspaces(0),
    staleTime: 30_000,
  });

  const workspaces = workspacesQuery.data?.data ?? [];
  const effectiveWorkspaceId =
    workspaces.find((w) => w.id === activeWorkspaceId)?.id ?? workspaces[0]?.id ?? '';

  const projectsQuery = useQuery({
    queryKey: queryKeys.projects(revision, effectiveWorkspaceId),
    queryFn: () => listProjects(effectiveWorkspaceId, 0),
    enabled: Boolean(effectiveWorkspaceId),
    staleTime: 30_000,
  });

  const myTasksQuery = useQuery({
    queryKey: queryKeys.myTasks(revision, effectiveWorkspaceId),
    queryFn: () => listWorkspaceMyTasks(effectiveWorkspaceId, revision),
    enabled: Boolean(effectiveWorkspaceId),
  });

  const projects = projectsQuery.data?.data ?? [];
  const leadProject = projects[0] ?? null;

  const metricsQuery = useQuery({
    queryKey: queryKeys.projectMetrics(revision, leadProject?.id ?? ''),
    queryFn: ({ signal }) => getDashboardMetrics(leadProject!.id, signal),
    enabled: Boolean(leadProject?.id),
  });

  const auditQuery = useQuery({
    queryKey: queryKeys.projectAudit(revision, leadProject?.id ?? ''),
    queryFn: ({ signal }) => listProjectAudit(leadProject!.id, 0, signal),
    enabled: Boolean(leadProject?.id),
  });

  const firstName = (user?.displayName || user?.email || 'there').split(/[\s@]+/)[0];
  const myTasks = myTasksQuery.data ?? [];

  return (
    <div className="space-y-6">
      {/* Greeting Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl md:text-3xl font-bold tracking-tight text-on-surface">
            {getGreeting()}, {firstName}.
          </h1>
          <p className="mt-1 text-sm text-on-surface-variant">
            Here is your workspace overview, priorities, and recent project momentum.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {effectiveWorkspaceId && (
            <Link to={`/workspaces/${effectiveWorkspaceId}/projects`}>
              <Button variant="secondary" size="md">
                View Projects
              </Button>
            </Link>
          )}
          <Link to="/ai/planner">
            <Button variant="primary" size="md" leftIcon={<Sparkles className="h-4 w-4" aria-hidden="true" />}>
              Open AI Planner
            </Button>
          </Link>
        </div>
      </div>

      {workspacesQuery.isLoading ? (
        <LoadingState label="Loading workspace..." />
      ) : workspacesQuery.isError ? (
        <ErrorState
          title="Unable to load workspaces"
          message={extractApiErrorMessage(workspacesQuery.error)}
          onRetry={() => workspacesQuery.refetch()}
        />
      ) : workspaces.length === 0 ? (
        <EmptyState
          title="No workspaces yet"
          description="Create your first workspace to organize projects, invite teammates, and plan tasks."
          icon={<FolderKanban className="h-5 w-5" aria-hidden="true" />}
          action={
            <Button
              variant="primary"
              leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
              onClick={() => setCreateWsOpen(true)}
            >
              Create Workspace
            </Button>
          }
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* AI Planner Hero Card */}
          <Card variant="elevated" className="lg:col-span-5 bg-primary text-on-primary border-primary">
            <CardHeader>
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-primary-container px-2.5 py-0.5 text-[11px] font-semibold text-on-primary-container">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                AI Planner
              </span>
              <CardTitle className="mt-2 text-xl text-on-primary">
                Turn a product brief into structured tasks
              </CardTitle>
              <CardDescription className="text-on-primary/80 text-sm">
                Draft project milestones, priorities, and subtasks in seconds, then review before
                adding to your board.
              </CardDescription>
            </CardHeader>
            <CardContent className="mt-5">
              <Link to="/ai/planner">
                <Button
                  variant="secondary"
                  className="bg-surface-container-lowest text-primary border-transparent hover:bg-surface-container-low"
                  leftIcon={<Sparkles className="h-4 w-4" aria-hidden="true" />}
                >
                  Open AI Planner
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* My Priorities & Deadlines */}
          <Card variant="elevated" className="lg:col-span-7">
            <CardHeader className="flex-row items-center justify-between">
              <div>
                <CardTitle>My priorities &amp; deadlines</CardTitle>
                <CardDescription>Tasks assigned to you across active projects</CardDescription>
              </div>
              <Link to="/my-tasks" className="text-xs font-semibold text-primary hover:underline">
                View all
              </Link>
            </CardHeader>
            <CardContent>
              {myTasksQuery.isLoading ? (
                <LoadingState label="Loading your tasks..." className="border-0 p-4" />
              ) : myTasksQuery.isError ? (
                <ErrorState
                  message={extractApiErrorMessage(myTasksQuery.error)}
                  onRetry={() => myTasksQuery.refetch()}
                />
              ) : myTasks.length === 0 ? (
                <p className="py-6 text-center text-sm text-on-surface-variant">
                  You have no assigned tasks right now.
                </p>
              ) : (
                <ul className="divide-y divide-outline-variant/40">
                  {myTasks.slice(0, 5).map((task) => (
                    <li key={task.id} className="flex items-center justify-between gap-3 py-2.5">
                      <div className="min-w-0">
                        <Link
                          to={`/tasks/${task.id}`}
                          className="block truncate text-sm font-medium text-on-surface hover:text-primary"
                        >
                          {task.title}
                        </Link>
                        {task.dueDate && (
                          <span className="font-mono text-[11px] text-outline tabular-nums">
                            Due {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          </span>
                        )}
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <PriorityBadge priority={task.priority} />
                        <StatusBadge status={task.status} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          {/* Workspace Projects */}
          <Card variant="elevated" className="lg:col-span-7">
            <CardHeader className="flex-row items-center justify-between">
              <div>
                <CardTitle>Workspace projects</CardTitle>
                <CardDescription>Jump into an active project overview or Kanban board</CardDescription>
              </div>
              {effectiveWorkspaceId && (
                <Link
                  to={`/workspaces/${effectiveWorkspaceId}/projects`}
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  Directory
                </Link>
              )}
            </CardHeader>
            <CardContent>
              {projectsQuery.isLoading ? (
                <LoadingState label="Loading projects..." className="border-0 p-4" />
              ) : projectsQuery.isError ? (
                <ErrorState
                  message={extractApiErrorMessage(projectsQuery.error)}
                  onRetry={() => projectsQuery.refetch()}
                />
              ) : projects.length === 0 ? (
                <EmptyState
                  title="No projects yet"
                  description="Create your first project in this workspace to start tracking tasks."
                  className="border-0 p-4"
                  action={
                    effectiveWorkspaceId && (
                      <Link to={`/workspaces/${effectiveWorkspaceId}/projects`}>
                        <Button variant="primary" size="sm">
                          Create First Project
                        </Button>
                      </Link>
                    )
                  }
                />
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {projects.slice(0, 4).map((proj) => (
                    <Link
                      key={proj.id}
                      to={`/projects/${proj.id}/overview`}
                      className="group flex flex-col justify-between rounded-[var(--radius-md)] border border-outline-variant/60 bg-surface-container-low/50 p-4 transition-colors hover:border-primary hover:bg-surface-container-lowest"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-headline text-sm font-semibold text-on-surface group-hover:text-primary">
                          {proj.name}
                        </span>
                        <span className="rounded-full bg-surface-variant px-2 py-0.5 font-mono text-[10px] font-semibold text-primary">
                          {proj.status}
                        </span>
                      </div>
                      <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-on-surface-variant group-hover:text-primary">
                        Open overview <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Metrics & Recent Activity */}
          <Card variant="elevated" className="lg:col-span-5">
            <CardHeader>
              <CardTitle>
                {leadProject ? `${leadProject.name} · Snapshot` : 'Project snapshot'}
              </CardTitle>
              <CardDescription>Task status distribution &amp; recent activity</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {!leadProject ? (
                <p className="text-sm text-on-surface-variant">
                  Create a project to see task distribution and recent activity.
                </p>
              ) : metricsQuery.isLoading ? (
                <LoadingState label="Loading metrics..." className="border-0 p-4" />
              ) : metricsQuery.isError ? (
                <ErrorState
                  message={extractApiErrorMessage(metricsQuery.error)}
                  onRetry={() => metricsQuery.refetch()}
                />
              ) : metricsQuery.data ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-[var(--radius-default)] bg-surface-container-low p-2.5">
                      <div className="font-headline text-lg font-bold tabular-nums text-on-surface">
                        {metricsQuery.data.totalTasks}
                      </div>
                      <div className="text-[11px] text-on-surface-variant">Total</div>
                    </div>
                    <div className="rounded-[var(--radius-default)] bg-surface-container-low p-2.5">
                      <div className="font-headline text-lg font-bold tabular-nums text-success">
                        {Math.round(metricsQuery.data.completionRate)}%
                      </div>
                      <div className="text-[11px] text-on-surface-variant">Done</div>
                    </div>
                    <div className="rounded-[var(--radius-default)] bg-surface-container-low p-2.5">
                      <div className="font-headline text-lg font-bold tabular-nums text-secondary">
                        {metricsQuery.data.overdue}
                      </div>
                      <div className="text-[11px] text-on-surface-variant">Overdue</div>
                    </div>
                  </div>

                  <div>
                    <h4 className="mb-1.5 text-xs font-semibold text-on-surface-variant">
                      Recent activity
                    </h4>
                    {auditQuery.isLoading ? (
                      <p className="text-xs text-outline">Loading activity...</p>
                    ) : (auditQuery.data?.data ?? []).length === 0 ? (
                      <p className="text-xs text-outline">No recent activity.</p>
                    ) : (
                      <ul className="space-y-1.5">
                        {auditQuery.data!.data.slice(0, 4).map((ev) => (
                          <li key={ev.id} className="flex items-center justify-between gap-2 text-xs">
                            <span className="truncate text-on-surface">
                              <strong className="font-medium">{ev.actorName}</strong> {ev.action.toLowerCase()}
                            </span>
                            <span className="shrink-0 font-mono text-[10px] text-outline tabular-nums">
                              {new Date(ev.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              ) : null}
            </CardContent>
          </Card>
        </div>
      )}

      <CreateWorkspaceDialog open={createWsOpen} onClose={() => setCreateWsOpen(false)} />
    </div>
  );
}
