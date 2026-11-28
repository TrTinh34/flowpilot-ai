import type { RequestHandler } from 'express';
import type { PrismaClient } from '../../generated/prisma/client.js';
import { createTaskAccessRepository } from '../task/index.js';
import { GenerateAiPlan, ReadAiPlan } from './application/ai-plan.use-cases.js';
import type { AiProvider } from './application/ports/ai-provider.port.js';
import { ConfirmAiPlan } from './application/confirm-ai-plan.js';
import { ProcessAiPlan } from './application/process-ai-plan.js';
import { createAiProvider, getAiProviderTimeoutMs } from './infrastructure/ai-provider.factory.js';
import { PrismaAiConfirmUnitOfWork } from './infrastructure/prisma-ai-confirm.unit-of-work.js';
import { createAiPlan, PrismaAiPlans } from './infrastructure/prisma-ai-plans.repository.js';
import { createAiPlanRouter } from './presentation/ai-plan.routes.js';

export function createAiPlanModule(
  db: PrismaClient,
  authenticate: RequestHandler,
  enabled: boolean,
) {
  const plans = new PrismaAiPlans(db);
  const generate = new GenerateAiPlan({
    run: (operation) =>
      db.$transaction((tx) => {
        const access = createTaskAccessRepository(tx);
        return operation({
          findProjectAccess: (projectId, actorId) => access.findProjectAccess(projectId, actorId),
          lockProject: (projectId, workspaceId) => access.lockProject(projectId, workspaceId),
          createPlan: (projectId, actorId, brief) => createAiPlan(tx, projectId, actorId, brief),
        });
      }),
  });
  return createAiPlanRouter(
    generate,
    new ReadAiPlan(plans, createTaskAccessRepository(db)),
    new ConfirmAiPlan(new PrismaAiConfirmUnitOfWork(db)),
    authenticate,
    enabled,
  );
}

export function createAiPlanProcessor(db: PrismaClient, provider: AiProvider, leaseMs: number) {
  return new ProcessAiPlan(
    new PrismaAiPlans(db),
    createTaskAccessRepository(db),
    provider,
    leaseMs,
  );
}

export function createConfiguredAiPlanProcessor(db: PrismaClient, config = process.env) {
  if (!config.AI_PROVIDER?.trim()) return undefined;
  return createAiPlanProcessor(
    db,
    createAiProvider(config),
    getAiProviderTimeoutMs(config) + 10_000,
  );
}
