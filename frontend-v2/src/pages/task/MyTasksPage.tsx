import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { CheckSquare, ArrowRight } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { PriorityBadge } from '@/components/common/PriorityBadge';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { listMyTasks } from '@/features/task/api/task.api';
import type { TaskStatus } from '@/features/task/types/task.types';
import { extractApiErrorMessage } from '@/services/api-client';

type FilterOption = 'ALL' | TaskStatus;

const FILTER_OPTIONS: { value: FilterOption; label: string }[] = [
  { value: 'ALL', label: 'All' },
  { value: 'TODO', label: 'To Do' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'IN_REVIEW', label: 'In Review' },
  { value: 'DONE', label: 'Done' },
];

export function MyTasksPage() {
  const [page, setPage] = useState(0);
  const [statusFilter, setStatusFilter] = useState<FilterOption>('ALL');

  const query = useQuery({
    queryKey: ['my-tasks', page],
    queryFn: () => listMyTasks(page),
  });

  const tasks = useMemo(() => query.data?.data ?? [], [query.data]);
  const filteredTasks = useMemo(() => {
    if (statusFilter === 'ALL') return tasks;
    return tasks.filter((t) => t.status === statusFilter);
  }, [tasks, statusFilter]);

  const counts = useMemo(() => {
    const map: Record<FilterOption, number> = {
      ALL: tasks.length,
      TODO: 0,
      IN_PROGRESS: 0,
      IN_REVIEW: 0,
      DONE: 0,
    };
    for (const t of tasks) {
      map[t.status] += 1;
    }
    return map;
  }, [tasks]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl md:text-3xl font-bold tracking-tight text-on-surface">
            My Tasks
          </h1>
          <p className="mt-1 text-sm text-on-surface-variant">
            Track tasks assigned to you across all workspace projects.
          </p>
        </div>
      </div>

      {/* Filter Chips */}
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter tasks by status">
        {FILTER_OPTIONS.map((opt) => (
          <Chip
            key={opt.value}
            selected={statusFilter === opt.value}
            onClick={() => setStatusFilter(opt.value)}
          >
            {opt.label} ({counts[opt.value]})
          </Chip>
        ))}
      </div>

      {query.isLoading ? (
        <LoadingState label="Loading your tasks..." />
      ) : query.isError ? (
        <ErrorState
          title="Unable to load your tasks"
          message={extractApiErrorMessage(query.error)}
          onRetry={() => query.refetch()}
        />
      ) : filteredTasks.length === 0 ? (
        <EmptyState
          title="No matching tasks"
          description={
            statusFilter === 'ALL'
              ? 'Tasks assigned to you will appear here.'
              : 'No tasks on this page match the selected status filter.'
          }
          icon={<CheckSquare className="h-5 w-5" aria-hidden="true" />}
          action={
            statusFilter !== 'ALL' ? (
              <Button variant="secondary" size="sm" onClick={() => setStatusFilter('ALL')}>
                Clear All Filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Task</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Due</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTasks.map((task) => (
                <TableRow key={task.id}>
                  <TableCell>
                    <div className="font-medium text-on-surface">{task.title}</div>
                    {task.description && (
                      <div className="mt-0.5 max-w-md truncate text-xs text-on-surface-variant">
                        {task.description}
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={task.status} />
                  </TableCell>
                  <TableCell>
                    <PriorityBadge priority={task.priority} />
                  </TableCell>
                  <TableCell className="font-mono text-xs text-on-surface-variant tabular-nums">
                    {task.dueDate
                      ? new Date(task.dueDate).toLocaleDateString('en-US', {
                          month: 'short',
                          day: '2-digit',
                        })
                      : '—'}
                  </TableCell>
                  <TableCell className="text-right">
                    <Link to={`/tasks/${task.id}`}>
                      <Button
                        variant="tertiary"
                        size="sm"
                        leftIcon={<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />}
                      >
                        Inspect
                      </Button>
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {/* Pagination */}
          <div className="flex items-center justify-between pt-2">
            <span className="font-mono text-xs text-on-surface-variant tabular-nums">
              Page {page + 1}
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={page === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
              >
                Previous
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={tasks.length < (query.data?.size ?? 20)}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
