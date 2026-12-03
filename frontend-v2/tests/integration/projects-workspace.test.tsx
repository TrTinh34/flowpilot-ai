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

vi.mock('@/features/workspace/api/workspace.api');
vi.mock('@/features/project/api/project.api');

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

describe('Projects Directory & Create Project (V2-S2-04)', () => {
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
    vi.mocked(workspaceApi.listWorkspaces).mockResolvedValue({
      data: [{ id: 'ws-1', name: 'Northstar Labs', role: 'OWNER' }],
      page: 0,
      size: 20,
    });
    vi.mocked(workspaceApi.listWorkspaceMembers).mockResolvedValue({
      workspace: { id: 'ws-1', name: 'Northstar Labs', role: 'OWNER' },
      data: [{ userId: 'u1', role: 'OWNER', user: { displayName: 'Elena Rostova' } }],
    });
  });

  it('shows empty state and creates a project', async () => {
    const user = userEvent.setup();
    vi.mocked(projectApi.listProjects).mockResolvedValue({ data: [], page: 0, size: 20 });
    vi.mocked(projectApi.createProject).mockResolvedValue({
      id: 'p-new',
      workspaceId: 'ws-1',
      name: 'Mobile Checkout V2',
      status: 'ACTIVE',
    });

    renderRoute('/workspaces/ws-1/projects');

    expect(await screen.findByText('No projects yet')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Create Project' }));

    const nameInput = await screen.findByPlaceholderText('e.g., Q4 Platform Migration');
    await user.type(nameInput, 'Mobile Checkout V2');
    const buttons = screen.getAllByRole('button', { name: 'Create Project' });
    await user.click(buttons[buttons.length - 1]);

    await waitFor(() => {
      expect(projectApi.createProject).toHaveBeenCalledWith('ws-1', {
        name: 'Mobile Checkout V2',
        managerId: 'u1',
      });
    });
  });

  it('shows ErrorState when projects API fails', async () => {
    vi.mocked(projectApi.listProjects).mockRejectedValue(new Error('Server unavailable'));

    renderRoute('/workspaces/ws-1/projects');

    expect(await screen.findByText('Unable to load projects')).toBeInTheDocument();
    expect(screen.getByText('Server unavailable')).toBeInTheDocument();
  });
});
