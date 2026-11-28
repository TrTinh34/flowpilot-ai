import { Router } from 'express';
import { createAiPlanModule } from '../modules/ai/index.js';
import { createAuditModule } from '../modules/audit/index.js';
import { createDashboardModule } from '../modules/dashboard/index.js';
import { checkDatabaseConnection, prisma } from '../config/prisma.js';
import { authenticate, authRouter } from '../modules/auth/index.js';
import {
  createCollaborationModule,
  type AttachmentStorage,
} from '../modules/collaboration/index.js';
import {
  createNotificationModule,
  type NotificationRealtimePort,
} from '../modules/notification/index.js';
import { projectRouter } from '../modules/project/project.routes.js';
import { myTasksRouter, projectTasksRouter, taskRouter } from '../modules/task/index.js';
import { invitationRouter, workspaceRouter } from '../modules/workspace/workspace.routes.js';

export function createRootRouter(
  storage?: AttachmentStorage,
  notificationRealtime?: NotificationRealtimePort,
  aiPlanningEnabled = false,
) {
  const router = Router();
  const { commentRouter, taskAttachmentsRouter, attachmentDownloadRouter } =
    createCollaborationModule(prisma, authenticate, storage);
  const { notificationRouter } = createNotificationModule(
    prisma,
    authenticate,
    notificationRealtime,
  );
  router.use('/api/v1', createAiPlanModule(prisma, authenticate, aiPlanningEnabled));
  router.use('/api/v1/auth', authRouter);
  router.use('/api/v1/workspaces', workspaceRouter);
  router.use('/api/v1/projects/:projectId/tasks', projectTasksRouter);
  router.use('/api/v1/projects', createDashboardModule(prisma, authenticate));
  router.use('/api/v1/projects', createAuditModule(prisma, authenticate));
  router.use('/api/v1/projects', projectRouter);
  router.use('/api/v1/tasks/:taskId/comments', commentRouter);
  router.use('/api/v1/tasks/:taskId/attachments', taskAttachmentsRouter);
  router.use('/api/v1/attachments', attachmentDownloadRouter);
  router.use('/api/v1/tasks', taskRouter);
  router.use('/api/v1/me/tasks', myTasksRouter);
  router.use('/api/v1/invitations', invitationRouter);
  router.use('/api/v1/notifications', notificationRouter);

  router.get('/health', async (_req, res) => {
    const dbUp = await checkDatabaseConnection();

    if (!dbUp) {
      res.status(503).json({
        status: 'degraded',
        services: {
          api: 'up',
          database: 'down',
        },
      });
      return;
    }

    res.status(200).json({
      status: 'ok',
      services: {
        api: 'up',
        database: 'up',
      },
    });
  });

  return router;
}
