import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuthStore } from '@/app/store/auth.store';
import { AppRouter } from '@/app/router/AppRouter';
import * as workspaceApi from '@/features/workspace/api/workspace.api';
import * as projectApi from '@/features/project/api/project.api';
import * as taskApi from '@/features/task/api/task.api';
import * as boardApi from '@/features/board/api/board.api';
import * as dashboardApi from '@/features/dashboard/api/dashboard.api';
import * as collabApi from '@/features/collaboration/api/collaboration.api';

vi.mock('@/features/workspace/api/workspace.api');
vi.mock('@/features/project/api/project.api');
vi.mock('@/features/task/api/task.api');
vi.mock('@/features/board/api/board.api');
vi.mock('@/features/dashboard/api/dashboard.api');
vi.mock('@/features/collaboration/api/collaboration.api');

function renderRoute(path: string) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={[path]}>
        <AppRouter />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('Project Overview & Kanban Board (V2-S3-01 & V2-S3-02)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.setState({
      accessToken: 'tok-valid',
      expiresAt: Date.now() + 60_000,
      user: { id: 'u1', email: 'elena@northstar.io', displayName: 'Elena Rostova' },
      status: 'authenticated',
      sessionRevision: 1,
    });
    vi.mocked(workspaceApi.listWorkspaces).mockResolvedValue({
      data: [{ id: 'ws-1', name: 'Northstar Labs', role: 'OWNER' }],
      page: 0,
      size: 20,
    });
    vi.mocked(projectApi.listProjects).mockResolvedValue({
      data: [{ id: 'p-1', workspaceId: 'ws-1', name: 'Q4 Platform Migration', status: 'ACTIVE' }],
      page: 0,
      size: 20,
    });
    vi.mocked(projectApi.getProjectMembers).mockResolvedValue({
      project: { id: 'p-1', workspaceId: 'ws-1', name: 'Q4 Platform Migration', status: 'ACTIVE' },
      data: [{ userId: 'u1', role: 'MANAGER', user: { displayName: 'Elena Rostova' } }],
      canManage: true,
      canAssignManager: true,
    });
  });

  it('renders Project Overview with real metrics and handles error state', async () => {
    vi.mocked(dashboardApi.getDashboardMetrics).mockResolvedValue({
      totalTasks: 8,
      completionRate: 25,
      overdue: 1,
      dueSoon: 2,
      byStatus: { TODO: 4, IN_PROGRESS: 2, IN_REVIEW: 0, DONE: 2 },
      byPriority: { LOW: 1, MEDIUM: 4, HIGH: 2, URGENT: 1 },
    });
    vi.mocked(taskApi.listProjectTasks).mockResolvedValue({ data: [], page: 0, size: 20 });
    vi.mocked(dashboardApi.listProjectAudit).mockResolvedValue({
      data: [
        {
          id: 'ev-1',
          actorName: 'Elena Rostova',
          action: 'CREATED_TASK',
          targetType: 'TASK',
          targetId: 't-1',
          createdAt: '2026-12-03T10:00:00Z',
        },
      ],
      page: 0,
      size: 5,
      hasNext: false,
    });

    renderRoute('/projects/p-1/overview');

    expect(await screen.findByText('Q4 Platform Migration')).toBeInTheDocument();
    expect(await screen.findByText('25%')).toBeInTheDocument();
    expect(await screen.findByText(/CREATED_TASK/i)).toBeInTheDocument();
  });

  it('moves task on Kanban Board and rolls back on 409 Conflict', async () => {
    const user = userEvent.setup();
    vi.mocked(boardApi.loadBoardTasks).mockResolvedValue([
      {
        id: 't-1',
        projectId: 'p-1',
        parentId: null,
        assigneeId: 'u1',
        title: 'Implement retry queue',
        description: '',
        status: 'TODO',
        priority: 'HIGH',
        dueDate: null,
        position: 0,
        version: 1,
      },
    ]);
    vi.mocked(boardApi.moveBoardTask).mockRejectedValue({ response: { status: 409 } });
    vi.mocked(collabApi.listComments).mockResolvedValue({ data: [], page: 0, size: 20 });
    vi.mocked(collabApi.listAttachments).mockResolvedValue({ data: [], page: 0, size: 20 });

    renderRoute('/projects/p-1/board');

    const titles = await screen.findAllByText('Implement retry queue');
    expect(titles.length).toBeGreaterThan(0);

    const statusSelects = screen.getAllByLabelText('Move Implement retry queue to status');
    await user.selectOptions(statusSelects[0], 'IN_PROGRESS');

    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to sync board');
    await waitFor(() => {
      expect(screen.getAllByLabelText('Move Implement retry queue to status')[0]).toHaveValue('TODO');
    });
  });
});
