import type { Task, TaskPriority, TaskStatus } from '@/features/task/types/task.types';

export const BOARD_COLUMNS: { status: TaskStatus; label: string; mobileLabel: string }[] = [
  { status: 'TODO', label: 'To Do', mobileLabel: 'To Do' },
  { status: 'IN_PROGRESS', label: 'In Progress', mobileLabel: 'Doing' },
  { status: 'IN_REVIEW', label: 'In Review', mobileLabel: 'Review' },
  { status: 'DONE', label: 'Done', mobileLabel: 'Done' },
];

const PRIORITY_RANK: Record<TaskPriority, number> = {
  URGENT: 0,
  HIGH: 1,
  MEDIUM: 2,
  LOW: 3,
};

export type BoardSortMode = 'position' | 'priority' | 'dueDate';

export function filterAndSortBoardTasks(
  tasks: Task[],
  options: { search: string; priority: TaskPriority | 'ALL'; sort: BoardSortMode },
): Task[] {
  const q = options.search.trim().toLowerCase();
  const filtered = tasks.filter((t) => {
    if (options.priority !== 'ALL' && t.priority !== options.priority) return false;
    if (q && !t.title.toLowerCase().includes(q) && !t.description.toLowerCase().includes(q)) {
      return false;
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    if (options.sort === 'priority') {
      const diff = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
      return diff !== 0 ? diff : a.position - b.position;
    }
    if (options.sort === 'dueDate') {
      if (!a.dueDate && !b.dueDate) return a.position - b.position;
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    }
    return a.position - b.position;
  });
}

export function applyOptimisticTaskMove(
  tasks: Task[],
  taskId: string,
  targetStatus: TaskStatus,
  targetPosition: number,
): Task[] {
  const target = tasks.find((t) => t.id === taskId);
  if (!target) return tasks;

  const without = tasks.filter((t) => t.id !== taskId);
  const destTasks = without
    .filter((t) => t.status === targetStatus)
    .sort((a, b) => a.position - b.position);

  const clampedPos = Math.max(0, Math.min(targetPosition, destTasks.length));
  const moved: Task = { ...target, status: targetStatus, position: clampedPos };
  destTasks.splice(clampedPos, 0, moved);

  const reindexedDest = destTasks.map((t, idx) => ({ ...t, position: idx }));
  const others = without
    .filter((t) => t.status !== targetStatus)
    .map((t) => t);

  if (target.status !== targetStatus) {
    const srcTasks = others
      .filter((t) => t.status === target.status)
      .sort((a, b) => a.position - b.position)
      .map((t, idx) => ({ ...t, position: idx }));
    const rest = others.filter((t) => t.status !== target.status);
    return [...rest, ...srcTasks, ...reindexedDest];
  }

  return [...others, ...reindexedDest];
}
