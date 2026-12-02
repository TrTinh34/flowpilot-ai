import { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { getProjectMembers, listProjects } from '@/features/project/api/project.api';
import { listMyTasks } from '@/features/task/api/task.api';
import { listWorkspaces } from '@/features/workspace/api/workspace.api';
import { DashboardPage } from '@/pages/dashboard/DashboardPage';
import { apiClient } from '@/services/api-client';

vi.mock('@/features/project/api/project.api');
vi.mock('@/features/task/api/task.api');
vi.mock('@/features/workspace/api/workspace.api');

function show() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={['/dashboard']}>
        <DashboardPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv('DEV', true);
  vi.stubEnv('VITE_USE_MOCK_API', 'false');
  dashboardTransport(() => [200, emptyMetrics]);
  vi.mocked(getProjectMembers).mockResolvedValue({
    project: activeProject,
    canManage: false,
    canAssignManager: false,
    data: [],
  });
  vi.mocked(listMyTasks).mockResolvedValue({ data: [], page: 0, size: 20 });
  vi.mocked(listProjects).mockResolvedValue({
    data: [{ id: 'proj-1', workspaceId: 'studio', name: 'Launch Platform', status: 'ACTIVE' }],
    page: 0,
    size: 20,
  });
  vi.mocked(listWorkspaces).mockResolvedValue({
    data: [{ id: 'studio', name: 'Studio North', role: 'MEMBER' }],
    page: 0,
    size: 20,
  });
});

afterEach(() => {
  apiClient.defaults.adapter = originalAdapter;
  vi.unstubAllEnvs();
});

it('shows live links, workspace projects, and a genuine empty state with Demo disabled', async () => {
  show();
  expect(await screen.findByRole('link', { name: 'Projects' })).toHaveAttribute(
    'href',
    '/workspaces/studio/projects',
  );
  expect(screen.getByRole('link', { name: 'Open AI Planner' })).toHaveAttribute(
    'href',
    '/ai/planner',
  );
  expect(screen.getByRole('link', { name: 'Open My Tasks' })).toHaveAttribute('href', '/my-tasks');
  expect(await screen.findByText('No tasks assigned to you yet.')).toBeVisible();
  expect(await screen.findByRole('link', { name: 'Launch Platform' })).toHaveAttribute(
    'href',
    '/projects/proj-1/overview',
  );
  expect(await screen.findByText('No tasks in this project yet.')).toBeVisible();
  expect(screen.queryByText('Demo')).not.toBeInTheDocument();
});

it('derives the labeled Demo overview from active projects without demo links', async () => {
  vi.stubEnv('VITE_USE_MOCK_API', 'true');
  show();
  const demo = within(screen.getByRole('region', { name: 'Workspace overview' }));
  expect(demo.getByText('Demo')).toBeVisible();
  expect(await demo.findByText('40% completed')).toBeVisible();
  for (const [label, count] of [
    ['Total tasks', '5'],
    ['In progress', '1'],
    ['Completed', '2'],
    ['Active projects', '2'],
  ]) {
    const term = demo.getAllByText(label).find((element) => element.tagName === 'DT');
    expect(term?.nextElementSibling).toHaveTextContent(count);
  }
  expect(demo.queryByText('Publish prototype handoff')).not.toBeInTheDocument();
  expect(demo.queryByRole('link')).not.toBeInTheDocument();
});

it('ignores the Demo flag outside development and retries a failed live request', async () => {
  vi.stubEnv('DEV', false);
  vi.stubEnv('VITE_USE_MOCK_API', 'true');
  vi.mocked(listWorkspaces).mockResolvedValue({ data: [], page: 0, size: 20 });
  vi.mocked(listMyTasks).mockRejectedValueOnce(new Error('Internal error'));
  show();
  expect(await screen.findByRole('alert')).toHaveTextContent('Internal error');
  expect(screen.queryByText('No tasks assigned to you yet.')).not.toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Workspaces' })).toHaveAttribute('href', '/workspaces');
  expect(screen.queryByText('Demo')).not.toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
  expect(await screen.findByText('No tasks assigned to you yet.')).toBeVisible();
  expect(listMyTasks).toHaveBeenCalledTimes(2);
});

const emptyMetrics = {
  totalTasks: 0,
  completionRate: 0,
  overdue: 0,
  dueSoon: 0,
  byStatus: { TODO: 0, IN_PROGRESS: 0, IN_REVIEW: 0, DONE: 0 },
  byPriority: { LOW: 0, MEDIUM: 0, HIGH: 0, URGENT: 0 },
};
const activeProject = {
  id: 'proj-1',
  workspaceId: 'studio',
  name: 'Launch Platform',
  status: 'ACTIVE',
} as const;
const secondProject = { ...activeProject, id: 'proj-2', name: 'Empty Project' };
const originalAdapter = apiClient.defaults.adapter;

function dashboardTransport(handler: (config: InternalAxiosRequestConfig) => [number, unknown]) {
  const adapter = vi.fn(async (config: InternalAxiosRequestConfig) => {
    const [status, data] = handler(config);
    const response = { status, data, config, headers: {}, statusText: '' };
    if (status >= 400)
      throw new AxiosError('Request failed', undefined, config, undefined, response);
    return response;
  });
  apiClient.defaults.adapter = adapter;
  return adapter;
}

function allowAudit() {
  vi.mocked(getProjectMembers).mockResolvedValue({
    project: activeProject,
    canManage: true,
    canAssignManager: false,
    data: [],
  });
}

it('loads live metrics by project, pages the audit timeline and resets audit page on project switch', async () => {
  allowAudit();
  vi.mocked(listProjects).mockResolvedValue({
    data: [activeProject, secondProject],
    page: 0,
    size: 20,
  });
  const calls = dashboardTransport(({ url, params }) => {
    if (url?.endsWith('/dashboard')) {
      return [
        200,
        url.includes('proj-2')
          ? emptyMetrics
          : {
              ...emptyMetrics,
              totalTasks: 2,
              completionRate: 50,
              byStatus: { ...emptyMetrics.byStatus, TODO: 1, DONE: 1 },
              byPriority: { ...emptyMetrics.byPriority, HIGH: 2 },
            },
      ];
    }
    return [
      200,
      {
        data: [
          {
            id: String(params.page),
            actorName: params.page ? 'Previous actor' : 'Latest actor',
            action: 'TASK_CREATED',
            targetType: 'TASK',
            targetId: 'task-1',
            createdAt: '2026-11-28T10:00:00Z',
          },
        ],
        page: params.page,
        size: 5,
        hasNext: params.page === 0,
      },
    ];
  });

  show();
  expect(await screen.findByText('50% completed')).toBeVisible();
  expect(await screen.findByText('Latest actor')).toBeVisible();
  expect(screen.getByRole('link', { name: 'View task' })).toHaveAttribute('href', '/tasks/task-1');
  await userEvent.click(screen.getByRole('button', { name: 'Next' }));
  expect(await screen.findByText('Previous actor')).toBeVisible();
  await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Project' }), 'proj-2');
  expect(await screen.findByText('No tasks in this project yet.')).toBeVisible();
  expect(screen.getByText('Total tasks').nextElementSibling).toHaveTextContent('0');
  expect(await screen.findByText('Latest actor')).toBeVisible();
  expect(calls).toHaveBeenCalledWith(
    expect.objectContaining({
      url: '/projects/proj-2/audit',
      params: { page: 0, size: 5 },
    }),
  );
});

it('keeps audit hidden for a project member and retries live metrics after an error', async () => {
  let metricAttempts = 0;
  const calls = dashboardTransport(() =>
    ++metricAttempts === 1
      ? [500, { message: 'Metrics temporarily unavailable' }]
      : [200, emptyMetrics],
  );
  show();
  expect(await screen.findByRole('alert')).toHaveTextContent('Metrics temporarily unavailable');
  await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
  expect(await screen.findByText('No tasks in this project yet.')).toBeVisible();
  expect(screen.queryByRole('heading', { name: 'Audit log' })).not.toBeInTheDocument();
  expect(calls.mock.calls.map(([config]) => config.url)).toEqual([
    '/projects/proj-1/dashboard',
    '/projects/proj-1/dashboard',
  ]);
});

it.each([403, 500])('handles audit error %i without showing audit rows', async (status) => {
  allowAudit();
  let auditAttempts = 0;
  dashboardTransport(({ url }) =>
    url?.endsWith('/dashboard')
      ? [200, emptyMetrics]
      : ++auditAttempts === 1
        ? [status, { message: 'Audit temporarily unavailable' }]
        : [200, { data: [], page: 0, size: 20, hasNext: false }],
  );
  show();
  const audit = within(await screen.findByRole('region', { name: 'Audit log' }));
  expect(await audit.findByRole('alert')).toHaveTextContent('Audit temporarily unavailable');
  if (status === 403) {
    expect(audit.getByText('Audit log access denied')).toBeVisible();
    expect(audit.queryByRole('button', { name: 'Retry' })).not.toBeInTheDocument();
  } else {
    await userEvent.click(audit.getByRole('button', { name: 'Retry' }));
    expect(await audit.findByText('No audit events on this page.')).toBeVisible();
  }
});

it('retries the project access check before requesting audit events', async () => {
  allowAudit();
  vi.mocked(getProjectMembers).mockRejectedValueOnce(new Error('Project access unavailable'));
  const calls = dashboardTransport(({ url }) =>
    url?.endsWith('/dashboard')
      ? [200, emptyMetrics]
      : [200, { data: [], page: 0, size: 20, hasNext: false }],
  );
  show();
  expect(await screen.findByRole('alert')).toHaveTextContent('Project access unavailable');
  expect(calls.mock.calls.some(([config]) => config.url?.endsWith('/audit'))).toBe(false);
  await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
  expect(await screen.findByRole('region', { name: 'Audit log' })).toBeVisible();
  expect(await screen.findByText('No audit events on this page.')).toBeVisible();
});
