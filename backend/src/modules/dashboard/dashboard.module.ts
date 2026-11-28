import type { RequestHandler } from 'express';
import type { PrismaClient } from '../../generated/prisma/client.js';
import { createTaskAccessRepository } from '../task/index.js';
import { GetProjectDashboard } from './application/get-project-dashboard.js';
import { PrismaDashboardRepository } from './infrastructure/prisma-dashboard.repository.js';
import { createDashboardRouter } from './presentation/dashboard.routes.js';

export function createDashboardModule(db: PrismaClient, authenticate: RequestHandler) {
  return createDashboardRouter(
    new GetProjectDashboard(
      createTaskAccessRepository(db),
      new PrismaDashboardRepository(db),
      () => new Date(),
    ),
    authenticate,
  );
}
