import type { PrismaClient } from '../../../generated/prisma/client.js';
import { createAuditLogger } from '../../audit/index.js';
import { createTaskAccessRepository } from '../../task/index.js';
import type {
  ConfirmAiPlanTransaction,
  ConfirmAiPlanUnitOfWork,
} from '../application/confirm-ai-plan.js';
import type { AiPlanStatus } from '../domain/ai-plan.js';

export class PrismaAiConfirmUnitOfWork implements ConfirmAiPlanUnitOfWork {
  constructor(private readonly db: PrismaClient) {}

  run<T>(operation: (port: ConfirmAiPlanTransaction) => Promise<T>): Promise<T> {
    return this.db.$transaction(
      async (tx) => {
        const tasks = createTaskAccessRepository(tx);
        const audit = createAuditLogger(tx);
        return operation({
          findProjectId: async (id) =>
            (
              await tx.aiPlan.findUnique({
                where: { id },
                select: { projectId: true },
              })
            )?.projectId ?? null,
          findProjectAccess: (projectId, actorId) => tasks.findProjectAccess(projectId, actorId),
          lockProject: (projectId, workspaceId) => tasks.lockProject(projectId, workspaceId),
          lockPlan: async (planId) => {
            const [plan] = await tx.$queryRaw<{ status: AiPlanStatus; resultIds: unknown }[]>`
            SELECT status, result_ids AS "resultIds"
            FROM ai_plans WHERE id = ${planId}::uuid FOR UPDATE
          `;
            return plan ?? null;
          },
          getNextTodoPosition: (projectId) => tasks.getNextTodoPosition(projectId),
          createTask: async (projectId, task, position) =>
            (
              await tasks.create({
                ...task,
                projectId,
                parentId: null,
                assigneeId: null,
                dueDate: task.dueDate ? new Date(`${task.dueDate}T00:00:00.000Z`) : null,
                position,
              })
            ).id,
          recordTaskCreated: ({ taskId, planId, projectId, workspaceId, actorId, task }) =>
            audit.record({
              workspaceId,
              projectId,
              actorId,
              targetId: taskId,
              action: 'TASK_CREATED',
              targetType: 'TASK',
              metadata: {
                title: task.title,
                priority: task.priority,
                parentId: null,
                aiPlanId: planId,
              },
            }),
          completePlan: async (planId, projectId, actorId, taskIds) => {
            await tx.aiPlan.update({
              where: { id: planId },
              data: { status: 'CONFIRMED', resultIds: taskIds },
            });
            await tx.outboxEvent.create({
              data: {
                eventType: 'AI_PLAN_CONFIRMED',
                payload: { planId, projectId, actorId, taskIds },
              },
            });
          },
        });
      },
      { isolationLevel: 'ReadCommitted' },
    );
  }
}
