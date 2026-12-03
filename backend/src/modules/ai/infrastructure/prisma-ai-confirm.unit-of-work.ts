import { randomUUID } from 'node:crypto';
import { env } from '../../../config/env.js';
import type { PrismaClient } from '../../../generated/prisma/client.js';
import { createTaskAccessRepository } from '../../task/index.js';
import type {
  ConfirmAiPlanTransaction,
  ConfirmAiPlanUnitOfWork,
} from '../application/confirm-ai-plan.js';
import type { AiPlanStatus } from '../domain/ai-plan.js';

export class PrismaAiConfirmUnitOfWork implements ConfirmAiPlanUnitOfWork {
  constructor(
    private readonly db: PrismaClient,
    private readonly txTimeoutMs: number = env.AI_CONFIRM_TX_TIMEOUT_MS,
  ) {}

  run<T>(operation: (port: ConfirmAiPlanTransaction) => Promise<T>): Promise<T> {
    return this.db.$transaction(
      async (tx) => {
        const tasks = createTaskAccessRepository(tx);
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
          createTasks: async (projectId, draftTasks, firstPosition) => {
            const taskIds = draftTasks.map(() => randomUUID());
            await tx.task.createMany({
              data: draftTasks.map((task, index) => ({
                id: taskIds[index]!,
                projectId,
                parentId: null,
                assigneeId: null,
                title: task.title,
                description: task.description,
                priority: task.priority,
                estimatedHours: task.estimatedHours,
                dueDate: task.dueDate ? new Date(`${task.dueDate}T00:00:00.000Z`) : null,
                position: firstPosition + index,
              })),
            });
            return taskIds;
          },
          recordTasksCreated: async ({
            taskIds,
            planId,
            projectId,
            workspaceId,
            actorId,
            tasks: draftTasks,
          }) => {
            await tx.auditLog.createMany({
              data: draftTasks.map((task, index) => ({
                id: randomUUID(),
                workspaceId,
                projectId,
                actorId,
                targetId: taskIds[index]!,
                action: 'TASK_CREATED',
                targetType: 'TASK',
                metadata: {
                  title: task.title,
                  priority: task.priority,
                  parentId: null,
                  aiPlanId: planId,
                },
              })),
            });
          },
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
      { isolationLevel: 'ReadCommitted', maxWait: 5000, timeout: this.txTimeoutMs },
    );
  }
}
