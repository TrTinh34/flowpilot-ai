import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Calendar, Columns3, Plus, RefreshCw, Search } from 'lucide-react';
import { useUiStore } from '@/app/store/ui.store';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { PriorityBadge } from '@/components/common/PriorityBadge';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { Input } from '@/components/ui/input';
import {
  BOARD_COLUMNS,
  filterAndSortBoardTasks,
  type BoardSortMode,
} from '@/features/board/domain/board.rules';
import { useBoardOrchestration } from '@/features/board/hooks/useBoardOrchestration';
import { TaskFormDialog } from '@/features/task/components/TaskFormDialog';
import { TaskInspectorDrawer } from '@/features/task/components/TaskInspectorDrawer';
import { taskPriorities, type Task, type TaskPriority, type TaskStatus } from '@/features/task/types/task.types';
import { extractApiErrorMessage } from '@/services/api-client';
import { cn } from '@/utils/cn.util';

export function ProjectBoardPage() {
  const { projectId = '' } = useParams();
  const { tasksQuery, membersQuery, moveTask, syncError, retrySync, pendingTaskIds } =
    useBoardOrchestration(projectId);

  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | 'ALL'>('ALL');
  const [sortMode, setSortMode] = useState<BoardSortMode>('position');
  const [mobileStatus, setMobileStatus] = useState<TaskStatus>('TODO');
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragOverStatus, setDragOverStatus] = useState<TaskStatus | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const inspectTaskId = useUiStore((s) => s.inspectorTaskId);
  const setInspectTaskId = useUiStore((s) => s.setInspectorTaskId);
  const activeWorkspaceId = useUiStore((s) => s.activeWorkspaceId);
  const setActiveWorkspaceId = useUiStore((s) => s.setActiveWorkspaceId);

  useEffect(() => {
    const wsId = membersQuery.data?.project?.workspaceId;
    if (wsId && wsId !== activeWorkspaceId) {
      setActiveWorkspaceId(wsId);
    }
  }, [membersQuery.data?.project?.workspaceId, activeWorkspaceId, setActiveWorkspaceId]);

  const allTasks = useMemo(() => tasksQuery.data ?? [], [tasksQuery.data]);
  const project = membersQuery.data?.project;
  const memberNameById = useMemo(() => {
    const members = membersQuery.data?.data ?? [];
    return new Map(members.map((m) => [m.userId, m.user.displayName]));
  }, [membersQuery.data]);

  const filteredTasks = useMemo(
    () => filterAndSortBoardTasks(allTasks, { search, priority: priorityFilter, sort: sortMode }),
    [allTasks, search, priorityFilter, sortMode],
  );

  const tasksByStatus = useMemo(() => {
    const map: Record<TaskStatus, Task[]> = {
      TODO: [],
      IN_PROGRESS: [],
      IN_REVIEW: [],
      DONE: [],
    };
    for (const t of filteredTasks) {
      map[t.status].push(t);
    }
    return map;
  }, [filteredTasks]);

  if (tasksQuery.isLoading) {
    return <LoadingState label="Loading Kanban board..." />;
  }

  if (tasksQuery.isError) {
    return (
      <ErrorState
        title="Unable to load Kanban board"
        message={extractApiErrorMessage(tasksQuery.error)}
        onRetry={() => tasksQuery.refetch()}
      />
    );
  }

  const renderCard = (task: Task) => {
    const isPending = pendingTaskIds.has(task.id);
    const assigneeName = task.assigneeId ? memberNameById.get(task.assigneeId) : null;

    return (
      <article
        key={task.id}
        draggable={!isPending}
        onDragStart={(e) => {
          setDraggedTaskId(task.id);
          e.dataTransfer.setData('text/plain', task.id);
          e.dataTransfer.effectAllowed = 'move';
        }}
        onDragEnd={() => {
          setDraggedTaskId(null);
          setDragOverStatus(null);
        }}
        className={cn(
          'rounded-[var(--radius-md)] border border-outline-variant/70 bg-surface-container-lowest p-3.5 shadow-[var(--shadow-card)] transition-colors space-y-2.5',
          draggedTaskId === task.id && 'opacity-50 border-primary',
          isPending && 'opacity-70',
        )}
      >
        <div className="flex items-start justify-between gap-2">
          <button
            type="button"
            onClick={() => setInspectTaskId(task.id)}
            className="text-left font-title text-sm font-semibold text-on-surface hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded cursor-pointer break-words min-w-0"
          >
            {task.title}
          </button>
          <PriorityBadge priority={task.priority} className="shrink-0" />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-on-surface-variant">
          <span className="truncate max-w-[140px]">
            {assigneeName ? assigneeName : 'Unassigned'}
          </span>
          {task.dueDate && (
            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-outline tabular-nums">
              <Calendar className="h-3 w-3" aria-hidden="true" />
              {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-outline-variant/30 pt-2">
          <select
            aria-label={`Move ${task.title} to status`}
            value={task.status}
            disabled={isPending}
            onChange={(e) => moveTask(task, e.target.value as TaskStatus, 0)}
            className="rounded-[var(--radius-sm)] border border-outline-variant/70 bg-surface-container-low px-2 py-1 text-[11px] font-medium text-on-surface focus:border-primary focus:outline-none"
          >
            {BOARD_COLUMNS.map((c) => (
              <option key={c.status} value={c.status}>
                {c.label}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setEditingTask(task)}
              className="rounded px-2 py-1 text-[11px] font-medium text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface cursor-pointer"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => setInspectTaskId(task.id)}
              className="rounded px-2 py-1 text-[11px] font-semibold text-primary hover:bg-surface-variant cursor-pointer"
            >
              Inspect
            </button>
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="space-y-5 min-w-0">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl md:text-3xl font-bold tracking-tight text-on-surface">
            {project?.name ?? 'Kanban Board'}
          </h1>
          <p className="mt-1 text-sm text-on-surface-variant">
            Drag cards across columns or use the status selector to update workflow progress.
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

      {/* Sync / Concurrency Error Banner */}
      {syncError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-error/40 bg-error-container/50 px-4 py-3 text-sm text-on-error-container"
        >
          <div>
            <strong className="font-semibold">Unable to sync board:</strong> {syncError}
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={retrySync}
            leftIcon={<RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            Retry Sync
          </Button>
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="w-full sm:w-72">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter board tasks..."
            aria-label="Filter board tasks"
            leftIcon={<Search className="h-4 w-4" />}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as TaskPriority | 'ALL')}
            className="rounded-[var(--radius-default)] border border-outline-variant bg-surface-container-lowest px-3 py-2 text-xs font-medium text-on-surface focus:border-primary focus:outline-none"
          >
            <option value="ALL">All Priorities</option>
            {taskPriorities.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort board tasks"
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as BoardSortMode)}
            className="rounded-[var(--radius-default)] border border-outline-variant bg-surface-container-lowest px-3 py-2 text-xs font-medium text-on-surface focus:border-primary focus:outline-none"
          >
            <option value="position">Sort: Board Order</option>
            <option value="priority">Sort: Priority</option>
            <option value="dueDate">Sort: Due Date</option>
          </select>
        </div>
      </div>

      {allTasks.length === 0 ? (
        <EmptyState
          title="No tasks on this board yet"
          description="Create your first task to start organizing work across To Do, In Progress, In Review, and Done."
          icon={<Columns3 className="h-5 w-5" aria-hidden="true" />}
          action={
            <Button variant="primary" onClick={() => setCreateOpen(true)}>
              Create First Task
            </Button>
          }
        />
      ) : (
        <>
          {/* Mobile Status Tabs (< md) */}
          <div className="md:hidden space-y-3">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1" role="tablist">
              {BOARD_COLUMNS.map((col) => (
                <Chip
                  key={col.status}
                  role="tab"
                  aria-selected={mobileStatus === col.status}
                  selected={mobileStatus === col.status}
                  onClick={() => setMobileStatus(col.status)}
                >
                  {col.mobileLabel} ({tasksByStatus[col.status].length})
                </Chip>
              ))}
            </div>

            <div className="space-y-2.5">
              {tasksByStatus[mobileStatus].length === 0 ? (
                <p className="rounded-[var(--radius-md)] border border-dashed border-outline-variant p-6 text-center text-sm text-on-surface-variant">
                  No tasks in {BOARD_COLUMNS.find((c) => c.status === mobileStatus)?.label}.
                </p>
              ) : (
                tasksByStatus[mobileStatus].map(renderCard)
              )}
            </div>
          </div>

          {/* Desktop Board with isolated horizontal scroll (VDR-05 overflow guard) */}
          <div className="hidden md:block w-full min-w-0 overflow-x-auto pb-2">
            <div className="grid min-w-[960px] grid-cols-4 gap-4">
              {BOARD_COLUMNS.map((col) => {
                const colTasks = tasksByStatus[col.status];
                const isDropTarget = dragOverStatus === col.status;

                return (
                  <section
                    key={col.status}
                    aria-label={`${col.label} column`}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOverStatus(col.status);
                    }}
                    onDragLeave={() => setDragOverStatus(null)}
                    onDrop={(e) => {
                      e.preventDefault();
                      const id = e.dataTransfer.getData('text/plain') || draggedTaskId;
                      setDragOverStatus(null);
                      setDraggedTaskId(null);
                      const task = allTasks.find((t) => t.id === id);
                      if (task) {
                        moveTask(task, col.status, colTasks.length);
                      }
                    }}
                    className={cn(
                      'flex min-h-[420px] flex-col rounded-[var(--radius-lg)] border bg-surface-container-low/80 p-3 transition-colors',
                      isDropTarget ? 'border-primary bg-surface-variant/50' : 'border-outline-variant/50',
                    )}
                  >
                    <header className="mb-3 flex items-center justify-between px-1">
                      <h2 className="font-headline text-sm font-semibold text-on-surface">
                        {col.label}
                      </h2>
                      <span className="rounded-full bg-surface-container-high px-2 py-0.5 font-mono text-xs text-on-surface-variant tabular-nums">
                        {colTasks.length}
                      </span>
                    </header>

                    <div className="flex-1 space-y-2.5">
                      {colTasks.length === 0 ? (
                        <div className="rounded-[var(--radius-md)] border border-dashed border-outline-variant/70 p-4 text-center text-xs text-outline">
                          Drop task here
                        </div>
                      ) : (
                        colTasks.map(renderCard)
                      )}
                    </div>
                  </section>
                );
              })}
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
