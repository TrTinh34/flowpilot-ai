import { useQuery } from '@tanstack/react-query';
import { CalendarClock, CalendarX, CheckCircle2, ListTodo } from 'lucide-react';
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
import { StatCard } from './StatCard';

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

  if (metrics.isPending) return <LoadingState label="Loading project metrics" variant="cards" />;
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
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total tasks" value={data.totalTasks} icon={ListTodo} />
        <StatCard
          label="Completed tasks"
          value={data.byStatus.DONE}
          hint={`${data.completionRate}% completed`}
          icon={CheckCircle2}
        />
        <StatCard label="Overdue" value={data.overdue} icon={CalendarX} />
        <StatCard label="Due in 7 days" value={data.dueSoon} icon={CalendarClock} />
      </div>
      {data.totalTasks === 0 ? (
        <EmptyState compact headingLevel="h3" title="No tasks in this project yet." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <section className="space-y-3 rounded-[var(--radius-md)] border border-border bg-card p-4">
            <h3 className="text-card-title">By status</h3>
            <dl className="space-y-3">
              {statuses.map((status) => (
                <div key={status} className="relative flex items-center justify-between gap-2 pb-3">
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
          <section className="space-y-3 rounded-[var(--radius-md)] border border-border bg-card p-4">
            <h3 className="text-card-title">By priority</h3>
            <dl className="divide-y divide-border">
              {taskPriorities.map((priority) => (
                <div key={priority} className="flex items-center justify-between gap-2 py-2">
                  <dt>
                    <PriorityBadge priority={priority} />
                  </dt>
                  <dd className="text-sm tabular-nums">{data.byPriority[priority]}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      )}
    </div>
  );
}
