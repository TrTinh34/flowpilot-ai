import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuthStore } from '@/app/store/auth.store';
import { useUiStore } from '@/app/store/ui.store';
import { AppRouter } from '@/app/router/AppRouter';
import * as workspaceApi from '@/features/workspace/api/workspace.api';
import * as projectApi from '@/features/project/api/project.api';
import * as taskApi from '@/features/task/api/task.api';
import * as dashboardApi from '@/features/dashboard/api/dashboard.api';

vi.mock('@/features/workspace/api/workspace.api');
vi.mock('@/features/project/api/project.api');
vi.mock('@/features/task/api/task.api');
vi.mock('@/features/dashboard/api/dashboard.api');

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

describe('Dashboard & My Tasks (V2-S2-02 & V2-S2-03)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useUiStore.setState({ activeWorkspaceId: 'ws-1', commandPaletteOpen: false, mobileNavOpen: false });
    useAuthStore.setState({
      accessToken: 'tok-valid',
      expiresAt: Date.now() + 60_000,
      user: { id: 'u1', email: 'elena@northstar.io', displayName: 'Elena Rostova' },
      status: 'authenticated',
      sessionRevision: 1,
    });
  });

  it('renders Dashboard with workspaces, projects, metrics, and my tasks', async () => {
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
    vi.mocked(taskApi.listMyTasks).mockResolvedValue({
      data: [
        {
          id: 't-1',
          projectId: 'p-1',
          parentId: null,
          assigneeId: 'u1',
          title: 'Configure OAuth2 refresh',
          description: '',
          status: 'IN_PROGRESS',
          priority: 'HIGH',
          dueDate: '2026-12-10T00:00:00Z',
          position: 0,
          version: 1,
        },
      ],
      page: 0,
      size: 20,
    });
    vi.mocked(dashboardApi.getDashboardMetrics).mockResolvedValue({
      totalTasks: 12,
      completionRate: 50,
      overdue: 1,
      dueSoon: 3,
      byStatus: { TODO: 3, IN_PROGRESS: 3, IN_REVIEW: 0, DONE: 6 },
      byPriority: { LOW: 2, MEDIUM: 5, HIGH: 4, URGENT: 1 },
    });
    vi.mocked(dashboardApi.listProjectAudit).mockResolvedValue({
      data: [],
      page: 0,
      size: 5,
      hasNext: false,
    });

    renderRoute('/dashboard');

    expect(await screen.findByText(/Elena\./)).toBeInTheDocument();
    expect(await screen.findByText('Configure OAuth2 refresh')).toBeInTheDocument();
    expect(await screen.findByText('Q4 Platform Migration')).toBeInTheDocument();
    expect(await screen.findByText('50%')).toBeInTheDocument();
  });

  it('filters My Tasks by status chip and handles empty filter state', async () => {
    const user = userEvent.setup();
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
    vi.mocked(taskApi.listMyTasks).mockResolvedValue({
      data: [
        {
          id: 't-1',
          projectId: 'p-1',
          parentId: null,
          assigneeId: 'u1',
          title: 'Audit pooling',
          description: '',
          status: 'TODO',
          priority: 'MEDIUM',
          dueDate: null,
          position: 0,
          version: 1,
        },
      ],
      page: 0,
      size: 20,
    });

    renderRoute('/my-tasks');

    expect(await screen.findByText('Audit pooling')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /In Progress/i }));

    await waitFor(() => {
      expect(screen.getByText('No matching tasks')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: 'Clear All Filters' }));
    expect(screen.getByText('Audit pooling')).toBeInTheDocument();
  });
});
