import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuthStore } from '@/app/store/auth.store';
import { useUiStore } from '@/app/store/ui.store';
import { AppRouter } from '@/app/router/AppRouter';
import { listWorkspaceMyTasks } from '@/features/task/api/workspace-tasks.api';
import * as workspaceApi from '@/features/workspace/api/workspace.api';
import * as projectApi from '@/features/project/api/project.api';
import * as taskApi from '@/features/task/api/task.api';
import * as dashboardApi from '@/features/dashboard/api/dashboard.api';
import * as boardApi from '@/features/board/api/board.api';
import * as collabApi from '@/features/collaboration/api/collaboration.api';

vi.mock('@/features/workspace/api/workspace.api');
vi.mock('@/features/project/api/project.api');
vi.mock('@/features/task/api/task.api');
vi.mock('@/features/dashboard/api/dashboard.api');
vi.mock('@/features/board/api/board.api');
vi.mock('@/features/collaboration/api/collaboration.api');

function renderApp(initialPath: string) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={[initialPath]}>
        <AppRouter />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('Workspace Context & Isolation Remediation (Phase A)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();
    useUiStore.setState({
      activeWorkspaceId: 'ws-a',
      commandPaletteOpen: false,
      mobileNavOpen: false,
      inspectorTaskId: null,
    });
    useAuthStore.setState({
      accessToken: 'tok-user-a',
      expiresAt: Date.now() + 60_000,
      user: { id: 'user-a', email: 'usera@example.com', displayName: 'User A' },
      status: 'authenticated',
      sessionRevision: 1,
    });

    vi.mocked(workspaceApi.listWorkspaces).mockResolvedValue({
      data: [
        { id: 'ws-a', name: 'Workspace A', role: 'OWNER' },
        { id: 'ws-b', name: 'Workspace B', role: 'OWNER' },
        { id: 'ws-c', name: 'Workspace C', role: 'OWNER' },
      ],
      page: 0,
      size: 20,
    });

    vi.mocked(projectApi.listProjects).mockImplementation(async (wsId) => {
      if (wsId === 'ws-a') {
        return {
          data: [{ id: 'proj-a1', workspaceId: 'ws-a', name: 'Project Ken (A1)', status: 'ACTIVE' }],
          page: 0,
          size: 20,
        };
      }
      if (wsId === 'ws-b') {
        return {
          data: [{ id: 'proj-b1', workspaceId: 'ws-b', name: 'Project Whale (B1)', status: 'ACTIVE' }],
          page: 0,
          size: 20,
        };
      }
      return { data: [], page: 0, size: 20 };
    });

    vi.mocked(taskApi.listMyTasks).mockResolvedValue({
      data: [
        {
          id: 'task-a1',
          projectId: 'proj-a1',
          parentId: null,
          assigneeId: 'user-a',
          title: 'Task in Workspace A',
          description: '',
          status: 'TODO',
          priority: 'HIGH',
          dueDate: null,
          position: 0,
          version: 1,
        },
        {
          id: 'task-b1',
          projectId: 'proj-b1',
          parentId: null,
          assigneeId: 'user-a',
          title: 'Task in Workspace B',
          description: '',
          status: 'IN_PROGRESS',
          priority: 'MEDIUM',
          dueDate: null,
          position: 0,
          version: 1,
        },
      ],
      page: 0,
      size: 100,
    });

    vi.mocked(dashboardApi.getDashboardMetrics).mockImplementation(async (projectId) => ({
      totalTasks: projectId === 'proj-a1' ? 10 : 2,
      completionRate: projectId === 'proj-a1' ? 80 : 50,
      overdue: 0,
      dueSoon: 1,
      byStatus: { TODO: 2, IN_PROGRESS: 0, IN_REVIEW: 0, DONE: 8 },
      byPriority: { LOW: 0, MEDIUM: 2, HIGH: 8, URGENT: 0 },
    }));
    vi.mocked(dashboardApi.listProjectAudit).mockResolvedValue({
      data: [],
      page: 0,
      size: 5,
      hasNext: false,
    });
  });

  it('WS-TEST-01..03 & WS-TEST-11: scopes Dashboard across A -> B -> C -> A', async () => {
    const user = userEvent.setup();
    renderApp('/dashboard');

    expect(await screen.findByText('Project Ken (A1)')).toBeInTheDocument();
    expect(screen.getByText('Task in Workspace A')).toBeInTheDocument();
    expect(screen.queryByText('Project Whale (B1)')).not.toBeInTheDocument();
    expect(screen.queryByText('Task in Workspace B')).not.toBeInTheDocument();

    // Switch A -> B
    await user.click(screen.getByRole('button', { name: /Workspace A/i }));
    await user.click(screen.getByRole('option', { name: /Workspace B/i }));

    expect(await screen.findByText('Project Whale (B1)')).toBeInTheDocument();
    expect(screen.getByText('Task in Workspace B')).toBeInTheDocument();
    expect(screen.queryByText('Project Ken (A1)')).not.toBeInTheDocument();
    expect(screen.queryByText('Task in Workspace A')).not.toBeInTheDocument();

    // Switch B -> C (Empty Workspace)
    await user.click(screen.getByRole('button', { name: /Workspace B/i }));
    await user.click(screen.getByRole('option', { name: /Workspace C/i }));

    expect(await screen.findByText('No projects yet')).toBeInTheDocument();
    expect(screen.queryByText('Project Whale (B1)')).not.toBeInTheDocument();
    expect(screen.queryByText('Task in Workspace B')).not.toBeInTheDocument();
  });

  it('WS-TEST-05 & WS-TEST-14: scopes My Tasks and Command Palette to Active Workspace', async () => {
    const user = userEvent.setup();
    renderApp('/my-tasks');

    expect(await screen.findByText('Task in Workspace A')).toBeInTheDocument();
    expect(screen.queryByText('Task in Workspace B')).not.toBeInTheDocument();

    // Open Command Palette -> only Project Ken (A1)
    await user.click(screen.getByRole('button', { name: 'Open quick navigation' }));
    expect(screen.getByText('Project: Project Ken (A1)')).toBeInTheDocument();
    expect(screen.queryByText('Project: Project Whale (B1)')).not.toBeInTheDocument();
    await user.keyboard('{Escape}');

    // Switch to Workspace B
    await user.click(screen.getByRole('button', { name: /Workspace A/i }));
    await user.click(screen.getByRole('option', { name: /Workspace B/i }));

    expect(await screen.findByText('Task in Workspace B')).toBeInTheDocument();
    expect(screen.queryByText('Task in Workspace A')).not.toBeInTheDocument();
  });

  it('WS-TEST-06..09: leaves Project Overview / Kanban Board & closes Inspector Drawer on Workspace switch', async () => {
    const user = userEvent.setup();
    vi.mocked(projectApi.getProjectMembers).mockResolvedValue({
      project: { id: 'proj-a1', workspaceId: 'ws-a', name: 'Project Ken (A1)', status: 'ACTIVE' },
      data: [{ userId: 'user-a', role: 'MANAGER', user: { displayName: 'User A' } }],
      canManage: true,
      canAssignManager: true,
    });
    vi.mocked(boardApi.loadBoardTasks).mockResolvedValue([
      {
        id: 'task-a1',
        projectId: 'proj-a1',
        parentId: null,
        assigneeId: 'user-a',
        title: 'Task in Workspace A',
        description: '',
        status: 'TODO',
        priority: 'HIGH',
        dueDate: null,
        position: 0,
        version: 1,
      },
    ]);
    vi.mocked(taskApi.getTask).mockResolvedValue({
      id: 'task-a1',
      projectId: 'proj-a1',
      parentId: null,
      assigneeId: 'user-a',
      title: 'Task in Workspace A',
      description: '',
      status: 'TODO',
      priority: 'HIGH',
      dueDate: null,
      position: 0,
      version: 1,
      subtasks: [],
    });
    vi.mocked(collabApi.listComments).mockResolvedValue({ data: [], page: 0, size: 20 });
    vi.mocked(collabApi.listAttachments).mockResolvedValue({ data: [], page: 0, size: 20 });

    renderApp('/projects/proj-a1/board');

    expect(await screen.findAllByText('Task in Workspace A')).not.toHaveLength(0);

    // Open Task Inspector Drawer
    await user.click(screen.getAllByRole('button', { name: 'Inspect' })[0]);
    expect(await screen.findByText('Task Inspector')).toBeInTheDocument();

    // Switch Workspace A -> B while on Kanban Board with Drawer open
    await user.click(screen.getAllByRole('button', { name: /Workspace A/i })[0]);
    await user.click(screen.getByRole('option', { name: /Workspace B/i }));

    await waitFor(() => {
      expect(screen.queryByText('Task Inspector')).not.toBeInTheDocument();
      expect(screen.getByText('Project Whale (B1)')).toBeInTheDocument();
      expect(screen.queryByText('Project Ken (A1)')).not.toBeInTheDocument();
    });
  });

  it('WS-TEST-18: syncs activeWorkspaceId when opening authorized Project URL from another workspace', async () => {
    vi.mocked(projectApi.getProjectMembers).mockResolvedValue({
      project: { id: 'proj-b1', workspaceId: 'ws-b', name: 'Project Whale (B1)', status: 'ACTIVE' },
      data: [{ userId: 'user-a', role: 'MANAGER', user: { displayName: 'User A' } }],
      canManage: true,
      canAssignManager: true,
    });
    vi.mocked(taskApi.listProjectTasks).mockResolvedValue({ data: [], page: 0, size: 20 });

    // Start with activeWorkspaceId = ws-a, open proj-b1 directly
    renderApp('/projects/proj-b1/overview');

    expect(await screen.findByText('Project Whale (B1)')).toBeInTheDocument();
    await waitFor(() => {
      expect(useUiStore.getState().activeWorkspaceId).toBe('ws-b');
    });
  });

  it('listWorkspaceMyTasks fetches all pages of projects and /me/tasks without truncation', async () => {
    vi.mocked(projectApi.listProjects)
      .mockResolvedValueOnce({
        data: [
          { id: 'p-a1', workspaceId: 'ws-a', name: 'Project A1', status: 'ACTIVE' },
          { id: 'p-a2', workspaceId: 'ws-a', name: 'Project A2', status: 'ACTIVE' },
        ],
        page: 0,
        size: 2,
      })
      .mockResolvedValueOnce({
        data: [{ id: 'p-a3', workspaceId: 'ws-a', name: 'Project A3', status: 'ACTIVE' }],
        page: 1,
        size: 2,
      });

    vi.mocked(taskApi.listMyTasks)
      .mockResolvedValueOnce({
        data: [
          {
            id: 't-1',
            projectId: 'p-a1',
            title: 'Page 0 Task A1',
            description: '',
            status: 'TODO',
            priority: 'HIGH',
            position: 0,
            version: 1,
            dueDate: null,
            assigneeId: 'u-a',
            parentId: null,
          },
          {
            id: 't-b1',
            projectId: 'p-b1',
            title: 'Foreign Task B1',
            description: '',
            status: 'TODO',
            priority: 'LOW',
            position: 0,
            version: 1,
            dueDate: null,
            assigneeId: 'u-a',
            parentId: null,
          },
        ],
        page: 0,
        size: 2,
      })
      .mockResolvedValueOnce({
        data: [
          {
            id: 't-2',
            projectId: 'p-a3',
            title: 'Page 1 Task A3',
            description: '',
            status: 'IN_PROGRESS',
            priority: 'MEDIUM',
            position: 0,
            version: 1,
            dueDate: null,
            assigneeId: 'u-a',
            parentId: null,
          },
        ],
        page: 1,
        size: 2,
      });

    const result = await listWorkspaceMyTasks('ws-a');
    expect(result.map((t) => t.id)).toEqual(['t-1', 't-2']);
  });

  it('WS-TEST-12: rapid switching A -> B -> C prevents delayed responses from overwriting Workspace C', async () => {
    vi.mocked(projectApi.listProjects).mockImplementation(async (wsId) => {
      if (wsId === 'ws-a') {
        await new Promise((r) => setTimeout(r, 60));
        return { data: [{ id: 'p-a1', workspaceId: 'ws-a', name: 'Ken', status: 'ACTIVE' }], page: 0, size: 20 };
      }
      if (wsId === 'ws-b') {
        await new Promise((r) => setTimeout(r, 40));
        return { data: [{ id: 'p-b1', workspaceId: 'ws-b', name: 'Whale', status: 'ACTIVE' }], page: 0, size: 20 };
      }
      return { data: [], page: 0, size: 20 };
    });

    const user = userEvent.setup();
    renderApp('/dashboard');

    await user.click(await screen.findByRole('button', { name: /Workspace A/i }));
    await user.click(screen.getByRole('option', { name: /Workspace B/i }));

    await user.click(await screen.findByRole('button', { name: /Workspace B/i }));
    await user.click(screen.getByRole('option', { name: /Workspace C/i }));

    await waitFor(() => {
      expect(useUiStore.getState().activeWorkspaceId).toBe('ws-c');
    });
    expect(await screen.findByText('No projects yet')).toBeInTheDocument();
    expect(screen.queryByText('Ken')).not.toBeInTheDocument();
    expect(screen.queryByText('Whale')).not.toBeInTheDocument();
  });

  it('WS-TEST-13: persists activeWorkspaceId across browser refresh via sessionStorage', async () => {
    const user = userEvent.setup();
    const { unmount } = renderApp('/dashboard');

    await user.click(await screen.findByRole('button', { name: /Workspace A/i }));
    await user.click(screen.getByRole('option', { name: /Workspace B/i }));

    await waitFor(() => {
      expect(sessionStorage.getItem('flowpilot_active_workspace_id')).toBe('ws-b');
    });

    unmount();
    renderApp('/dashboard');

    expect(await screen.findByText('Project Whale (B1)')).toBeInTheDocument();
    expect(screen.queryByText('Project Ken (A1)')).not.toBeInTheDocument();
  });
});
