import { expect, it, vi } from 'vitest';
import { ListProjectAudit } from '../../src/modules/audit/application/list-project-audit.js';
import { GetProjectDashboard } from '../../src/modules/dashboard/application/get-project-dashboard.js';

it('checks dashboard access before aggregating and computes completion with a UTC date', async () => {
  const findProjectAccess = vi
    .fn()
    .mockResolvedValueOnce(null)
    .mockResolvedValueOnce({ canRead: false })
    .mockResolvedValueOnce({ canRead: true });
  const counts = {
    byStatus: { TODO: 1, IN_PROGRESS: 1, IN_REVIEW: 0, DONE: 1 },
    byPriority: { LOW: 0, MEDIUM: 0, HIGH: 3, URGENT: 0 },
    overdue: 1,
    dueSoon: 1,
  };
  const readCounts = vi.fn().mockResolvedValue(counts);
  const useCase = new GetProjectDashboard(
    { findProjectAccess },
    { readCounts },
    () => new Date('2026-11-28T20:00:00Z'),
  );
  await expect(useCase.execute('project', 'actor')).resolves.toEqual({ kind: 'not-found' });
  await expect(useCase.execute('project', 'actor')).resolves.toEqual({ kind: 'forbidden' });
  expect(readCounts).not.toHaveBeenCalled();
  await expect(useCase.execute('project', 'actor')).resolves.toEqual({
    kind: 'success',
    data: { ...counts, totalTasks: 3, completionRate: 33 },
  });
  expect(readCounts).toHaveBeenCalledWith('project', new Date('2026-11-28'));
});

it('checks audit access before forwarding pagination', async () => {
  const findProjectAccess = vi
    .fn()
    .mockResolvedValueOnce(null)
    .mockResolvedValueOnce({ workspaceId: 'workspace', canReadAudit: false })
    .mockResolvedValueOnce({ workspaceId: 'workspace', canReadAudit: true });
  const listByProject = vi.fn().mockResolvedValue({ items: [], hasNext: false });
  const useCase = new ListProjectAudit({ findProjectAccess, listByProject });
  await expect(useCase.execute('project', 'actor', 2, 10)).resolves.toEqual({ kind: 'not-found' });
  await expect(useCase.execute('project', 'actor', 2, 10)).resolves.toEqual({ kind: 'forbidden' });
  expect(listByProject).not.toHaveBeenCalled();
  await expect(useCase.execute('project', 'actor', 2, 10)).resolves.toEqual({
    kind: 'success',
    data: { data: [], page: 2, size: 10, hasNext: false },
  });
  expect(listByProject).toHaveBeenCalledWith('workspace', 'project', 2, 10);
});
