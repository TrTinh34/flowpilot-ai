import type { AiPlanDraft, AiDraftTask } from './ports/ai-provider.port.js';
import type { AiProjectAccess } from './ports/ai-plans.port.js';
import type { AiPlanStatus } from '../domain/ai-plan.js';

export interface ConfirmAiPlanTransaction extends AiProjectAccess {
  findProjectId(planId: string): Promise<string | null>;
  lockProject(projectId: string, workspaceId: string): Promise<void>;
  lockPlan(planId: string): Promise<{ status: AiPlanStatus; resultIds: unknown } | null>;
  getNextTodoPosition(projectId: string): Promise<number>;
  createTasks(projectId: string, tasks: AiDraftTask[], firstPosition: number): Promise<string[]>;
  recordTasksCreated(input: {
    taskIds: string[];
    planId: string;
    projectId: string;
    workspaceId: string;
    actorId: string;
    tasks: AiDraftTask[];
  }): Promise<void>;
  completePlan(
    planId: string,
    projectId: string,
    actorId: string,
    taskIds: string[],
  ): Promise<void>;
}

export interface ConfirmAiPlanUnitOfWork {
  run<T>(operation: (tx: ConfirmAiPlanTransaction) => Promise<T>): Promise<T>;
}

export class ConfirmAiPlan {
  constructor(private readonly unitOfWork: ConfirmAiPlanUnitOfWork) {}

  execute(planId: string, actorId: string, draft: AiPlanDraft) {
    return this.unitOfWork.run(async (tx) => {
      const projectId = await tx.findProjectId(planId);
      if (!projectId) return { kind: 'not-found' } as const;
      const initial = await tx.findProjectAccess(projectId, actorId);
      if (!initial) return { kind: 'not-found' } as const;
      if (!initial.canWrite) return { kind: 'forbidden' } as const;
      await tx.lockProject(projectId, initial.workspaceId);

      const access = await tx.findProjectAccess(projectId, actorId);
      if (!access) return { kind: 'not-found' } as const;
      if (!access.canWrite) return { kind: 'forbidden' } as const;
      const plan = await tx.lockPlan(planId);
      if (!plan) return { kind: 'not-found' } as const;
      if (plan.status === 'CONFIRMED') {
        const { resultIds } = plan;
        if (
          !Array.isArray(resultIds) ||
          !resultIds.every((id): id is string => typeof id === 'string')
        ) {
          throw new Error('Confirmed AI plan has invalid task results.');
        }
        return { kind: 'success', taskIds: resultIds } as const;
      }
      if (access.projectStatus === 'ARCHIVED') return { kind: 'archived' } as const;
      if (plan.status !== 'READY') return { kind: 'not-ready' } as const;

      const firstPosition = await tx.getNextTodoPosition(projectId);
      const taskIds = await tx.createTasks(projectId, draft.tasks, firstPosition);
      await tx.recordTasksCreated({
        taskIds,
        planId,
        projectId,
        actorId,
        workspaceId: access.workspaceId,
        tasks: draft.tasks,
      });
      await tx.completePlan(planId, projectId, actorId, taskIds);
      return { kind: 'success', taskIds } as const;
    });
  }
}
