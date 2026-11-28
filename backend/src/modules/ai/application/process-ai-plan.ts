import { AiProviderError, type AiProvider } from './ports/ai-provider.port.js';
import type { AiPlanQueue, AiProjectAccess, GenerationResult } from './ports/ai-plans.port.js';

export class ProcessAiPlan {
  constructor(
    private readonly queue: AiPlanQueue,
    private readonly access: AiProjectAccess,
    private readonly provider: AiProvider,
    private readonly leaseMs: number,
  ) {}

  async execute(): Promise<void> {
    const job = await this.queue.claim(this.leaseMs);
    if (!job) return;
    const access = await this.access.findProjectAccess(job.projectId, job.requestedBy);
    if (!access?.canWrite || access.projectStatus !== 'ACTIVE') {
      await this.queue.finish(job, { status: 'FAILED', errorCode: 'AI_PROJECT_UNAVAILABLE' });
      return;
    }
    let result: GenerationResult;
    try {
      result = { status: 'READY', draft: await this.provider.generatePlan({ brief: job.brief }) };
    } catch (error) {
      result = {
        status: 'FAILED',
        errorCode: error instanceof AiProviderError ? error.code : 'AI_PROVIDER_FAILED',
      };
    }
    await this.queue.finish(job, result);
  }
}
