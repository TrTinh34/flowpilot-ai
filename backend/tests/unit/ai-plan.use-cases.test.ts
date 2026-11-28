import { expect, it, vi } from 'vitest';
import { GenerateAiPlan } from '../../src/modules/ai/application/ai-plan.use-cases.js';
import { AiProviderError } from '../../src/modules/ai/application/ports/ai-provider.port.js';
import type { CreateAiPlanTransaction } from '../../src/modules/ai/application/ports/ai-plans.port.js';
import { ProcessAiPlan } from '../../src/modules/ai/application/process-ai-plan.js';

const access = { canWrite: true, workspaceId: 'workspace', projectStatus: 'ACTIVE' as const };
const job = { id: 'plan', projectId: 'project', requestedBy: 'actor', attempts: 1, brief: 'Plan' };

it('rechecks permission after acquiring the project lock before queueing generation', async () => {
  const tx = {
    findProjectAccess: vi
      .fn()
      .mockResolvedValueOnce(access)
      .mockResolvedValueOnce({ ...access, canWrite: false }),
    lockProject: vi.fn(),
    createPlan: vi.fn(),
  };
  const useCase = new GenerateAiPlan({
    run: <T>(operation: (session: CreateAiPlanTransaction) => Promise<T>) => operation(tx),
  });
  await expect(useCase.execute('project', 'actor', 'Plan')).resolves.toEqual({ kind: 'forbidden' });
  expect(tx.lockProject).toHaveBeenCalledWith('project', 'workspace');
  expect(tx.createPlan).not.toHaveBeenCalled();
});

it.each(['AI_TIMEOUT', 'AI_INVALID_OUTPUT'] as const)(
  'persists a safe %s failure',
  async (code) => {
    const finish = vi.fn();
    const processor = new ProcessAiPlan(
      { claim: vi.fn().mockResolvedValue(job), finish },
      { findProjectAccess: vi.fn().mockResolvedValue(access) },
      { generatePlan: vi.fn().mockRejectedValue(new AiProviderError(code)) },
      40_000,
    );
    await processor.execute();
    expect(finish).toHaveBeenCalledWith(job, { status: 'FAILED', errorCode: code });
  },
);

it('skips the provider if write permission has been revoked', async () => {
  const finish = vi.fn();
  const generatePlan = vi.fn();
  const processor = new ProcessAiPlan(
    { claim: vi.fn().mockResolvedValue(job), finish },
    { findProjectAccess: vi.fn().mockResolvedValue({ ...access, canWrite: false }) },
    { generatePlan },
    40_000,
  );
  await processor.execute();
  expect(generatePlan).not.toHaveBeenCalled();
  expect(finish).toHaveBeenCalledWith(job, {
    status: 'FAILED',
    errorCode: 'AI_PROJECT_UNAVAILABLE',
  });
});
