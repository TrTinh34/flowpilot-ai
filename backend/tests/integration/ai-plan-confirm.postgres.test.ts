import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { expect, it } from 'vitest';
import { confirmTestDatabase } from '../helpers/test-db.helper.js';

it.skipIf(!process.env['TEST_DATABASE_URL'])(
  'confirms an edited plan once and rolls back tasks, audit and plan state if writing the outbox fails',
  async () => {
    await confirmTestDatabase();
    const { prisma, disconnectDatabase } = await import('../../src/config/prisma.js');
    const { createApp } = await import('../../src/app.js');
    const { accessTokenIssuer, authenticate } = await import('../../src/modules/auth/index.js');
    const { createNotificationModule } = await import('../../src/modules/notification/index.js');
    const app = createApp();
    const workspaceId = randomUUID();
    const userIds: string[] = [];
    const value = {
      title: '  Edited release plan ',
      description: '  Verify the release  ',
      priority: 'HIGH',
      estimatedHours: 2.5,
      dueDate: '2026-12-01',
    };

    try {
      await prisma.workspace.create({ data: { id: workspaceId, name: 'Confirm fixture' } });
      const project = await prisma.project.create({
        data: { workspaceId, name: 'Confirm fixture' },
      });
      async function actor(displayName: string) {
        const user = await prisma.user.create({
          data: { email: `${randomUUID()}@example.test`, displayName, passwordHash: 'fixture' },
        });
        userIds.push(user.id);
        return { id: user.id, token: await accessTokenIssuer.issueAccessToken(user.id) };
      }
      const owner = await actor('Owner');
      const manager = await actor('Manager');
      const outsider = await actor('Outsider');
      await prisma.workspaceMember.createMany({
        data: [
          { workspaceId, userId: owner.id, role: 'OWNER' },
          { workspaceId, userId: manager.id, role: 'MEMBER' },
        ],
      });
      await prisma.projectMember.create({
        data: { projectId: project.id, userId: manager.id, role: 'MANAGER' },
      });
      const plan = await prisma.aiPlan.create({
        data: {
          projectId: project.id,
          requestedBy: manager.id,
          brief: 'Plan the release',
          status: 'READY',
          draft: { tasks: [{ ...value, title: 'Original' }] },
        },
      });
      const pending = await prisma.aiPlan.create({
        data: { projectId: project.id, requestedBy: owner.id, brief: 'Plan the next release' },
      });
      const existing = await prisma.task.create({
        data: {
          projectId: project.id,
          title: 'Existing task',
          description: '',
          priority: 'LOW',
          position: 4,
        },
      });

      const confirm = (planId: string, token: string, body: unknown = { tasks: [value] }) =>
        request(app)
          .post(`/api/v1/ai/plans/${planId}/confirm`)
          .auth(token, { type: 'bearer' })
          .send(body as object);
      const eventWhere = {
        eventType: 'AI_PLAN_CONFIRMED',
        payload: { path: ['projectId'], equals: project.id },
      };
      const taskWhere = { projectId: project.id, id: { not: existing.id } };

      await request(app)
        .post(`/api/v1/ai/plans/${plan.id}/confirm`)
        .send({ tasks: [value] })
        .expect(401);
      await confirm(plan.id, outsider.token).expect(404);
      await confirm(randomUUID(), owner.token).expect(404);
      await confirm(plan.id, owner.token, { tasks: [{ ...value, estimatedHours: 1e35 }] }).expect(
        400,
      );
      await confirm(plan.id, owner.token, { tasks: [{ ...value, dueDate: '2026-02-30' }] }).expect(
        400,
      );
      await confirm(pending.id, owner.token)
        .expect(409)
        .expect(({ body }) => {
          expect(body.code).toBe('AI_PLAN_NOT_READY');
        });
      await prisma.project.update({ where: { id: project.id }, data: { status: 'ARCHIVED' } });
      await confirm(plan.id, owner.token).expect(409);
      await prisma.project.update({ where: { id: project.id }, data: { status: 'ACTIVE' } });
      await prisma.projectMember.update({
        where: { projectId_userId: { projectId: project.id, userId: manager.id } },
        data: { role: 'MEMBER' },
      });
      await confirm(plan.id, manager.token).expect(403);
      expect(await prisma.task.count({ where: taskWhere })).toBe(0);

      // Force a database error at the final outbox write on the dedicated test DB.
      await prisma.$executeRaw`ALTER TABLE outbox_events ADD CONSTRAINT ai_confirm_test_reject_event CHECK (event_type <> 'AI_PLAN_CONFIRMED') NOT VALID`;
      try {
        await confirm(plan.id, owner.token).expect(500);
        expect(await prisma.task.count({ where: taskWhere })).toBe(0);
        expect(await prisma.auditLog.count({ where: { projectId: project.id } })).toBe(0);
        expect(await prisma.outboxEvent.count({ where: eventWhere })).toBe(0);
        expect(await prisma.aiPlan.findUniqueOrThrow({ where: { id: plan.id } })).toMatchObject({
          status: 'READY',
          resultIds: null,
        });
      } finally {
        await prisma.$executeRaw`ALTER TABLE outbox_events DROP CONSTRAINT ai_confirm_test_reject_event`;
      }

      const edited = { tasks: [value, { ...value, title: 'Verify', dueDate: null }] };
      const [first, second] = await Promise.all([
        confirm(plan.id, owner.token, edited).expect(200),
        confirm(plan.id, owner.token, edited).expect(200),
      ]);
      expect(first.body).toEqual(second.body);
      const taskIds = first.body.taskIds as string[];
      expect(taskIds).toHaveLength(2);
      expect(
        (
          await confirm(plan.id, owner.token, {
            tasks: [{ ...value, title: 'Ignored replay' }],
          }).expect(200)
        ).body,
      ).toEqual(first.body);
      await confirm(plan.id, manager.token).expect(403);

      const tasks = await prisma.task.findMany({ where: taskWhere, orderBy: { position: 'asc' } });
      expect(tasks.map(({ id }) => id)).toEqual(taskIds);
      expect(tasks[0]).toMatchObject({
        title: 'Edited release plan',
        description: 'Verify the release',
        priority: 'HIGH',
        position: 5,
        dueDate: new Date('2026-12-01'),
        status: 'TODO',
      });
      expect(tasks[0].estimatedHours?.toNumber()).toBe(2.5);
      expect(tasks[1]).toMatchObject({ title: 'Verify', dueDate: null, position: 6 });
      const audit = await prisma.auditLog.findMany({ where: { projectId: project.id } });
      expect(audit).toHaveLength(2);
      expect(audit.map(({ targetId }) => targetId).sort()).toEqual([...taskIds].sort());
      for (const event of audit)
        expect(event).toMatchObject({
          action: 'TASK_CREATED',
          actorId: owner.id,
          metadata: { aiPlanId: plan.id },
        });
      const events = await prisma.outboxEvent.findMany({ where: eventWhere });
      expect(events).toHaveLength(1);
      expect(events[0].payload).toEqual({
        planId: plan.id,
        projectId: project.id,
        actorId: owner.id,
        taskIds,
      });
      const { processOutbox } = createNotificationModule(prisma, authenticate);
      await processOutbox.execute();
      expect(
        await prisma.outboxEvent.findUniqueOrThrow({ where: { id: events[0].id } }),
      ).toMatchObject({ status: 'PROCESSED' });
      expect(await prisma.notification.count({ where: { outboxEventId: events[0].id } })).toBe(0);
      await request(app)
        .get(`/api/v1/ai/plans/${plan.id}`)
        .auth(owner.token, { type: 'bearer' })
        .expect(200)
        .expect(({ body }) => {
          expect(body).toMatchObject({ status: 'CONFIRMED', resultIds: taskIds });
        });
    } finally {
      const projects = await prisma.project.findMany({
        where: { workspaceId },
        select: { id: true },
      });
      for (const { id } of projects) {
        await prisma.outboxEvent.deleteMany({
          where: { eventType: 'AI_PLAN_CONFIRMED', payload: { path: ['projectId'], equals: id } },
        });
      }
      await prisma.auditLog.deleteMany({ where: { workspaceId } });
      await prisma.task.deleteMany({ where: { project: { workspaceId } } });
      await prisma.aiPlan.deleteMany({ where: { project: { workspaceId } } });
      await prisma.projectMember.deleteMany({ where: { project: { workspaceId } } });
      await prisma.project.deleteMany({ where: { workspaceId } });
      await prisma.workspaceMember.deleteMany({ where: { workspaceId } });
      await prisma.workspace.deleteMany({ where: { id: workspaceId } });
      await prisma.user.deleteMany({ where: { id: { in: userIds } } });
      await disconnectDatabase();
    }
  },
);
