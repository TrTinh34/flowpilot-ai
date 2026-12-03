import { describe, expect, it } from 'vitest';
import { applyOptimisticTaskMove, filterAndSortBoardTasks } from '@/features/board/domain/board.rules';
import type { Task } from '@/features/task/types/task.types';

const sampleTasks: Task[] = [
  {
    id: 't1',
    projectId: 'p1',
    parentId: null,
    assigneeId: null,
    title: 'Low task',
    description: 'alpha',
    status: 'TODO',
    priority: 'LOW',
    dueDate: '2026-12-20T00:00:00Z',
    position: 0,
    version: 1,
  },
  {
    id: 't2',
    projectId: 'p1',
    parentId: null,
    assigneeId: null,
    title: 'Urgent task',
    description: 'beta',
    status: 'TODO',
    priority: 'URGENT',
    dueDate: '2026-12-05T00:00:00Z',
    position: 1,
    version: 1,
  },
];

describe('board.rules (V2-S3-02)', () => {
  it('filters and sorts tasks by priority and dueDate', () => {
    const byPriority = filterAndSortBoardTasks(sampleTasks, {
      search: '',
      priority: 'ALL',
      sort: 'priority',
    });
    expect(byPriority.map((t) => t.id)).toEqual(['t2', 't1']);

    const bySearch = filterAndSortBoardTasks(sampleTasks, {
      search: 'alpha',
      priority: 'ALL',
      sort: 'position',
    });
    expect(bySearch.map((t) => t.id)).toEqual(['t1']);
  });

  it('applies optimistic cross-column move and reindexes positions', () => {
    const moved = applyOptimisticTaskMove(sampleTasks, 't1', 'IN_PROGRESS', 0);
    const t1 = moved.find((t) => t.id === 't1')!;
    const t2 = moved.find((t) => t.id === 't2')!;
    expect(t1.status).toBe('IN_PROGRESS');
    expect(t1.position).toBe(0);
    expect(t2.position).toBe(0);
  });
});
