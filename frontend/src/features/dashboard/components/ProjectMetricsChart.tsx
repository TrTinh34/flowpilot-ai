import { useQuery } from '@tanstack/react-query';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { PriorityBadge } from '@/components/common/PriorityBadge';
import { StatusBadge } from '@/components/common/StatusBadge';
import {
  taskPriorities,
  taskStatusLabels,
  type TaskStatus,
} from '@/features/task/types/task.types';
import { extractApiErrorMessage } from '@/services/api-client';
import { getDashboardMetrics, projectOverviewKey } from '../api/dashboard.api';

const statuses = Object.keys(taskStatusLabels) as TaskStatus[];

export function ProjectMetricsChart({
  projectId,
  revision,
}: {
  projectId: string;
  revision: number;
}) {
  const metrics = useQuery({
    queryKey: [...projectOverviewKey(revision, projectId), 'metrics'],
    queryFn: ({ signal }) => getDashboardMetrics(projectId, signal),
  });

  if (metrics.isPending) return <LoadingState label="Loading project metrics" variant="list" />;
  if (metrics.isError)
    return (
      <ErrorState
        headingLevel="h3"
        title="Could not load project metrics"
        message={extractApiErrorMessage(metrics.error)}
        onRetry={() => void metrics.refetch()}
      />
    );

  const data = metrics.data;
  const summary = [
    ['Total tasks', data.totalTasks],
    ['Completed tasks', data.byStatus.DONE],
    ['Overdue', data.overdue],
    ['Due in 7 days', data.dueSoon],
  ] as const;

  return (
    <div className="space-y-5">
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-[var(--radius-md)] bg-muted px-3 py-3 md:grid-cols-4">
        {summary.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-caption">{label}</dt>
            <dd className="mt-0.5 text-sm font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      {data.totalTasks === 0 ? (
        <EmptyState compact headingLevel="h3" title="No tasks in this project yet." />
      ) : (
        <div className="grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1fr)_minmax(0,1fr)]">
          <div className="dashboard-progress min-w-0">
            <div
              className="dashboard-progress__ring"
              aria-hidden="true"
              style={{
                background: `conic-gradient(var(--action-primary) ${data.completionRate}%, var(--border) 0)`,
              }}
            />
            <p>
              <strong className="tabular-nums">{data.completionRate}% completed</strong>
              <span className="dashboard-progress__detail">
                {data.byStatus.DONE} of {data.totalTasks} tasks
              </span>
            </p>
          </div>

          <section className="min-w-0 space-y-2 border-t border-border pt-2">
            <h3 className="text-card-title">By status</h3>
            <dl className="space-y-2">
              {statuses.map((status) => (
                <div key={status} className="relative flex items-center justify-between gap-2 pb-2">
                  <dt>
                    <StatusBadge status={status} />
                  </dt>
                  <dd className="text-sm tabular-nums">
                    {data.byStatus[status]}
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 block h-1.5 overflow-hidden rounded-full bg-muted"
                    >
                      <span
                        className="block h-full rounded-full bg-action"
                        style={{ width: `${(data.byStatus[status] / data.totalTasks) * 100}%` }}
                      />
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
          </section>
          <section className="min-w-0 space-y-2 border-t border-border pt-2">
            <h3 className="text-card-title">By priority</h3>
            <dl className="space-y-2">
              {taskPriorities.map((priority) => (
                <div
                  key={priority}
                  className="relative flex items-center justify-between gap-2 pb-2"
                >
                  <dt>
                    <PriorityBadge priority={priority} />
                  </dt>
                  <dd className="text-sm tabular-nums">
                    {data.byPriority[priority]}
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-1.5 overflow-hidden rounded-full bg-muted"
                    >
                      <span
                        className="block h-full rounded-full bg-action"
                        style={{ width: `${(data.byPriority[priority] / data.totalTasks) * 100}%` }}
                      />
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      )}
    </div>
  );
}
