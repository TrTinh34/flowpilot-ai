import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Calendar, Kanban, ListTodo } from 'lucide-react';
import { useAuthStore } from '@/app/store/auth.store';
import { useUiStore } from '@/app/store/ui.store';
import { queryKeys } from '@/lib/query-keys';
import { Avatar } from '@/components/common/Avatar';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { PriorityBadge } from '@/components/common/PriorityBadge';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BOARD_COLUMNS } from '@/features/board/domain/board.rules';
import { getDashboardMetrics, listProjectAudit } from '@/features/dashboard/api/dashboard.api';
import { getProjectMembers } from '@/features/project/api/project.api';
import { listProjectTasks } from '@/features/task/api/task.api';
import { taskPriorities } from '@/features/task/types/task.types';
import { extractApiErrorMessage } from '@/services/api-client';

export function ProjectOverviewPage() {
  const { projectId = '' } = useParams();
  const revision = useAuthStore((s) => s.sessionRevision);
  const activeWorkspaceId = useUiStore((s) => s.activeWorkspaceId);
  const setActiveWorkspaceId = useUiStore((s) => s.setActiveWorkspaceId);

  const membersQuery = useQuery({
    queryKey: queryKeys.projectMembers(revision, projectId),
    queryFn: () => getProjectMembers(projectId),
    enabled: Boolean(projectId),
  });

  useEffect(() => {
    const wsId = membersQuery.data?.project?.workspaceId;
    if (wsId && wsId !== activeWorkspaceId) {
      setActiveWorkspaceId(wsId);
    }
  }, [membersQuery.data?.project?.workspaceId, activeWorkspaceId, setActiveWorkspaceId]);

  const metricsQuery = useQuery({
    queryKey: queryKeys.projectMetrics(revision, projectId),
    queryFn: ({ signal }) => getDashboardMetrics(projectId, signal),
    enabled: Boolean(projectId),
  });

  const tasksQuery = useQuery({
    queryKey: queryKeys.projectTasks(revision, projectId, 0),
    queryFn: () => listProjectTasks(projectId, 0, 20),
    enabled: Boolean(projectId),
  });

  const auditQuery = useQuery({
    queryKey: queryKeys.projectAudit(revision, projectId),
    queryFn: ({ signal }) => listProjectAudit(projectId, 0, signal),
    enabled: Boolean(projectId),
  });

  if (membersQuery.isLoading || metricsQuery.isLoading) {
    return <LoadingState label="Loading project overview..." />;
  }

  if (membersQuery.isError) {
    return (
      <ErrorState
        title="Unable to load project"
        message={extractApiErrorMessage(membersQuery.error)}
        onRetry={() => membersQuery.refetch()}
      />
    );
  }

  const project = membersQuery.data?.project;
  const members = membersQuery.data?.data ?? [];
  const manager = members.find((m) => m.role === 'MANAGER');
  const metrics = metricsQuery.data;
  const upcomingTasks = (tasksQuery.data?.data ?? [])
    .filter((t) => t.dueDate && t.status !== 'DONE')
    .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime())
    .slice(0, 5);
  const events = auditQuery.data?.data ?? [];

  return (
    <div className="space-y-6">
      {/* Project Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-headline text-2xl md:text-3xl font-bold tracking-tight text-on-surface">
              {project?.name ?? 'Project Overview'}
            </h1>
            {project && (
              <span className="rounded-full bg-surface-variant px-2.5 py-0.5 font-mono text-xs font-semibold text-primary">
                {project.status}
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-on-surface-variant">
            {manager ? `Managed by ${manager.user.displayName} · ` : ''}
            {members.length} {members.length === 1 ? 'member' : 'members'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link to={`/projects/${projectId}/tasks`}>
            <Button variant="secondary" size="sm" leftIcon={<ListTodo className="h-4 w-4" aria-hidden="true" />}>
              Task List
            </Button>
          </Link>
          <Link to={`/projects/${projectId}/board`}>
            <Button variant="primary" size="sm" leftIcon={<Kanban className="h-4 w-4" aria-hidden="true" />}>
              Open Kanban Board
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Summary Row */}
      {metricsQuery.isError ? (
        <ErrorState
          title="Unable to load project metrics"
          message={extractApiErrorMessage(metricsQuery.error)}
          onRetry={() => metricsQuery.refetch()}
        />
      ) : metrics ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card variant="elevated">
              <CardDescription>Total tasks</CardDescription>
              <div className="mt-1 font-headline text-2xl font-bold tabular-nums text-on-surface">
                {metrics.totalTasks}
              </div>
            </Card>
            <Card variant="elevated">
              <CardDescription>Completion rate</CardDescription>
              <div className="mt-1 font-headline text-2xl font-bold tabular-nums text-success">
                {Math.round(metrics.completionRate)}%
              </div>
            </Card>
            <Card variant="elevated">
              <CardDescription>Due soon</CardDescription>
              <div className="mt-1 font-headline text-2xl font-bold tabular-nums text-warning">
                {metrics.dueSoon}
              </div>
            </Card>
            <Card variant="elevated">
              <CardDescription>Overdue</CardDescription>
              <div className="mt-1 font-headline text-2xl font-bold tabular-nums text-secondary">
                {metrics.overdue}
              </div>
            </Card>
          </div>

          <div className="grid gap-5 lg:grid-cols-12">
            {/* Status Distribution */}
            <Card variant="elevated" className="lg:col-span-6">
              <CardHeader>
                <CardTitle>Status distribution</CardTitle>
                <CardDescription>Real-time task breakdown across workflow columns</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {BOARD_COLUMNS.map((col) => {
                  const count = metrics.byStatus[col.status] ?? 0;
                  const pct = metrics.totalTasks > 0 ? Math.round((count / metrics.totalTasks) * 100) : 0;
                  return (
                    <div key={col.status} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-on-surface">{col.label}</span>
                        <span className="font-mono text-on-surface-variant tabular-nums">
                          {count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-surface-container-high">
                        <div
                          className="h-full rounded-full bg-primary transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            {/* Priority Distribution */}
            <Card variant="elevated" className="lg:col-span-6">
              <CardHeader>
                <CardTitle>Priority distribution</CardTitle>
                <CardDescription>Task urgency across active and completed work</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {taskPriorities.map((prio) => {
                  const count = metrics.byPriority[prio] ?? 0;
                  const pct = metrics.totalTasks > 0 ? Math.round((count / metrics.totalTasks) * 100) : 0;
                  return (
                    <div key={prio} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <PriorityBadge priority={prio} />
                        <span className="font-mono text-on-surface-variant tabular-nums">
                          {count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-surface-container-high">
                        <div
                          className="h-full rounded-full bg-secondary transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </div>
        </>
      ) : null}

      {/* Deadlines, Activity & Members */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card variant="elevated" className="lg:col-span-6">
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Upcoming project deadlines</CardTitle>
              <CardDescription>Open tasks ordered by nearest due date</CardDescription>
            </div>
            <Link
              to={`/projects/${projectId}/tasks`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              All tasks <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </CardHeader>
          <CardContent>
            {upcomingTasks.length === 0 ? (
              <p className="py-4 text-sm text-on-surface-variant">No upcoming deadlines.</p>
            ) : (
              <ul className="divide-y divide-outline-variant/40">
                {upcomingTasks.map((t) => (
                  <li key={t.id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <Link
                        to={`/tasks/${t.id}`}
                        className="block truncate text-sm font-medium text-on-surface hover:text-primary"
                      >
                        {t.title}
                      </Link>
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-outline tabular-nums">
                        <Calendar className="h-3 w-3" aria-hidden="true" />
                        {new Date(t.dueDate!).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                    <StatusBadge status={t.status} />
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card variant="elevated" className="lg:col-span-6">
          <CardHeader>
            <CardTitle>Recent project activity</CardTitle>
            <CardDescription>Latest audit events &amp; team members</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {auditQuery.isError ? (
              <p className="text-xs text-error">{extractApiErrorMessage(auditQuery.error)}</p>
            ) : events.length === 0 ? (
              <p className="text-sm text-on-surface-variant">No recent activity recorded.</p>
            ) : (
              <ul className="space-y-2">
                {events.map((ev) => (
                  <li key={ev.id} className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate text-on-surface">
                      <strong className="font-semibold">{ev.actorName}</strong> {ev.action.toLowerCase()}
                    </span>
                    <span className="shrink-0 font-mono text-[11px] text-outline tabular-nums">
                      {new Date(ev.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            <div className="border-t border-outline-variant/40 pt-3">
              <div className="mb-2 text-xs font-semibold text-on-surface-variant">
                Team ({members.length})
              </div>
              <div className="flex flex-wrap gap-2">
                {members.map((m) => (
                  <span
                    key={m.userId}
                    className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant/60 bg-surface-container-low px-2.5 py-1 text-xs"
                  >
                    <Avatar name={m.user.displayName} size="sm" className="h-5 w-5 text-[10px]" />
                    <span className="text-on-surface">{m.user.displayName}</span>
                    <span className="font-mono text-[10px] text-outline">{m.role}</span>
                  </span>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
