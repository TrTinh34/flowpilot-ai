import type { AiPlanSnapshot, ClaimedAiPlan } from '../../domain/ai-plan.js';
import type { AiPlanDraft } from './ai-provider.port.js';

export interface AiProjectAccess {
  findProjectAccess(
    projectId: string,
    actorId: string,
  ): Promise<{
    workspaceId: string;
    canWrite: boolean;
    projectStatus: 'ACTIVE' | 'ARCHIVED';
  } | null>;
}

export interface CreateAiPlanTransaction extends AiProjectAccess {
  lockProject(projectId: string, workspaceId: string): Promise<unknown>;
  createPlan(projectId: string, actorId: string, brief: string): Promise<string>;
}

export interface AiPlanUnitOfWork {
  run<T>(operation: (tx: CreateAiPlanTransaction) => Promise<T>): Promise<T>;
}

export interface AiPlanReader {
  findPlan(id: string): Promise<AiPlanSnapshot | null>;
}

export type GenerationResult =
  { status: 'READY'; draft: AiPlanDraft } | { status: 'FAILED'; errorCode: string };

export interface AiPlanQueue {
  claim(leaseMs: number): Promise<ClaimedAiPlan | null>;
  finish(job: ClaimedAiPlan, result: GenerationResult): Promise<void>;
}
