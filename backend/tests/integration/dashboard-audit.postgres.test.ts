import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { expect, it } from 'vitest';
import { confirmTestDatabase } from '../helpers/test-db.helper.js';

it.skipIf(!process.env['TEST_DATABASE_URL'])(
  'serves dashboard metrics and audit pages with project RBAC',
  async () => {
    await confirmTestDatabase();
    const { prisma, disconnectDatabase } = await import('../../src/config/prisma.js');
    const { accessTokenIssuer } = await import('../../src/modules/auth/index.js');
    const { createApp } = await import('../../src/app.js');
    const app = createApp();
    const workspaceId = randomUUID();
    const userIds: string[] = [];

    try {
      await prisma.workspace.create({ data: { id: workspaceId, name: 'Dashboard fixture' } });
      const project = await prisma.project.create({
        data: { workspaceId, name: 'Dashboard fixture' },
      });
      const empty = await prisma.project.create({ data: { workspaceId, name: 'Empty fixture' } });
      const roles = [
        { name: 'owner', workspaceRole: 'OWNER', dashboardStatus: 200, auditStatus: 200 },
        { name: 'admin', workspaceRole: 'ADMIN', dashboardStatus: 200, auditStatus: 200 },
        {
          name: 'manager',
          workspaceRole: 'MEMBER',
          projectRole: 'MANAGER',
          dashboardStatus: 200,
          auditStatus: 200,
        },
        {
          name: 'member',
          workspaceRole: 'MEMBER',
          projectRole: 'MEMBER',
          dashboardStatus: 200,
          auditStatus: 403,
        },
        {
          name: 'workspace member',
          workspaceRole: 'MEMBER',
          dashboardStatus: 403,
          auditStatus: 403,
        },
        { name: 'outsider', dashboardStatus: 404, auditStatus: 404 },
      ] as const;
      const tokens = new Map<string, string>();
      for (const role of roles) {
        const user = await prisma.user.create({
          data: {
            email: `${randomUUID()}@example.test`,
            displayName: role.name,
            passwordHash: 'fixture',
          },
        });
        userIds.push(user.id);
        tokens.set(role.name, await accessTokenIssuer.issueAccessToken(user.id));
        if ('workspaceRole' in role) {
          await prisma.workspaceMember.create({
            data: { workspaceId, userId: user.id, role: role.workspaceRole },
          });
        }
        if ('projectRole' in role) {
          await prisma.projectMember.create({
            data: { projectId: project.id, userId: user.id, role: role.projectRole },
          });
        }
      }

      const today = new Date(new Date().toISOString().slice(0, 10));
      const day = (offset: number) => new Date(today.getTime() + offset * 86_400_000);
      await prisma.task.createMany({
        data: (
          [
            { status: 'TODO', priority: 'LOW', dueDate: day(-1) },
            { status: 'IN_PROGRESS', priority: 'HIGH', dueDate: day(0) },
            { status: 'IN_REVIEW', priority: 'URGENT', dueDate: day(6) },
            { status: 'DONE', priority: 'MEDIUM', dueDate: day(-1) },
            { status: 'TODO', priority: 'HIGH', dueDate: day(7) },
            { status: 'TODO', priority: 'HIGH', dueDate: null },
          ] as const
        ).map((task, position) => ({
          ...task,
          projectId: project.id,
          title: 'Fixture',
          description: '',
          position,
        })),
      });
      const olderId = randomUUID();
      const newerId = randomUUID();
      await prisma.auditLog.createMany({
        data: [
          { id: olderId, createdAt: day(-2) },
          { id: newerId, createdAt: day(-1) },
        ].map((entry) => ({
          ...entry,
          workspaceId,
          projectId: project.id,
          actorId: userIds[0],
          action: 'PROJECT_UPDATED',
          targetType: 'PROJECT',
          targetId: project.id,
        })),
      });

      const base = `/api/v1/projects/${project.id}`;
      for (const role of roles) {
        const token = tokens.get(role.name)!;
        const dashboard = await request(app)
          .get(`${base}/dashboard`)
          .auth(token, { type: 'bearer' })
          .expect(role.dashboardStatus);
        if (role.dashboardStatus === 200) {
          expect(dashboard.body).toEqual({
            totalTasks: 6,
            completionRate: 17,
            overdue: 1,
            dueSoon: 2,
            byStatus: { TODO: 3, IN_PROGRESS: 1, IN_REVIEW: 1, DONE: 1 },
            byPriority: { LOW: 1, MEDIUM: 1, HIGH: 3, URGENT: 1 },
          });
        }
        const audit = await request(app)
          .get(`${base}/audit?size=1`)
          .auth(token, { type: 'bearer' })
          .expect(role.auditStatus);
        if (role.auditStatus === 200) {
          expect(audit.body).toMatchObject({
            data: [{ id: newerId, actorName: 'owner' }],
            page: 0,
            size: 1,
            hasNext: true,
          });
        }
      }

      const owner = tokens.get('owner')!;
      const second = await request(app)
        .get(`${base}/audit?page=1&size=1`)
        .auth(owner, { type: 'bearer' })
        .expect(200);
      expect(second.body).toMatchObject({
        data: [{ id: olderId }],
        page: 1,
        size: 1,
        hasNext: false,
      });
      await request(app).get(`${base}/audit?size=101`).auth(owner, { type: 'bearer' }).expect(400);
      await request(app).get(`${base}/dashboard`).expect(401);
      await request(app).get(`${base}/audit`).expect(401);
      const emptyDashboard = await request(app)
        .get(`/api/v1/projects/${empty.id}/dashboard`)
        .auth(owner, { type: 'bearer' })
        .expect(200);
      expect(emptyDashboard.body).toEqual({
        totalTasks: 0,
        completionRate: 0,
        overdue: 0,
        dueSoon: 0,
        byStatus: { TODO: 0, IN_PROGRESS: 0, IN_REVIEW: 0, DONE: 0 },
        byPriority: { LOW: 0, MEDIUM: 0, HIGH: 0, URGENT: 0 },
      });
    } finally {
      await prisma.auditLog.deleteMany({ where: { workspaceId } });
      await prisma.task.deleteMany({ where: { project: { workspaceId } } });
      await prisma.projectMember.deleteMany({ where: { project: { workspaceId } } });
      await prisma.project.deleteMany({ where: { workspaceId } });
      await prisma.workspaceMember.deleteMany({ where: { workspaceId } });
      await prisma.workspace.deleteMany({ where: { id: workspaceId } });
      await prisma.user.deleteMany({ where: { id: { in: userIds } } });
      await disconnectDatabase();
    }
  },
);
