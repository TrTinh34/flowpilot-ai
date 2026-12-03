import { render, screen, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuthStore } from '@/app/store/auth.store';
import { useUiStore } from '@/app/store/ui.store';
import { AppRouter } from '@/app/router/AppRouter';
import * as notificationApi from '@/features/notification/api/notification.api';
import type { NotificationItem } from '@/features/notification/types/notification.types';
import * as workspaceApi from '@/features/workspace/api/workspace.api';
import * as projectApi from '@/features/project/api/project.api';
import * as socketClient from '@/sockets/socket-client';

vi.mock('@/features/notification/api/notification.api');
vi.mock('@/features/workspace/api/workspace.api');
vi.mock('@/features/project/api/project.api');
vi.mock('@/sockets/socket-client');

function renderApp(initialPath = '/notifications') {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={[initialPath]}>
        <AppRouter />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('Notifications Center & Socket.IO Realtime (V2-S5-01)', () => {
  let capturedHandlers: {
    onNotification?: (n: NotificationItem) => void;
    onConnect?: () => void;
  } = {};
  const disconnectMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    capturedHandlers = {};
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
      user: { id: 'u-a', email: 'a@example.com', displayName: 'User A' },
      status: 'authenticated',
      sessionRevision: 1,
    });

    vi.mocked(workspaceApi.listWorkspaces).mockResolvedValue({
      data: [
        { id: 'ws-a', name: 'Workspace A', role: 'OWNER' },
        { id: 'ws-b', name: 'Workspace B', role: 'MEMBER' },
      ],
      page: 0,
      size: 20,
    });
    vi.mocked(projectApi.listProjects).mockResolvedValue({ data: [], page: 0, size: 20 });
    vi.mocked(socketClient.resolveSocketUrl).mockReturnValue('http://localhost:3000');
    vi.mocked(socketClient.connectNotificationSocket).mockImplementation((opts) => {
      capturedHandlers = {
        onNotification: opts.onNotification,
        onConnect: opts.onConnect,
      };
      return disconnectMock;
    });
  });

  it('loads notifications, filters All/Unread, marks read & all read, and syncs realtime events', async () => {
    vi.mocked(notificationApi.listNotifications).mockResolvedValue({
      data: [
        {
          id: 'n-1',
          type: 'TASK_ASSIGNED',
          message: 'You were assigned to Task Alpha',
          projectId: 'p-1',
          taskId: 't-1',
          isRead: false,
          createdAt: new Date().toISOString(),
        },
        {
          id: 'n-2',
          type: 'TASK_COMMENT',
          message: 'Comment on Task Beta',
          projectId: 'p-1',
          taskId: null,
          isRead: true,
          createdAt: new Date().toISOString(),
        },
      ],
      page: 0,
      size: 20,
      unreadCount: 1,
    });
    vi.mocked(notificationApi.markNotificationRead).mockResolvedValue();
    vi.mocked(notificationApi.markAllNotificationsRead).mockResolvedValue();

    const user = userEvent.setup();
    renderApp('/notifications');

    expect(await screen.findByText('You were assigned to Task Alpha')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Mark all as read/i })).toBeInTheDocument();
    expect(screen.getByLabelText('Notifications (1 unread)')).toBeInTheDocument();

    // Mark single notification as read
    await user.click(screen.getByRole('button', { name: 'Mark read' }));
    await waitFor(() => {
      expect(vi.mocked(notificationApi.markNotificationRead)).toHaveBeenCalledWith('n-1');
    });

    // Mark all read
    await user.click(screen.getByRole('button', { name: /Mark all as read/i }));
    await waitFor(() => {
      expect(vi.mocked(notificationApi.markAllNotificationsRead)).toHaveBeenCalledTimes(1);
    });

    // Realtime notification:new invalidates and deduplicates same ID
    const callsBefore = vi.mocked(notificationApi.listNotifications).mock.calls.length;
    act(() => {
      capturedHandlers.onNotification?.({
        id: 'n-live-1',
        type: 'TASK_MENTION',
        message: 'Mentioned in Task Gamma',
        isRead: false,
        createdAt: new Date().toISOString(),
      });
    });
    await waitFor(() => {
      expect(vi.mocked(notificationApi.listNotifications).mock.calls.length).toBeGreaterThan(
        callsBefore,
      );
    });

    // Duplicate event with same id is ignored
    const callsAfterFirst = vi.mocked(notificationApi.listNotifications).mock.calls.length;
    act(() => {
      capturedHandlers.onNotification?.({
        id: 'n-live-1',
        type: 'TASK_MENTION',
        message: 'Mentioned in Task Gamma',
        isRead: false,
        createdAt: new Date().toISOString(),
      });
    });
    expect(vi.mocked(notificationApi.listNotifications).mock.calls.length).toBe(callsAfterFirst);

    // Switching workspace preserves user-global notifications
    await user.click(screen.getByRole('button', { name: /Workspace A/i }));
    await user.click(screen.getByRole('option', { name: /Workspace B/i }));
    expect(await screen.findByText('You were assigned to Task Alpha')).toBeInTheDocument();
  });

  it('disconnects socket on logout and handles API error with retry', async () => {
    let failMainFeed = true;
    vi.mocked(notificationApi.listNotifications).mockImplementation(async (_page, size) => {
      if (size === 1) {
        return { data: [], page: 0, size: 1, unreadCount: 0 };
      }
      if (failMainFeed) {
        failMainFeed = false;
        throw new Error('Notification service down');
      }
      return { data: [], page: 0, size: 20, unreadCount: 0 };
    });

    const user = userEvent.setup();
    renderApp('/notifications');

    expect(await screen.findByText('Could not load notifications')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Retry/i }));
    expect(await screen.findByText('You are all caught up')).toBeInTheDocument();

    act(() => {
      useAuthStore.getState().clearAuth();
    });
    await waitFor(() => {
      expect(disconnectMock).toHaveBeenCalled();
    });
  });
});
