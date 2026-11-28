import { apiClient } from '@/services/api-client';
import type { AuditPage, DashboardMetrics } from '../types/dashboard.types';

export const projectOverviewKey = (revision: number, projectId: string) =>
  ['project-overview', revision, projectId] as const;

export async function getDashboardMetrics(projectId: string, signal?: AbortSignal) {
  const { data } = await apiClient.get<DashboardMetrics>(`/projects/${projectId}/dashboard`, {
    signal,
  });
  return data;
}

export async function listProjectAudit(projectId: string, page: number, signal?: AbortSignal) {
  const { data } = await apiClient.get<AuditPage>(`/projects/${projectId}/audit`, {
    params: { page, size: 20 },
    signal,
  });
  return data;
}
