import type { PrismaClient } from '../../../generated/prisma/client.js';
import type { DashboardReaderPort } from '../application/ports/dashboard.port.js';
import type { DashboardCounts } from '../domain/dashboard-metrics.js';

export class PrismaDashboardRepository implements DashboardReaderPort {
  constructor(private readonly db: PrismaClient) {}

  async readCounts(projectId: string, today: Date): Promise<DashboardCounts> {
    const day = today.toISOString().slice(0, 10);
    const rows = await this.db.$queryRaw<
      Array<{
        status: keyof DashboardCounts['byStatus'];
        priority: keyof DashboardCounts['byPriority'];
        total: number;
        overdue: number;
        dueSoon: number;
      }>
    >`
      SELECT status, priority, count(*)::int AS total,
        count(*) FILTER (WHERE status <> 'DONE' AND due_date < ${day}::date)::int AS overdue,
        count(*) FILTER (WHERE status <> 'DONE' AND due_date >= ${day}::date
          AND due_date < ${day}::date + 7)::int AS "dueSoon"
      FROM tasks
      WHERE project_id = ${projectId}::uuid
      GROUP BY status, priority
    `;

    const counts: DashboardCounts = {
      byStatus: { TODO: 0, IN_PROGRESS: 0, IN_REVIEW: 0, DONE: 0 },
      byPriority: { LOW: 0, MEDIUM: 0, HIGH: 0, URGENT: 0 },
      overdue: 0,
      dueSoon: 0,
    };

    for (const row of rows) {
      counts.byStatus[row.status] += row.total;
      counts.byPriority[row.priority] += row.total;
      counts.overdue += row.overdue;
      counts.dueSoon += row.dueSoon;
    }
    return counts;
  }
}
