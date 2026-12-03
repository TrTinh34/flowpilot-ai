import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { CheckSquare, ArrowRight } from 'lucide-react';
import { useAuthStore } from '@/app/store/auth.store';
import { useUiStore } from '@/app/store/ui.store';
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
import { listWorkspaceMyTasks } from '@/features/task/api/workspace-tasks.api';
import { listWorkspaces } from '@/features/workspace/api/workspace.api';
import type { TaskStatus } from '@/features/task/types/task.types';
import { queryKeys } from '@/lib/query-keys';
import { extractApiErrorMessage } from '@/services/api-client';

type FilterOption = 'ALL' | TaskStatus;

const PAGE_SIZE = 20;

const FILTER_OPTIONS: { value: FilterOption; label: string }[] = [
  { value: 'ALL', label: 'All' },
  { value: 'TODO', label: 'To Do' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'IN_REVIEW', label: 'In Review' },
  { value: 'DONE', label: 'Done' },
];

export function MyTasksPage() {
  const revision = useAuthStore((s) => s.sessionRevision);
  const activeWorkspaceId = useUiStore((s) => s.activeWorkspaceId);
  const [page, setPage] = useState(0);
  const [statusFilter, setStatusFilter] = useState<FilterOption>('ALL');

  const workspacesQuery = useQuery({
    queryKey: queryKeys.workspaces(revision),
    queryFn: () => listWorkspaces(0),
  });

  const workspaces = workspacesQuery.data?.data ?? [];
  const effectiveWorkspaceId =
    workspaces.find((w) => w.id === activeWorkspaceId)?.id ?? workspaces[0]?.id ?? '';

  return (
    <MyTasksScoped
      key={`${revision}-${effectiveWorkspaceId}`}
      revision={revision}
      workspaceId={effectiveWorkspaceId}
      page={page}
      setPage={setPage}
      statusFilter={statusFilter}
      setStatusFilter={setStatusFilter}
    />
  );
}

function MyTasksScoped({
  revision,
  workspaceId,
  page,
  setPage,
  statusFilter,
  setStatusFilter,
}: {
  revision: number;
  workspaceId: string;
  page: number;
  setPage: React.Dispatch<React.SetStateAction<number>>;
  statusFilter: FilterOption;
  setStatusFilter: React.Dispatch<React.SetStateAction<FilterOption>>;
}) {
  const query = useQuery({
    queryKey: queryKeys.myTasks(revision, workspaceId),
    queryFn: () => listWorkspaceMyTasks(workspaceId, revision),
    enabled: Boolean(workspaceId),
  });

  const tasks = useMemo(() => query.data ?? [], [query.data]);
  const filteredTasks = useMemo(() => {
    if (statusFilter === 'ALL') return tasks;
    return tasks.filter((t) => t.status === statusFilter);
  }, [tasks, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredTasks.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const pageTasks = filteredTasks.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);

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
            Track tasks assigned to you within the active workspace.
          </p>
        </div>
      </div>

      {/* Filter Chips */}
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter tasks by status">
        {FILTER_OPTIONS.map((opt) => (
          <Chip
            key={opt.value}
            selected={statusFilter === opt.value}
            onClick={() => {
              setStatusFilter(opt.value);
              setPage(0);
            }}
          >
            {opt.label} ({counts[opt.value]})
          </Chip>
        ))}
      </div>

      {!workspaceId ? (
        <EmptyState
          title="No workspace selected"
          description="Create or select a workspace to view tasks assigned to you."
          icon={<CheckSquare className="h-5 w-5" aria-hidden="true" />}
        />
      ) : query.isLoading ? (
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
              ? 'No tasks are assigned to you in this workspace yet.'
              : 'No tasks match the selected status filter.'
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
              {pageTasks.map((task) => (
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
              Page {safePage + 1} of {totalPages}
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={safePage === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
              >
                Previous
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={safePage + 1 >= totalPages}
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
