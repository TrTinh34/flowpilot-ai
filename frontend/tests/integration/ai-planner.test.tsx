import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { getProjectMembers, listProjects, type Project } from '@/features/project/api/project.api';
import { listWorkspaces } from '@/features/workspace/api/workspace.api';
import { AiPlannerPage } from '@/pages/ai/AiPlannerPage';
import { apiClient } from '@/services/api-client';

vi.mock('@/features/project/api/project.api');
vi.mock('@/features/workspace/api/workspace.api');

const originalAdapter = apiClient.defaults.adapter;
const project: Project = { id: 'project-1', workspaceId: 'ws-1', name: 'Launch', status: 'ACTIVE' };
const task = {
  title: 'Draft release',
  description: 'Write notes',
  priority: 'MEDIUM',
  estimatedHours: 2,
  dueDate: null,
};
const generating = {
  planId: 'plan-1',
  status: 'GENERATING',
  draft: null,
  resultIds: null,
  errorCode: null,
};
const ready = {
  ...generating,
  status: 'READY',
  draft: { tasks: [task, { ...task, title: 'Second task' }] },
};

function transport(handle: (config: InternalAxiosRequestConfig) => [number, unknown]) {
  const adapter = vi.fn(async (config: InternalAxiosRequestConfig) => {
    const [status, data] = handle(config);
    const response = { status, data, config, headers: {}, statusText: '' };
    if (status >= 400)
      throw new AxiosError('Request failed', undefined, config, undefined, response);
    return response;
  });
  apiClient.defaults.adapter = adapter;
  return adapter;
}

function show() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={['/ai/planner']}>
        <AiPlannerPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

async function start(brief = 'Ship the release') {
  const user = userEvent.setup();
  await user.type(await screen.findByRole('textbox', { name: 'Brief' }), brief);
  await user.click(screen.getByRole('button', { name: 'Generate Plan' }));
  return user;
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(listWorkspaces).mockResolvedValue({
    data: [{ id: project.workspaceId, name: 'Studio', role: 'MEMBER' }],
    page: 0,
    size: 20,
  });
  vi.mocked(listProjects).mockResolvedValue({ data: [project], page: 0, size: 20 });
  vi.mocked(getProjectMembers).mockResolvedValue({
    project,
    data: [],
    canManage: true,
    canAssignManager: false,
  });
});
afterEach(() => {
  apiClient.defaults.adapter = originalAdapter;
  vi.unstubAllEnvs();
});

it('generates, polls, edits, validates and confirms real project tasks through the API adapter', async () => {
  let polls = 0;
  const calls = transport(({ method, url }) => {
    if (method === 'get') return [200, ++polls === 1 ? generating : ready];
    if (url?.endsWith('/confirm')) return [200, { taskIds: ['task-1'] }];
    return [202, generating];
  });
  vi.stubEnv('VITE_USE_MOCK_API', 'true');
  show();
  const user = userEvent.setup();
  await user.click(await screen.findByRole('button', { name: 'Generate Plan' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Enter a project brief.');
  const brief = screen.getByRole('textbox', { name: 'Brief' });
  await user.type(brief, 'Ship the release');
  await user.click(screen.getByRole('button', { name: 'Generate Plan' }));
  expect(await screen.findByText('Generating AI project plan')).toBeInTheDocument();
  const firstTask = within(await screen.findByRole('group', { name: 'Task 1' }, { timeout: 3000 }));
  expect(polls).toBe(2);
  expect(screen.queryByText('Demo')).not.toBeInTheDocument();

  const title = firstTask.getByRole('textbox', { name: 'Title' });
  await user.clear(title);
  await user.click(screen.getByRole('button', { name: 'Confirm Plan' }));
  expect(await firstTask.findByText('Enter a task title.')).toBeVisible();
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  await user.type(title, 'Publish release');
  await user.selectOptions(firstTask.getByRole('combobox', { name: 'Priority' }), 'URGENT');
  await user.click(screen.getByRole('button', { name: 'Remove task 2' }));
  await user.click(screen.getByRole('button', { name: 'Confirm Plan' }));
  const dialog = within(await screen.findByRole('dialog', { name: 'Create project tasks' }));
  await user.click(dialog.getByRole('button', { name: 'Create tasks' }));
  expect(await screen.findByRole('heading', { name: 'Plan confirmed' })).toBeVisible();
  expect(screen.getByRole('link', { name: 'View project tasks' })).toHaveAttribute(
    'href',
    '/projects/project-1/tasks',
  );

  const posts = calls.mock.calls
    .map(([config]) => config)
    .filter(({ method }) => method === 'post');
  expect(posts.map(({ url, data }) => ({ url, data: JSON.parse(data) }))).toEqual([
    { url: '/projects/project-1/ai/plans', data: { brief: 'Ship the release' } },
    {
      url: '/ai/plans/plan-1/confirm',
      data: { tasks: [{ ...task, title: 'Publish release', priority: 'URGENT' }] },
    },
  ]);
});

it('keeps the brief after generation errors and retries polling without starting another plan', async () => {
  let startCount = 0;
  let polls = 0;
  transport(({ method }) => {
    if (method === 'post')
      return ++startCount === 1
        ? [503, { message: 'AI planning is unavailable.' }]
        : [202, generating];
    return ++polls === 1 ? [500, { message: 'Could not poll' }] : [200, ready];
  });
  show();
  const user = await start();
  expect(await screen.findByRole('alert')).toHaveTextContent('AI planning is unavailable.');
  expect(screen.getByRole('textbox', { name: 'Brief' })).toHaveValue('Ship the release');
  await user.click(screen.getByRole('button', { name: 'Retry' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Could not poll');
  await user.click(screen.getByRole('button', { name: 'Retry' }));
  expect(await screen.findByRole('heading', { name: 'Review & edit' })).toBeVisible();
  expect(startCount).toBe(2);
  expect(polls).toBe(2);
});

it('offers another generation after FAILED and retries a failed confirmation with the same edited tasks', async () => {
  let starts = 0;
  let confirms = 0;
  const calls = transport(({ method, url }) => {
    if (method === 'get')
      return starts === 1
        ? [200, { ...generating, status: 'FAILED', errorCode: 'AI_TIMEOUT' }]
        : [200, ready];
    if (url?.endsWith('/confirm'))
      return ++confirms === 1
        ? [409, { message: 'Try again' }]
        : [200, { taskIds: ['task-1', 'task-2'] }];
    ++starts;
    return [202, { ...generating, planId: `plan-${starts}` }];
  });
  show();
  const user = await start();
  expect(await screen.findByRole('alert')).toHaveTextContent('Plan generation timed out.');
  await user.click(screen.getByRole('button', { name: 'Retry' }));
  await user.click(await screen.findByRole('button', { name: 'Confirm Plan' }));
  const dialog = within(await screen.findByRole('dialog'));
  await user.click(dialog.getByRole('button', { name: 'Create tasks' }));
  expect(await dialog.findByRole('alert')).toHaveTextContent('Try again');
  await user.click(dialog.getByRole('button', { name: 'Create tasks' }));
  expect(await screen.findByText('2 tasks added to Launch.')).toBeVisible();
  const repeats = calls.mock.calls
    .map(([config]) => config)
    .filter(({ url }) => url?.endsWith('/confirm'));
  expect(repeats.map(({ url }) => url)).toEqual([
    '/ai/plans/plan-2/confirm',
    '/ai/plans/plan-2/confirm',
  ]);
  expect(repeats[0].data).toBe(repeats[1].data);
});

it('requires project management access and uses the selected active project', async () => {
  const second = { ...project, id: 'project-2', name: 'Delivery' };
  vi.mocked(listProjects).mockResolvedValue({
    data: [project, second, { ...project, id: 'archived', name: 'Archived', status: 'ARCHIVED' }],
    page: 0,
    size: 20,
  });
  vi.mocked(getProjectMembers).mockImplementation(async (id) => ({
    project: id === project.id ? project : second,
    data: [],
    canManage: id === second.id,
    canAssignManager: false,
  }));
  const calls = transport(() => [503, { message: 'AI planning is unavailable.' }]);
  show();
  expect(await screen.findByText('AI planning is unavailable for this project')).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Generate Plan' })).not.toBeInTheDocument();
  expect(screen.queryByRole('option', { name: 'Archived' })).not.toBeInTheDocument();
  await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Project' }), second.id);
  await start();
  await waitFor(() =>
    expect(calls).toHaveBeenCalledWith(
      expect.objectContaining({ url: '/projects/project-2/ai/plans' }),
    ),
  );
});
