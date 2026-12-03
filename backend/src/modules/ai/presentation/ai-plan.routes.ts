import { Router, type RequestHandler } from 'express';
import { z } from 'zod';
import { AppError } from '../../../errors/app-error.js';
import { ERROR_CODES } from '../../../shared/domain/errors/error-codes.js';
import type { GenerateAiPlan, ReadAiPlan } from '../application/ai-plan.use-cases.js';

import { validateAiPlanDraft } from '../application/ai-plan-output.validator.js';
import type { ConfirmAiPlan } from '../application/confirm-ai-plan.js';

const briefSchema = z.strictObject({ brief: z.string().max(20000).trim().min(1) });
const uuid = z.uuid();

export function createAiPlanRouter(
  generate: GenerateAiPlan,
  read: ReadAiPlan,
  confirm: ConfirmAiPlan,
  authenticate: RequestHandler,
  generationEnabled: boolean,
) {
  const router = Router();
  router.post('/projects/:projectId/ai/plans', authenticate, async (req, res) => {
    if (!req.auth) throw new AppError(401, ERROR_CODES.UNAUTHORIZED, 'Authentication required.');
    const projectId = uuid.safeParse(req.params.projectId);
    const body = briefSchema.safeParse(req.body);
    if (!projectId.success || !body.success) {
      throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'Invalid project ID or brief.');
    }
    if (!generationEnabled) {
      throw new AppError(503, ERROR_CODES.SERVICE_UNAVAILABLE, 'AI planning is unavailable.');
    }
    const result = await generate.execute(projectId.data, req.auth.userId, body.data.brief);
    if (result.kind === 'not-found')
      throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Project not found.');
    if (result.kind === 'forbidden')
      throw new AppError(403, ERROR_CODES.FORBIDDEN, 'AI planning access denied.');
    if (result.kind === 'archived')
      throw new AppError(409, ERROR_CODES.PROJECT_ARCHIVED, 'Archived projects are read-only.');
    res.status(202).json({ planId: result.planId, status: 'GENERATING' });
  });

  router.get('/ai/plans/:planId', authenticate, async (req, res) => {
    if (!req.auth) throw new AppError(401, ERROR_CODES.UNAUTHORIZED, 'Authentication required.');
    const planId = uuid.safeParse(req.params.planId);
    if (!planId.success) throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'Invalid plan ID.');
    const result = await read.execute(planId.data, req.auth.userId);
    if (result.kind === 'not-found')
      throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Plan not found.');
    if (result.kind === 'forbidden')
      throw new AppError(403, ERROR_CODES.FORBIDDEN, 'AI planning access denied.');
    res.set('Cache-Control', 'no-store').json(result.data);
  });
  router.post('/ai/plans/:planId/confirm', authenticate, async (req, res) => {
    if (!req.auth) throw new AppError(401, ERROR_CODES.UNAUTHORIZED, 'Authentication required.');
    const planId = uuid.safeParse(req.params.planId);
    const draft = validateAiPlanDraft(req.body);
    if (!planId.success || !draft) {
      throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'Invalid plan ID or edited tasks.');
    }
    const result = await confirm.execute(planId.data, req.auth.userId, draft);
    if (result.kind === 'not-found')
      throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Plan not found.');
    if (result.kind === 'forbidden')
      throw new AppError(403, ERROR_CODES.FORBIDDEN, 'AI planning access denied.');
    if (result.kind === 'archived')
      throw new AppError(409, ERROR_CODES.PROJECT_ARCHIVED, 'Archived projects are read-only.');
    if (result.kind === 'not-ready')
      throw new AppError(
        409,
        ERROR_CODES.AI_PLAN_NOT_READY,
        'The AI plan is not ready to confirm.',
      );
    res.json({ taskIds: result.taskIds });
  });

  return router;
}
