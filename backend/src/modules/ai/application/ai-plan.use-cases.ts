import type { AiPlanReader, AiPlanUnitOfWork, AiProjectAccess } from './ports/ai-plans.port.js';

export class GenerateAiPlan {
  constructor(private readonly unitOfWork: AiPlanUnitOfWork) {}

  execute(projectId: string, actorId: string, brief: string) {
    return this.unitOfWork.run(async (tx) => {
      const initial = await tx.findProjectAccess(projectId, actorId);
      if (!initial) return { kind: 'not-found' } as const;
      if (!initial.canWrite) return { kind: 'forbidden' } as const;
      if (initial.projectStatus === 'ARCHIVED') return { kind: 'archived' } as const;
      await tx.lockProject(projectId, initial.workspaceId);

      const access = await tx.findProjectAccess(projectId, actorId);
      if (!access) return { kind: 'not-found' } as const;
      if (!access.canWrite) return { kind: 'forbidden' } as const;
      if (access.projectStatus === 'ARCHIVED') return { kind: 'archived' } as const;
      return { kind: 'success', planId: await tx.createPlan(projectId, actorId, brief) } as const;
    });
  }
}

export class ReadAiPlan {
  constructor(
    private readonly plans: AiPlanReader,
    private readonly access: AiProjectAccess,
  ) {}

  async execute(planId: string, actorId: string) {
    const plan = await this.plans.findPlan(planId);
    if (!plan) return { kind: 'not-found' } as const;
    const access = await this.access.findProjectAccess(plan.projectId, actorId);
    if (!access) return { kind: 'not-found' } as const;
    if (!access.canWrite) return { kind: 'forbidden' } as const;
    const { id, status, draft, resultIds, errorCode } = plan;
    return {
      kind: 'success',
      data: {
        planId: id,
        status: status === 'PENDING' ? 'GENERATING' : status,
        draft,
        resultIds,
        errorCode,
      },
    } as const;
  }
}
