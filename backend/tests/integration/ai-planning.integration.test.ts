import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { expect, it, vi } from 'vitest';
import { parseAiPlanOutput } from '../../src/modules/ai/application/ai-plan-output.validator.js';
import { AiProviderError } from '../../src/modules/ai/application/ports/ai-provider.port.js';
import type { AiProvider } from '../../src/modules/ai/index.js';
import { confirmTestDatabase } from '../helpers/test-db.helper.js';

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

it.skipIf(!process.env['TEST_DATABASE_URL'])(
  'enforces project permissions and generates drafts asynchronously with fenced leases',
  async () => {
    await confirmTestDatabase();
    const { prisma, disconnectDatabase } = await import('../../src/config/prisma.js');
    const { createApp } = await import('../../src/app.js');
    const { createAiPlanProcessor, createConfiguredAiPlanProcessor } =
      await import('../../src/modules/ai/index.js');
    const { accessTokenIssuer } = await import('../../src/modules/auth/index.js');
    const { createAiPlanWorker } = await import('../../src/jobs/ai-plan.worker.js');
    const app = createApp({ aiPlanningEnabled: true });
    const workspaceId = randomUUID();
    const userIds: string[] = [];
    const workerLogger = { error: vi.fn() };
    let worker: ReturnType<typeof createAiPlanWorker> | undefined;

    try {
      await prisma.workspace.create({ data: { id: workspaceId, name: 'AI fixture' } });
      const project = await prisma.project.create({ data: { workspaceId, name: 'AI fixture' } });
      const archived = await prisma.project.create({
        data: { workspaceId, name: 'Archived fixture', status: 'ARCHIVED' },
      });
      const actors = [
        { name: 'owner', workspace: 'OWNER', status: 202 },
        { name: 'admin', workspace: 'ADMIN', status: 202 },
        { name: 'manager', workspace: 'MEMBER', project: 'MANAGER', status: 202 },
        { name: 'member', workspace: 'MEMBER', project: 'MEMBER', status: 403 },
        { name: 'workspace member', workspace: 'MEMBER', status: 403 },
        { name: 'outsider', status: 404 },
      ] as const;
      const tokens = new Map<string, string>();
      for (const actor of actors) {
        const user = await prisma.user.create({
          data: {
            email: `${randomUUID()}@example.test`,
            displayName: actor.name,
            passwordHash: 'fixture',
          },
        });
        userIds.push(user.id);
        if ('workspace' in actor) {
          await prisma.workspaceMember.create({
            data: { workspaceId, userId: user.id, role: actor.workspace },
          });
        }
        if ('project' in actor) {
          await prisma.projectMember.create({
            data: { projectId: project.id, userId: user.id, role: actor.project },
          });
        }
        tokens.set(actor.name, await accessTokenIssuer.issueAccessToken(user.id));
      }

      const path = `/api/v1/projects/${project.id}/ai/plans`;
      const owner = tokens.get('owner')!;
      const send = (token: string, brief = 'Plan a release') =>
        request(app).post(path).auth(token, { type: 'bearer' }).send({ brief });
      const read = (planId: string, token: string) =>
        request(app).get(`/api/v1/ai/plans/${planId}`).auth(token, { type: 'bearer' });
      await request(app).post(path).send({ brief: 'Plan' }).expect(401);
      await send(owner, '  ').expect(400);
      await send(owner, 'a'.repeat(8001)).expect(400);
      await request(createApp())
        .post(path)
        .auth(owner, { type: 'bearer' })
        .send({ brief: 'Plan' })
        .expect(503);
      await request(app)
        .post(`/api/v1/projects/${archived.id}/ai/plans`)
        .auth(owner, { type: 'bearer' })
        .send({ brief: 'Plan' })
        .expect(409);

      const jobs: string[] = [];
      for (const actor of actors) {
        const token = tokens.get(actor.name)!;
        const reply = await send(token).expect(actor.status);
        if (actor.status === 202) {
          expect(reply.body).toEqual({ planId: expect.any(String), status: 'GENERATING' });
          jobs.push(reply.body.planId);
        }
      }

      for (const actor of actors) {
        const status = actor.status === 202 ? 200 : actor.status;
        await read(jobs[0], tokens.get(actor.name)!).expect(status);
      }
      const pending = await read(jobs[0], owner).expect(200);
      expect(pending.body).toEqual({
        planId: jobs[0],
        status: 'GENERATING',
        draft: null,
        errorCode: null,
        resultIds: null,
      });
      expect(await prisma.task.count({ where: { projectId: project.id } })).toBe(0);

      const fake = createConfiguredAiPlanProcessor(prisma, { AI_PROVIDER: 'fake' })!;
      worker = createAiPlanWorker(fake, workerLogger, 10);
      worker.start();
      await vi.waitFor(async () => {
        const rows = await prisma.aiPlan.findMany({ where: { id: { in: jobs } } });
        expect(rows.map(({ status }) => status)).toEqual(['READY', 'READY', 'READY']);
      });
      await worker.stop();
      const ready = await read(jobs[0], owner).expect(200);
      expect(ready.body).toMatchObject({
        status: 'READY',
        draft: { tasks: [{ title: 'Review project scope' }] },
      });
      expect(workerLogger.error).not.toHaveBeenCalled();

      const started = deferred<void>();
      const blocked = deferred<Awaited<ReturnType<AiProvider['generatePlan']>>>();
      const stale = createAiPlanProcessor(
        prisma,
        {
          generatePlan: () => {
            started.resolve();
            return blocked.promise;
          },
        },
        40_000,
      );
      const job = (await send(owner).expect(202)).body.planId as string;
      const inFlight = stale.execute();
      try {
        await Promise.race([
          started.promise,
          inFlight.then(() => {
            throw new Error('Job was not claimed');
          }),
        ]);
        await fake.execute();
        expect((await prisma.aiPlan.findUniqueOrThrow({ where: { id: job } })).attempts).toBe(1);
        await prisma.aiPlan.update({ where: { id: job }, data: { leaseUntil: new Date(0) } });
        await fake.execute();
      } finally {
        blocked.resolve({
          tasks: [
            {
              title: 'Stale output',
              description: '',
              priority: 'LOW',
              estimatedHours: 1,
              dueDate: null,
            },
          ],
        });
        await inFlight;
      }
      const recovered = await prisma.aiPlan.findUniqueOrThrow({ where: { id: job } });
      expect(recovered).toMatchObject({
        status: 'READY',
        attempts: 2,
        leaseUntil: null,
        draft: ready.body.draft,
      });
      const timeout = createAiPlanProcessor(
        prisma,
        {
          async generatePlan() {
            throw new AiProviderError('AI_TIMEOUT');
          },
        },
        40_000,
      );
      const timedOut = (await send(owner).expect(202)).body.planId as string;
      await timeout.execute();
      expect((await read(timedOut, owner).expect(200)).body).toEqual({
        planId: timedOut,
        status: 'FAILED',
        draft: null,
        errorCode: 'AI_TIMEOUT',
        resultIds: null,
      });

      const invalidOutput = createAiPlanProcessor(
        prisma,
        {
          async generatePlan() {
            return parseAiPlanOutput('{"tasks":');
          },
        },
        40_000,
      );
      const malformed = (await send(owner).expect(202)).body.planId as string;
      await invalidOutput.execute();
      expect((await read(malformed, owner).expect(200)).body).toEqual({
        planId: malformed,
        status: 'FAILED',
        draft: null,
        errorCode: 'AI_INVALID_OUTPUT',
        resultIds: null,
      });
      expect(await prisma.task.count({ where: { projectId: project.id } })).toBe(0);
    } finally {
      await worker?.stop();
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
