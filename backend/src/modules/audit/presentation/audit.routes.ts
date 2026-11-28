import { Router, type RequestHandler } from 'express';
import { z } from 'zod';
import { AppError } from '../../../errors/app-error.js';
import { ERROR_CODES } from '../../../shared/domain/errors/error-codes.js';
import type { ListProjectAudit } from '../application/list-project-audit.js';

const paramsSchema = z.object({ projectId: z.uuid() });
const integer = z.string().regex(/^\d+$/).transform(Number).pipe(z.int());
const querySchema = z
  .object({
    page: integer.pipe(z.number().min(0).max(2_147_483_647)).default(0),
    size: integer.pipe(z.number().min(1).max(100)).default(20),
  })
  .refine(({ page, size }) => page * size <= 2_147_483_647);

export function createAuditRouter(useCase: ListProjectAudit, authenticate: RequestHandler) {
  const router = Router();
  router.get('/:projectId/audit', authenticate, async (req, res) => {
    if (!req.auth) throw new AppError(401, ERROR_CODES.UNAUTHORIZED, 'Authentication required.');
    const params = paramsSchema.safeParse(req.params);
    const query = querySchema.safeParse(req.query);
    if (!params.success || !query.success) {
      throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'Invalid audit request.');
    }
    const { page, size } = query.data;
    const result = await useCase.execute(params.data.projectId, req.auth.userId, page, size);
    if (result.kind === 'not-found')
      throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Project not found.');
    if (result.kind === 'forbidden')
      throw new AppError(403, ERROR_CODES.FORBIDDEN, 'Audit access denied.');
    res.json(result.data);
  });
  return router;
}
