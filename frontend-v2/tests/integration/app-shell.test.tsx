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
import * as boardApi from '@/features/board/api/board.api';

vi.mock('@/features/workspace/api/workspace.api');
vi.mock('@/features/project/api/project.api');
vi.mock('@/features/board/api/board.api');

function renderWithRouter(initialPath: string) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={[initialPath]}>
        <AppRouter />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('AppShellLayout, ProtectedRoute & CommandPalette (V2-S1-04)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useUiStore.setState({
      activeWorkspaceId: null,
      commandPaletteOpen: false,
      mobileNavOpen: false,
    });
  });

  it('redirects unauthenticated users from /dashboard to /login', () => {
    useAuthStore.setState({
      accessToken: null,
      expiresAt: null,
      user: null,
      status: 'unauthenticated',
      sessionRevision: 1,
    });
    renderWithRouter('/dashboard');
    expect(screen.getByRole('heading', { name: 'Sign in to FlowPilot AI' })).toBeInTheDocument();
  });

  it('renders Top Command Bar, Workspace Switcher, Project Sub-bar, and Command Palette', async () => {
    const user = userEvent.setup();
    vi.mocked(workspaceApi.listWorkspaces).mockResolvedValue({
      data: [{ id: 'ws-1', name: 'Northstar Labs', role: 'OWNER' }],
      page: 0,
      size: 20,
    });
    vi.mocked(projectApi.listProjects).mockResolvedValue({
      data: [{ id: 'proj-1', workspaceId: 'ws-1', name: 'Q4 Platform Migration', status: 'ACTIVE' }],
      page: 0,
      size: 20,
    });
    vi.mocked(projectApi.getProjectMembers).mockResolvedValue({
      project: { id: 'proj-1', workspaceId: 'ws-1', name: 'Q4 Platform Migration', status: 'ACTIVE' },
      data: [],
      canManage: true,
      canAssignManager: true,
    });
    vi.mocked(boardApi.loadBoardTasks).mockResolvedValue([]);

    useAuthStore.setState({
      accessToken: 'tok-valid',
      expiresAt: Date.now() + 60_000,
      user: { id: 'u1', email: 'elena@northstar.io', displayName: 'Elena Rostova' },
      status: 'authenticated',
      sessionRevision: 1,
    });

    renderWithRouter('/projects/proj-1/board');

    expect(await screen.findByText('Northstar Labs')).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Primary navigation' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Project navigation' })).toBeInTheDocument();

    // Open Command Palette via button and navigate to My Tasks
    await user.click(screen.getByRole('button', { name: 'Open quick navigation' }));
    const searchBox = screen.getByLabelText('Search routes and accessible projects');
    expect(searchBox).toBeInTheDocument();

    await user.type(searchBox, 'Q4 Platform');
    await waitFor(() => {
      expect(screen.getByText('Project: Q4 Platform Migration')).toBeInTheDocument();
    });

    await user.keyboard('{Escape}');
    expect(screen.queryByLabelText('Search routes and accessible projects')).not.toBeInTheDocument();
  });

  it('handles workspace API error gracefully without crashing AppShell', async () => {
    vi.mocked(workspaceApi.listWorkspaces).mockRejectedValue(new Error('Network error'));
    useAuthStore.setState({
      accessToken: 'tok-valid',
      expiresAt: Date.now() + 60_000,
      user: { id: 'u1', email: 'elena@northstar.io', displayName: 'Elena Rostova' },
      status: 'authenticated',
      sessionRevision: 1,
    });

    renderWithRouter('/dashboard');
    expect(await screen.findByRole('heading', { name: /Elena\./ })).toBeInTheDocument();
  });
});
