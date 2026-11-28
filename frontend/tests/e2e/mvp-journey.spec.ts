import { randomBytes, randomUUID } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { expect, test, type Page } from '@playwright/test';

const dirname = path.dirname(fileURLToPath(import.meta.url));
const backendDir = path.resolve(dirname, '../../../backend');

function resolveTestDatabaseUrl(): string {
  if (process.env.TEST_DATABASE_URL?.trim()) {
    return process.env.TEST_DATABASE_URL.trim();
  }
  const envTestPath = path.join(backendDir, '.env.test');
  if (existsSync(envTestPath)) {
    for (const line of readFileSync(envTestPath, 'utf8').split(/\r?\n/)) {
      const match = /^TEST_DATABASE_URL=(.+)$/.exec(line.trim());
      if (match?.[1]) {
        return match[1].trim();
      }
    }
  }
  throw new Error('TEST_DATABASE_URL is required for E2E cleanup.');
}

function observePageErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (
      msg.type() === 'error' &&
      !(msg.location().url?.endsWith('/auth/refresh') && msg.text().includes('401'))
    ) {
      errors.push(`console.error: ${msg.text()}`);
    }
  });
  return errors;
}

async function assertNoHorizontalOverflow(page: Page, width: number) {
  await page.setViewportSize({ width, height: 960 });
  const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(scrollWidth).toBeLessThanOrEqual(width);
}

async function registerAndLogin(
  page: Page,
  user: { displayName: string; email: string; password: string },
) {
  await page.goto('/register');
  await page.getByLabel('Display name').fill(user.displayName);
  await page.getByLabel('Email address').fill(user.email);
  await page.locator('#reg-password').fill(user.password);
  await page.locator('#confirmPassword').fill(user.password);
  await page.getByRole('button', { name: 'Create Account' }).click();
  await expect(page.getByRole('heading', { name: 'Account created' })).toBeVisible();

  await page.getByRole('link', { name: 'Sign In' }).click();
  await page.locator('#email').fill(user.email);
  await page.locator('#password').fill(user.password);
  await page.getByRole('button', { name: 'Sign In' }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
}

async function cleanupFixtures(emails: string[]) {
  const testDbUrl = resolveTestDatabaseUrl();
  process.env.DATABASE_URL = testDbUrl;
  process.env.NODE_ENV = 'test';
  process.env.JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || randomBytes(32).toString('hex');

  const prismaModPath = pathToFileURL(path.join(backendDir, 'dist/config/prisma.js')).href;
  const { prisma, disconnectDatabase } = (await import(prismaModPath)) as {
    prisma: {
      user: {
        findMany: (args: unknown) => Promise<Array<{ id: string }>>;
        deleteMany: (args: unknown) => Promise<unknown>;
      };
      workspace: {
        findMany: (args: unknown) => Promise<Array<{ id: string }>>;
        deleteMany: (args: unknown) => Promise<unknown>;
      };
      project: {
        findMany: (args: unknown) => Promise<Array<{ id: string }>>;
        deleteMany: (args: unknown) => Promise<unknown>;
      };
      notification: { deleteMany: (args: unknown) => Promise<unknown> };
      outboxEvent: { deleteMany: (args: unknown) => Promise<unknown> };
      auditLog: { deleteMany: (args: unknown) => Promise<unknown> };
      comment: { deleteMany: (args: unknown) => Promise<unknown> };
      attachment: { deleteMany: (args: unknown) => Promise<unknown> };
      aiPlan: { deleteMany: (args: unknown) => Promise<unknown> };
      task: { deleteMany: (args: unknown) => Promise<unknown> };
      projectMember: { deleteMany: (args: unknown) => Promise<unknown> };
      invitation: { deleteMany: (args: unknown) => Promise<unknown> };
      workspaceMember: { deleteMany: (args: unknown) => Promise<unknown> };
      refreshToken: { deleteMany: (args: unknown) => Promise<unknown> };
    };
    disconnectDatabase: () => Promise<void>;
  };

  try {
    const users = await prisma.user.findMany({
      where: { email: { in: emails } },
      select: { id: true },
    });
    const userIds = users.map((u) => u.id);
    if (userIds.length === 0) return;

    const workspaces = await prisma.workspace.findMany({
      where: { members: { some: { userId: { in: userIds } } } },
      select: { id: true },
    });
    const workspaceIds = workspaces.map((w) => w.id);

    if (workspaceIds.length > 0) {
      const projects = await prisma.project.findMany({
        where: { workspaceId: { in: workspaceIds } },
        select: { id: true },
      });
      const projectIds = projects.map((p) => p.id);

      await prisma.notification.deleteMany({ where: { projectId: { in: projectIds } } });
      await prisma.notification.deleteMany({ where: { userId: { in: userIds } } });
      for (const pid of projectIds) {
        await prisma.outboxEvent.deleteMany({
          where: { payload: { path: ['projectId'], equals: pid } },
        });
      }
      await prisma.auditLog.deleteMany({ where: { workspaceId: { in: workspaceIds } } });
      await prisma.comment.deleteMany({
        where: { task: { project: { workspaceId: { in: workspaceIds } } } },
      });
      await prisma.attachment.deleteMany({
        where: { task: { project: { workspaceId: { in: workspaceIds } } } },
      });
      await prisma.aiPlan.deleteMany({
        where: { project: { workspaceId: { in: workspaceIds } } },
      });
      await prisma.task.deleteMany({
        where: { project: { workspaceId: { in: workspaceIds } } },
      });
      await prisma.projectMember.deleteMany({
        where: { project: { workspaceId: { in: workspaceIds } } },
      });
      await prisma.project.deleteMany({ where: { workspaceId: { in: workspaceIds } } });
      await prisma.invitation.deleteMany({ where: { workspaceId: { in: workspaceIds } } });
      await prisma.workspaceMember.deleteMany({ where: { workspaceId: { in: workspaceIds } } });
      await prisma.workspace.deleteMany({ where: { id: { in: workspaceIds } } });
    }

    await prisma.notification.deleteMany({ where: { userId: { in: userIds } } });
    await prisma.refreshToken.deleteMany({ where: { userId: { in: userIds } } });
    await prisma.user.deleteMany({ where: { id: { in: userIds } } });
  } finally {
    await disconnectDatabase();
  }
}

test('TC-E2E-01: Owner invites Member, creates Project & AI Plan, Member moves task & mentions Owner, live Notification & Dashboard update', async ({
  browser,
}) => {
  const runId = randomUUID().slice(0, 8);
  const password = `Pass-${randomBytes(8).toString('hex')}`;
  const owner = {
    displayName: `E2E Owner ${runId}`,
    email: `e2e-owner-${runId}@example.test`,
    password,
  };
  const member = {
    displayName: `E2E Member ${runId}`,
    email: `e2e-member-${runId}@example.test`,
    password,
  };

  const ownerContext = await browser.newContext({ viewport: { width: 1440, height: 960 } });
  const memberContext = await browser.newContext({ viewport: { width: 1440, height: 960 } });
  const ownerPage = await ownerContext.newPage();
  const memberPage = await memberContext.newPage();
  const ownerErrors = observePageErrors(ownerPage);
  const memberErrors = observePageErrors(memberPage);

  try {
    await test.step('Register and login owner and member', async () => {
      await registerAndLogin(ownerPage, owner);
      await registerAndLogin(memberPage, member);
    });

    const invitationHref =
      await test.step('Owner creates workspace and invites member', async () => {
        await ownerPage.goto('/workspaces');
        await ownerPage.getByRole('button', { name: 'Create workspace' }).click();
        const createWsDialog = ownerPage.getByRole('dialog');
        await createWsDialog.getByLabel('Workspace name').fill(`E2E Studio ${runId}`);
        await createWsDialog.getByRole('button', { name: 'Create workspace' }).click();
        await expect(ownerPage.getByText(owner.displayName)).toBeVisible();

        await ownerPage.getByRole('button', { name: 'Invite member' }).click();
        const inviteDialog = ownerPage.getByRole('dialog');
        await inviteDialog.getByLabel('Invite email').fill(member.email);
        await inviteDialog.getByRole('button', { name: 'Send invitation' }).click();

        const inviteLink = ownerPage.getByRole('link', { name: /local invitation link/i });
        await expect(inviteLink).toBeVisible();
        const href = await inviteLink.getAttribute('href');
        expect(href).toBeTruthy();
        return href!;
      });

    await test.step('Member accepts invitation', async () => {
      await memberPage.goto(invitationHref);
      await memberPage.getByRole('button', { name: 'Accept invitation' }).click();
      await expect(memberPage).toHaveURL(/\/workspaces\?workspace=/);
      await expect(memberPage.getByText(owner.displayName)).toBeVisible();
    });

    await test.step('Owner creates project and adds member', async () => {
      await ownerPage.getByRole('link', { name: 'Projects', exact: true }).click();
      await ownerPage.getByRole('button', { name: 'Create project' }).click();
      const createProjDialog = ownerPage.getByRole('dialog');
      await createProjDialog.getByLabel('Project name').fill(`Release Project ${runId}`);
      await createProjDialog
        .getByLabel('Project manager')
        .selectOption({ label: owner.displayName });
      await createProjDialog.getByRole('button', { name: 'Create project' }).click();

      await expect(ownerPage).toHaveURL(/\/projects\/[^/]+$/);
      await expect(ownerPage.getByRole('heading', { name: 'Project members' })).toBeVisible();
      await ownerPage.getByLabel('Workspace member').selectOption({ label: member.displayName });
      await ownerPage.getByRole('button', { name: 'Add member' }).click();
      await expect(
        ownerPage
          .locator('section')
          .filter({ hasText: 'Project members' })
          .getByRole('list')
          .getByText(member.displayName),
      ).toBeVisible();
    });

    const taskTitle = `E2E Verified Task ${runId}`;
    const projectId =
      await test.step('Owner generates AI plan, confirms, and assigns member', async () => {
        await ownerPage.goto('/ai/planner');
        await ownerPage
          .locator('section[aria-label="Brief input"] textarea')
          .fill('Plan the release verification task for Sprint 11.');
        await ownerPage.getByRole('button', { name: 'Generate Plan' }).click();
        await expect(ownerPage.getByRole('heading', { name: 'Review & edit' })).toBeVisible();

        await ownerPage.locator('input[name="tasks.0.title"]').fill(taskTitle);
        await ownerPage.getByRole('button', { name: 'Confirm Plan' }).click();
        await ownerPage.getByRole('dialog').getByRole('button', { name: 'Create tasks' }).click();
        await expect(ownerPage.getByRole('heading', { name: 'Plan confirmed' })).toBeVisible();

        await ownerPage.getByRole('link', { name: 'View project tasks' }).click();
        const projectTasksUrl = ownerPage.url();
        const projectMatch = /\/projects\/([^/]+)\/tasks/.exec(projectTasksUrl);
        expect(projectMatch?.[1]).toBeTruthy();

        await ownerPage.getByRole('link', { name: taskTitle, exact: true }).click();
        await ownerPage.getByLabel('Assignee').selectOption({ label: member.displayName });
        await ownerPage.getByRole('button', { name: 'Save task' }).click();
        await expect(
          ownerPage.getByLabel('Task metadata').getByText(member.displayName),
        ).toBeVisible();
        return projectMatch![1];
      });

    await test.step('Member checks My Tasks, moves task on Kanban, and mentions Owner', async () => {
      await memberPage.goto('/my-tasks');
      await expect(memberPage.getByRole('link', { name: taskTitle, exact: true })).toBeVisible();

      await memberPage.goto(`/projects/${projectId}/board`);
      await memberPage.getByLabel(`Move ${taskTitle} to column`).selectOption('DONE');
      const doneRegion = memberPage.getByRole('region', { name: 'Done' });
      await expect(doneRegion.getByRole('link', { name: taskTitle, exact: true })).toBeVisible();

      await doneRegion.getByRole('link', { name: taskTitle, exact: true }).click();
      await memberPage.getByRole('tab', { name: 'Comments' }).click();
      await memberPage.getByLabel('Add a comment').fill('Completed verification for release.');
      await memberPage.getByText('Mention project members').click();
      await memberPage.getByRole('checkbox', { name: owner.displayName }).check();
      await memberPage.getByRole('button', { name: 'Post comment' }).click();
      await expect(memberPage.getByText('Comment posted.')).toBeVisible();
    });

    await test.step('Owner receives real-time notification and marks all read', async () => {
      const unreadBell = ownerPage.getByRole('button', { name: /Notifications, \d+ unread/ });
      await expect(unreadBell).toBeVisible({ timeout: 20_000 });
      await unreadBell.click();
      await expect(ownerPage.getByText(/mentioned you in/i)).toBeVisible();
      await ownerPage.getByRole('button', { name: 'Mark all read' }).click();
      await expect(
        ownerPage.getByRole('button', { name: 'Notifications', exact: true }),
      ).toBeVisible();
    });

    await test.step('Owner verifies Dashboard metrics, Audit timeline, and responsive layout', async () => {
      await ownerPage.goto('/dashboard');
      const overview = ownerPage.getByRole('region', { name: 'Project overview' });
      await expect(overview.getByText('100% completed')).toBeVisible();
      await expect(
        overview.getByText(/Created task|Moved task|Updated task/).first(),
      ).toBeVisible();

      await assertNoHorizontalOverflow(ownerPage, 1440);
      await assertNoHorizontalOverflow(ownerPage, 360);
      await assertNoHorizontalOverflow(memberPage, 1440);
      await assertNoHorizontalOverflow(memberPage, 360);

      expect(ownerErrors).toEqual([]);
      expect(memberErrors).toEqual([]);
    });
  } finally {
    await ownerContext.close();
    await memberContext.close();
    await cleanupFixtures([owner.email, member.email]);
  }
});
