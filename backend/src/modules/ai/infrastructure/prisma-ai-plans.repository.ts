import type { Prisma, PrismaClient } from '../../../generated/prisma/client.js';
import type {
  AiPlanQueue,
  AiPlanReader,
  GenerationResult,
} from '../application/ports/ai-plans.port.js';
import type { ClaimedAiPlan } from '../domain/ai-plan.js';

export async function createAiPlan(
  tx: Prisma.TransactionClient,
  projectId: string,
  requestedBy: string,
  brief: string,
): Promise<string> {
  const plan = await tx.aiPlan.create({
    data: { projectId, requestedBy, brief },
    select: { id: true },
  });
  return plan.id;
}

export class PrismaAiPlans implements AiPlanReader, AiPlanQueue {
  constructor(private readonly db: PrismaClient) {}

  findPlan(id: string) {
    return this.db.aiPlan.findUnique({
      where: { id },
      select: {
        id: true,
        projectId: true,
        status: true,
        draft: true,
        errorCode: true,
        resultIds: true,
      },
    });
  }

  async claim(leaseMs: number): Promise<ClaimedAiPlan | null> {
    const [job] = await this.db.$queryRaw<ClaimedAiPlan[]>`
      WITH candidate AS (
        SELECT id FROM ai_plans
        WHERE status = 'PENDING' OR (status = 'GENERATING' AND lease_until <= CURRENT_TIMESTAMP)
        ORDER BY created_at, id LIMIT 1 FOR UPDATE SKIP LOCKED
      )
      UPDATE ai_plans AS plan
      SET status = 'GENERATING',
          attempts = plan.attempts + 1,
          lease_until = CURRENT_TIMESTAMP + ${leaseMs}::double precision * INTERVAL '1 millisecond',
          updated_at = CURRENT_TIMESTAMP
      FROM candidate WHERE plan.id = candidate.id
      RETURNING plan.id, plan.project_id AS "projectId", plan.requested_by AS "requestedBy",
                plan.brief, plan.attempts
    `;
    return job ?? null;
  }

  async finish(job: ClaimedAiPlan, result: GenerationResult): Promise<void> {
    await this.db.aiPlan.updateMany({
      where: { id: job.id, status: 'GENERATING', attempts: job.attempts },
      data: { ...result, leaseUntil: null },
    });
  }
}
