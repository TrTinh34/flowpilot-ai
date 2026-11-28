import { Router, type RequestHandler } from 'express';
import { z } from 'zod';
import { AppError } from '../../../errors/app-error.js';
import { ERROR_CODES } from '../../../shared/domain/errors/error-codes.js';
import type { GetProjectDashboard } from '../application/get-project-dashboard.js';

const paramsSchema = z.object({ projectId: z.uuid() });

export function createDashboardRouter(useCase: GetProjectDashboard, authenticate: RequestHandler) {
  const router = Router();
  router.get('/:projectId/dashboard', authenticate, async (req, res) => {
    if (!req.auth) throw new AppError(401, ERROR_CODES.UNAUTHORIZED, 'Authentication required.');
    const params = paramsSchema.safeParse(req.params);
    if (!params.success)
      throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'Invalid project ID.');
    const result = await useCase.execute(params.data.projectId, req.auth.userId);
    if (result.kind === 'not-found')
      throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Project not found.');
    if (result.kind === 'forbidden')
      throw new AppError(403, ERROR_CODES.FORBIDDEN, 'Project access denied.');
    res.json(result.data);
  });
  return router;
}
