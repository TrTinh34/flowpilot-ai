import { summarizeDashboard } from '../domain/dashboard-metrics.js';
import type { DashboardReaderPort } from './ports/dashboard.port.js';

interface ProjectAccessPort {
  findProjectAccess(projectId: string, actorId: string): Promise<{ canRead: boolean } | null>;
}

export class GetProjectDashboard {
  constructor(
    private readonly access: ProjectAccessPort,
    private readonly dashboard: DashboardReaderPort,
    private readonly now: () => Date,
  ) {}

  async execute(projectId: string, actorId: string) {
    const access = await this.access.findProjectAccess(projectId, actorId);
    if (!access) return { kind: 'not-found' } as const;
    if (!access.canRead) return { kind: 'forbidden' } as const;
    const now = this.now();
    const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const counts = await this.dashboard.readCounts(projectId, today);
    return { kind: 'success', data: summarizeDashboard(counts) } as const;
  }
}
