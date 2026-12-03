import { expect, it, vi } from 'vitest';
import {
  ConfirmAiPlan,
  type ConfirmAiPlanTransaction,
} from '../../src/modules/ai/application/confirm-ai-plan.js';

function fixture(plan: Awaited<ReturnType<ConfirmAiPlanTransaction['lockPlan']>>) {
  const tx = {
    findProjectId: vi.fn().mockResolvedValue('project'),
    findProjectAccess: vi
      .fn()
      .mockResolvedValue({ workspaceId: 'workspace', canWrite: true, projectStatus: 'ACTIVE' }),
    lockProject: vi.fn(),
    lockPlan: vi.fn().mockResolvedValue(plan),
    getNextTodoPosition: vi.fn().mockResolvedValue(5),
    createTasks: vi.fn().mockResolvedValue(['first', 'second']),
    recordTasksCreated: vi.fn(),
    completePlan: vi.fn(),
  };
  const useCase = new ConfirmAiPlan({
    run: <T>(operation: (repo: ConfirmAiPlanTransaction) => Promise<T>) => operation(tx),
  });
  return { tx, useCase };
}

const task = {
  title: 'Work',
  description: '',
  priority: 'HIGH' as const,
  estimatedHours: 1,
  dueDate: null,
};

it('appends edited tasks in order and commits the returned IDs', async () => {
  const { tx, useCase } = fixture({ status: 'READY', resultIds: null });
  await expect(useCase.execute('plan', 'user', { tasks: [task, task] })).resolves.toEqual({
    kind: 'success',
    taskIds: ['first', 'second'],
  });
  expect(tx.createTasks).toHaveBeenCalledWith('project', [task, task], 5);
  expect(tx.recordTasksCreated).toHaveBeenCalledWith({
    taskIds: ['first', 'second'],
    planId: 'plan',
    projectId: 'project',
    actorId: 'user',
    workspaceId: 'workspace',
    tasks: [task, task],
  });
  expect(tx.completePlan).toHaveBeenCalledWith('plan', 'project', 'user', ['first', 'second']);
});

it('returns stored IDs on repeat and still checks current permission', async () => {
  const { tx, useCase } = fixture({ status: 'CONFIRMED', resultIds: ['stored'] });
  await expect(useCase.execute('plan', 'user', { tasks: [task] })).resolves.toEqual({
    kind: 'success',
    taskIds: ['stored'],
  });
  expect(tx.createTasks).not.toHaveBeenCalled();
  expect(tx.completePlan).not.toHaveBeenCalled();
  tx.findProjectAccess
    .mockResolvedValueOnce({ workspaceId: 'workspace', canWrite: true, projectStatus: 'ACTIVE' })
    .mockResolvedValueOnce({ workspaceId: 'workspace', canWrite: false, projectStatus: 'ACTIVE' });
  await expect(useCase.execute('plan', 'user', { tasks: [task] })).resolves.toEqual({
    kind: 'forbidden',
  });
  expect(tx.lockPlan).toHaveBeenCalledTimes(1);
});
