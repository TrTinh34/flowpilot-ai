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
import * as collabApi from '@/features/collaboration/api/collaboration.api';

vi.mock('@/features/workspace/api/workspace.api');
vi.mock('@/features/project/api/project.api');
vi.mock('@/features/task/api/task.api');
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

describe('Project Task Management, Create/Edit & Standalone Task Detail (V2-S3-03..05)', () => {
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

  it('lists project tasks, validates TaskFormDialog, and creates a task', async () => {
    const user = userEvent.setup();
    vi.mocked(taskApi.listProjectTasks).mockResolvedValue({ data: [], page: 0, size: 20 });
    vi.mocked(taskApi.createTask).mockResolvedValue({
      id: 't-new',
      projectId: 'p-1',
      parentId: null,
      assigneeId: null,
      title: 'Add healthcheck',
      description: '',
      status: 'TODO',
      priority: 'HIGH',
      dueDate: null,
      position: 0,
      version: 1,
    });

    renderRoute('/projects/p-1/tasks');

    expect(await screen.findByText('No matching tasks')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'New Task' }));

    await screen.findByPlaceholderText('e.g., Finalize API rate limiting');
    const createBtns1 = screen.getAllByRole('button', { name: 'Create Task' });
    await user.click(createBtns1[createBtns1.length - 1]);
    expect(await screen.findByText('Task title is required')).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText('e.g., Finalize API rate limiting'), 'Add healthcheck');
    const createBtns2 = screen.getAllByRole('button', { name: 'Create Task' });
    await user.click(createBtns2[createBtns2.length - 1]);

    await waitFor(() => {
      expect(taskApi.createTask).toHaveBeenCalled();
    });
  });

  it('renders Standalone Task Detail (/tasks/:taskId), adds subtask, and posts comment', async () => {
    const user = userEvent.setup();
    vi.mocked(taskApi.getTask).mockResolvedValue({
      id: 't-1',
      projectId: 'p-1',
      parentId: null,
      assigneeId: 'u1',
      title: 'Implement retry queue',
      description: 'Backoff policy',
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      dueDate: null,
      position: 0,
      version: 2,
      subtasks: [],
    });
    vi.mocked(collabApi.listComments).mockResolvedValue({ data: [], page: 0, size: 20 });
    vi.mocked(collabApi.listAttachments).mockResolvedValue({ data: [], page: 0, size: 20 });
    vi.mocked(taskApi.createTask).mockResolvedValue({
      id: 'sub-1',
      projectId: 'p-1',
      parentId: 't-1',
      assigneeId: null,
      title: 'Write unit test',
      description: '',
      status: 'TODO',
      priority: 'MEDIUM',
      dueDate: null,
      position: 0,
      version: 1,
    });
    vi.mocked(collabApi.postComment).mockResolvedValue({
      id: 'c-1',
      authorId: 'u1',
      authorName: 'Elena Rostova',
      body: 'Looks good',
      createdAt: '2026-12-04T00:00:00Z',
    });

    renderRoute('/tasks/t-1');

    expect(await screen.findByDisplayValue('Implement retry queue')).toBeInTheDocument();

    await user.type(screen.getByLabelText('New subtask title'), 'Write unit test');
    await user.click(screen.getByRole('button', { name: 'Add subtask' }));
    await waitFor(() => {
      expect(taskApi.createTask).toHaveBeenCalledWith(
        'p-1',
        expect.objectContaining({ title: 'Write unit test', parentId: 't-1' }),
      );
    });

    await user.type(screen.getByLabelText('Comment body'), 'Looks good');
    await user.click(screen.getByRole('button', { name: 'Post Comment' }));
    await waitFor(() => {
      expect(collabApi.postComment).toHaveBeenCalledWith('t-1', {
        body: 'Looks good',
        mentionIds: [],
      });
    });
  });

  it('handles 403/404 unauthorized task access gracefully', async () => {
    vi.mocked(taskApi.getTask).mockRejectedValue({
      response: { status: 403, data: { message: 'Forbidden' } },
    });

    renderRoute('/tasks/invalid-id');

    expect(await screen.findByText('Unable to load task')).toBeInTheDocument();
  });
});
