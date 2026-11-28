import type { DashboardCounts } from '../../domain/dashboard-metrics.js';

export interface DashboardReaderPort {
  readCounts(projectId: string, today: Date): Promise<DashboardCounts>;
}
