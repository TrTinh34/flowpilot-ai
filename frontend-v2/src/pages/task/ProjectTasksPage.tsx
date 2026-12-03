import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ListTodo, Plus, Search } from 'lucide-react';
import { useAuthStore } from '@/app/store/auth.store';
import { useUiStore } from '@/app/store/ui.store';
import { queryKeys } from '@/lib/query-keys';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { PriorityBadge } from '@/components/common/PriorityBadge';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { filterAndSortBoardTasks, type BoardSortMode } from '@/features/board/domain/board.rules';
import { getProjectMembers } from '@/features/project/api/project.api';
import { listProjectTasks } from '@/features/task/api/task.api';
import { TaskFormDialog } from '@/features/task/components/TaskFormDialog';
import { TaskInspectorDrawer } from '@/features/task/components/TaskInspectorDrawer';
import type { Task, TaskStatus } from '@/features/task/types/task.types';
import { extractApiErrorMessage } from '@/services/api-client';

const STATUS_FILTERS: { value: 'ALL' | TaskStatus; label: string }[] = [
  { value: 'ALL', label: 'All' },
  { value: 'TODO', label: 'To Do' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'IN_REVIEW', label: 'In Review' },
  { value: 'DONE', label: 'Done' },
];

export function ProjectTasksPage() {
  const { projectId = '' } = useParams();
  const revision = useAuthStore((s) => s.sessionRevision);
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | TaskStatus>('ALL');
  const [sortMode, setSortMode] = useState<BoardSortMode>('position');

  const [createOpen, setCreateOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const inspectTaskId = useUiStore((s) => s.inspectorTaskId);
  const setInspectTaskId = useUiStore((s) => s.setInspectorTaskId);
  const activeWorkspaceId = useUiStore((s) => s.activeWorkspaceId);
  const setActiveWorkspaceId = useUiStore((s) => s.setActiveWorkspaceId);

  const tasksQuery = useQuery({
    queryKey: queryKeys.projectTasks(revision, projectId, page),
    queryFn: () => listProjectTasks(projectId, page, 20),
    enabled: Boolean(projectId),
  });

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

  const project = membersQuery.data?.project;
  const memberNameById = useMemo(() => {
    const members = membersQuery.data?.data ?? [];
    return new Map(members.map((m) => [m.userId, m.user.displayName]));
  }, [membersQuery.data]);

  const tasks = useMemo(() => tasksQuery.data?.data ?? [], [tasksQuery.data]);
  const filteredTasks = useMemo(() => {
    const byStatus = statusFilter === 'ALL' ? tasks : tasks.filter((t) => t.status === statusFilter);
    return filterAndSortBoardTasks(byStatus, { search, priority: 'ALL', sort: sortMode });
  }, [tasks, statusFilter, search, sortMode]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl md:text-3xl font-bold tracking-tight text-on-surface">
            {project?.name ? `${project.name} · Tasks` : 'Project Tasks'}
          </h1>
          <p className="mt-1 text-sm text-on-surface-variant">
            Filter, sort, edit, and inspect tasks in this project.
          </p>
        </div>

        <Button
          variant="primary"
          leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
          onClick={() => setCreateOpen(true)}
        >
          New Task
        </Button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by status">
          {STATUS_FILTERS.map((opt) => (
            <Chip
              key={opt.value}
              selected={statusFilter === opt.value}
              onClick={() => setStatusFilter(opt.value)}
            >
              {opt.label}
            </Chip>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <div className="w-full sm:w-64">
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks..."
              aria-label="Search project tasks"
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>
          <select
            aria-label="Sort tasks"
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as BoardSortMode)}
            className="rounded-[var(--radius-default)] border border-outline-variant bg-surface-container-lowest px-3 py-2 text-xs font-medium text-on-surface focus:border-primary focus:outline-none"
          >
            <option value="position">Sort: Default</option>
            <option value="priority">Sort: Priority</option>
            <option value="dueDate">Sort: Due Date</option>
          </select>
        </div>
      </div>

      {tasksQuery.isLoading ? (
        <LoadingState label="Loading project tasks..." />
      ) : tasksQuery.isError ? (
        <ErrorState
          title="Unable to load project tasks"
          message={extractApiErrorMessage(tasksQuery.error)}
          onRetry={() => tasksQuery.refetch()}
        />
      ) : filteredTasks.length === 0 ? (
        <EmptyState
          title="No matching tasks"
          description={
            tasks.length === 0
              ? 'Create your first task in this project.'
              : 'Try clearing your search or status filter.'
          }
          icon={<ListTodo className="h-5 w-5" aria-hidden="true" />}
          action={
            tasks.length === 0 ? (
              <Button variant="primary" onClick={() => setCreateOpen(true)}>
                Create Task
              </Button>
            ) : (
              <Button
                variant="secondary"
                onClick={() => {
                  setSearch('');
                  setStatusFilter('ALL');
                }}
              >
                Clear All Filters
              </Button>
            )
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
                <TableHead>Assignee</TableHead>
                <TableHead>Due</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredTasks.map((task) => (
                <TableRow key={task.id}>
                  <TableCell>
                    <Link
                      to={`/tasks/${task.id}`}
                      className="font-medium text-on-surface hover:text-primary"
                    >
                      {task.title}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={task.status} />
                  </TableCell>
                  <TableCell>
                    <PriorityBadge priority={task.priority} />
                  </TableCell>
                  <TableCell className="text-xs text-on-surface-variant">
                    {task.assigneeId ? memberNameById.get(task.assigneeId) ?? 'Member' : 'Unassigned'}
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
                    <div className="inline-flex items-center gap-1">
                      <Button variant="ghost" size="sm" onClick={() => setEditingTask(task)}>
                        Edit
                      </Button>
                      <Button variant="tertiary" size="sm" onClick={() => setInspectTaskId(task.id)}>
                        Inspect
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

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
                disabled={tasks.length < (tasksQuery.data?.size ?? 20)}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}

      <TaskFormDialog
        projectId={projectId}
        open={createOpen}
        onClose={() => setCreateOpen(false)}
      />

      <TaskFormDialog
        projectId={projectId}
        open={Boolean(editingTask)}
        task={editingTask}
        onClose={() => setEditingTask(null)}
      />

      <TaskInspectorDrawer
        taskId={inspectTaskId}
        onClose={() => setInspectTaskId(null)}
      />
    </div>
  );
}
