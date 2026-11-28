import { Router, type RequestHandler } from 'express';
import { z } from 'zod';
import { AppError } from '../../../errors/app-error.js';
import { ERROR_CODES } from '../../../shared/domain/errors/error-codes.js';
import type { GenerateAiPlan, ReadAiPlan } from '../application/ai-plan.use-cases.js';

const briefSchema = z.strictObject({ brief: z.string().max(8000).trim().min(1) });
const uuid = z.uuid();

export function createAiPlanRouter(
  generate: GenerateAiPlan,
  read: ReadAiPlan,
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
  return router;
}
