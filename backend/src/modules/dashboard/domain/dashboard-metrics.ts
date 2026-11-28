export interface DashboardCounts {
  byStatus: Record<'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'DONE', number>;
  byPriority: Record<'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT', number>;
  overdue: number;
  dueSoon: number;
}

export function summarizeDashboard(counts: DashboardCounts) {
  const totalTasks = Object.values(counts.byStatus).reduce((total, count) => total + count, 0);
  return {
    ...counts,
    totalTasks,
    completionRate: totalTasks ? Math.round((counts.byStatus.DONE / totalTasks) * 100) : 0,
  };
}
