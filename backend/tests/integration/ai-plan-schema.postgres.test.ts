import { randomUUID } from 'node:crypto';
import { Client } from 'pg';
import { expect, it } from 'vitest';
import { confirmTestDatabase } from '../helpers/test-db.helper.js';

it.skipIf(!process.env['TEST_DATABASE_URL'])(
  'stores AI plans and enforces project, requester, and confirmation constraints',
  async () => {
    await confirmTestDatabase();
    const db = new Client({ connectionString: process.env['DATABASE_URL'] });
    await db.connect();

    const projectId = randomUUID();
    const userId = randomUUID();
    const workspaceId = randomUUID();
    const planId = randomUUID();

    async function rejects(sql: string, params: unknown[], constraint: string) {
      await db.query('SAVEPOINT plan_probe');
      try {
        await expect(db.query(sql, params)).rejects.toMatchObject({ constraint });
      } finally {
        await db.query('ROLLBACK TO SAVEPOINT plan_probe');
        await db.query('RELEASE SAVEPOINT plan_probe');
      }
    }

    try {
      await db.query('BEGIN');
      await db.query("INSERT INTO workspaces (id,name,updated_at) VALUES ($1,'Fixture',now())", [
        workspaceId,
      ]);
      await db.query(
        "INSERT INTO projects (id,workspace_id,name,updated_at) VALUES ($1,$2,'Fixture',now())",
        [projectId, workspaceId],
      );
      await db.query(
        "INSERT INTO users (id,email,display_name,password_hash,updated_at) VALUES ($1,$2,'Fixture','fixture',now())",
        [userId, `${userId}@example.test`],
      );
      const insert = `INSERT INTO ai_plans (id,project_id,requested_by,brief,updated_at)
        VALUES ($1,$2,$3,$4,now()) RETURNING status, attempts, draft, result_ids, lease_until, error_code`;
      const result = await db.query(insert, [planId, projectId, userId, 'Plan a release']);
      expect(result.rows).toEqual([
        {
          status: 'PENDING',
          attempts: 0,
          draft: null,
          result_ids: null,
          lease_until: null,
          error_code: null,
        },
      ]);
      await rejects(
        insert,
        [randomUUID(), randomUUID(), userId, 'Brief'],
        'ai_plans_project_id_fkey',
      );
      await rejects(
        insert,
        [randomUUID(), projectId, randomUUID(), 'Brief'],
        'ai_plans_requested_by_fkey',
      );
      await rejects(insert, [randomUUID(), projectId, userId, ' \t\n'], 'ai_plans_brief_not_blank');
      await rejects(
        'UPDATE ai_plans SET attempts = -1 WHERE id = $1',
        [planId],
        'ai_plans_attempts_non_negative',
      );
      await rejects(
        "UPDATE ai_plans SET status = 'CONFIRMED' WHERE id = $1",
        [planId],
        'ai_plans_confirmed_results',
      );
      await rejects(
        "UPDATE ai_plans SET result_ids = '[]' WHERE id = $1",
        [planId],
        'ai_plans_confirmed_results',
      );
      await rejects(
        "UPDATE ai_plans SET status = 'CONFIRMED', result_ids = 'null' WHERE id = $1",
        [planId],
        'ai_plans_confirmed_results',
      );

      const lease = await db.query(
        "UPDATE ai_plans SET status = 'GENERATING', attempts = attempts + 1, lease_until = now() WHERE id = $1 RETURNING status, attempts, lease_until",
        [planId],
      );
      expect(lease.rows).toEqual([
        { status: 'GENERATING', attempts: 1, lease_until: expect.any(Date) },
      ]);
      const resultIds = [randomUUID()];
      const confirmed = await db.query(
        "UPDATE ai_plans SET status = 'CONFIRMED', result_ids = $2, lease_until = NULL WHERE id = $1 RETURNING result_ids",
        [planId, JSON.stringify(resultIds)],
      );
      expect(confirmed.rows).toEqual([{ result_ids: resultIds }]);
      expect(
        (await db.query('SELECT id FROM tasks WHERE project_id = $1', [projectId])).rows,
      ).toEqual([]);
    } finally {
      await db.query('ROLLBACK');
      await db.end();
    }
  },
);
