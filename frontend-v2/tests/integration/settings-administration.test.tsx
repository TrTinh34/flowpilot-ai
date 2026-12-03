import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuthStore } from '@/app/store/auth.store';
import { useUiStore } from '@/app/store/ui.store';
import { AppRouter } from '@/app/router/AppRouter';
import * as authApi from '@/features/auth/api/auth.api';
import * as workspaceApi from '@/features/workspace/api/workspace.api';
import * as projectApi from '@/features/project/api/project.api';
import * as notificationApi from '@/features/notification/api/notification.api';
import * as socketClient from '@/sockets/socket-client';

vi.mock('@/features/auth/api/auth.api');
vi.mock('@/features/workspace/api/workspace.api');
vi.mock('@/features/project/api/project.api');
vi.mock('@/features/notification/api/notification.api');
vi.mock('@/sockets/socket-client');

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

describe('Workspace Settings, Project Settings & User Profile (V2-S5-02..04)', () => {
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
      accessToken: 'tok-owner',
      expiresAt: Date.now() + 60_000,
      user: { id: 'u-1', email: 'owner@northstar.io', displayName: 'Elena Rostova' },
      status: 'authenticated',
      sessionRevision: 1,
    });

    vi.mocked(notificationApi.listNotifications).mockResolvedValue({
      data: [],
      page: 0,
      size: 20,
      unreadCount: 0,
    });
    vi.mocked(socketClient.resolveSocketUrl).mockReturnValue('http://localhost:3000');
    vi.mocked(socketClient.connectNotificationSocket).mockReturnValue(() => {});

    vi.mocked(workspaceApi.listWorkspaces).mockResolvedValue({
      data: [
        { id: 'ws-a', name: 'Workspace A', role: 'OWNER' },
        { id: 'ws-b', name: 'Workspace B', role: 'MEMBER' },
      ],
      page: 0,
      size: 20,
    });
    vi.mocked(projectApi.listProjects).mockResolvedValue({ data: [], page: 0, size: 20 });

    vi.mocked(workspaceApi.listWorkspaceMembers).mockImplementation(async (wsId) => {
      if (wsId === 'ws-a') {
        return {
          workspace: { id: 'ws-a', name: 'Workspace A', role: 'OWNER' },
          data: [
            { userId: 'u-1', role: 'OWNER', user: { displayName: 'Elena Rostova' } },
            { userId: 'u-2', role: 'ADMIN', user: { displayName: 'Maya Lin' } },
          ],
        };
      }
      return {
        workspace: { id: 'ws-b', name: 'Workspace B', role: 'MEMBER' },
        data: [
          { userId: 'u-9', role: 'OWNER', user: { displayName: 'Bob Owner' } },
          { userId: 'u-1', role: 'MEMBER', user: { displayName: 'Elena Rostova' } },
        ],
      };
    });
  });

  it('WorkspaceSettings: Owner invites, transfers ownership, switches to Member Restricted view, without Save Changes', async () => {
    vi.mocked(workspaceApi.sendInvitation).mockResolvedValue({
      previewUrl: 'http://localhost:5174/invitations/accept#token=abc',
    });
    vi.mocked(workspaceApi.transferWorkspace).mockResolvedValue();

    const user = userEvent.setup();
    renderApp('/workspaces');

    expect(await screen.findByText('Maya Lin')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Save Changes/i })).not.toBeInTheDocument();

    // Invite member
    await user.type(screen.getByPlaceholderText('colleague@northstar.io'), 'new@northstar.io');
    await user.click(screen.getByRole('button', { name: /^Invite$/i }));
    expect(await screen.findByText(/invitations\/accept#token=abc/i)).toBeInTheDocument();

    // Transfer ownership dialog
    await user.click(screen.getByRole('button', { name: /Transfer Ownership/i }));
    expect(screen.getByText(/What happens when you transfer ownership/i)).toBeInTheDocument();
    await user.click(screen.getByRole('checkbox'));
    const dialogSubmit = screen
      .getAllByRole('button', { name: /Transfer Ownership/i })
      .find((b) => b.getAttribute('type') === 'submit')!;
    await user.click(dialogSubmit);
    await waitFor(() => {
      expect(vi.mocked(workspaceApi.transferWorkspace)).toHaveBeenCalledWith('ws-a', 'u-2');
    });

    // Switch Workspace A -> B (Member Restricted)
    await user.click(screen.getByRole('button', { name: /Workspace A/i }));
    await user.click(screen.getByRole('option', { name: /Workspace B/i }));

    expect(await screen.findByText(/Member access \(Restricted\)/i)).toBeInTheDocument();
    expect(screen.getByText('Bob Owner')).toBeInTheDocument();
    expect(screen.queryByText('Maya Lin')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Invite$/i })).not.toBeInTheDocument();
  });

  it('ProjectSettings: updates project, adds member, omits Delete Project & Remove Member, syncs workspace', async () => {
    vi.mocked(projectApi.getProjectMembers).mockResolvedValue({
      project: { id: 'p-b1', workspaceId: 'ws-b', name: 'Project B1', status: 'ACTIVE' },
      data: [{ userId: 'u-9', role: 'MANAGER', user: { displayName: 'Bob Owner' } }],
      canManage: true,
      canAssignManager: true,
    });
    vi.mocked(projectApi.updateProject).mockResolvedValue();
    vi.mocked(projectApi.addProjectMember).mockResolvedValue();

    const user = userEvent.setup();
    renderApp('/projects/p-b1');

    expect(await screen.findByText('Bob Owner')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Delete Project/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Remove/i })).not.toBeInTheDocument();

    // Synced activeWorkspaceId to ws-b
    await waitFor(() => {
      expect(useUiStore.getState().activeWorkspaceId).toBe('ws-b');
    });

    await user.click(screen.getByRole('button', { name: /Save Project Settings/i }));
    expect(await screen.findByText('Project settings updated.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Add Member/i }));
    await waitFor(() => {
      expect(vi.mocked(projectApi.addProjectMember)).toHaveBeenCalledWith('p-b1', {
        userId: 'u-1',
        role: 'MEMBER',
      });
    });
  });

  it('ProfilePage: renders read-only user info without Save Profile/Change Password and signs out', async () => {
    vi.mocked(authApi.logout).mockResolvedValue();

    const user = userEvent.setup();
    renderApp('/settings/profile');

    expect(await screen.findByRole('heading', { name: 'Elena Rostova' })).toBeInTheDocument();
    expect(screen.getAllByText('owner@northstar.io').length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByRole('button', { name: /Save Profile/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Change Password/i })).not.toBeInTheDocument();

    const signOutBtns = screen.getAllByRole('button', { name: /Sign Out/i });
    await user.click(signOutBtns[signOutBtns.length - 1]!);
    await waitFor(() => {
      expect(vi.mocked(authApi.logout)).toHaveBeenCalledTimes(1);
    });
  });
});
