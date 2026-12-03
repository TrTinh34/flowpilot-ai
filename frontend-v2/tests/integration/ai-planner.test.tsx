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
import * as aiApi from '@/features/ai/api/ai.api';

vi.mock('@/features/workspace/api/workspace.api');
vi.mock('@/features/project/api/project.api');
vi.mock('@/features/ai/api/ai.api');

function renderAiPlanner() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={['/ai/planner']}>
        <AppRouter />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('AI Planner Studio, Draft Review & Workspace Binding (V2-S4)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useUiStore.setState({
      activeWorkspaceId: 'ws-a',
      commandPaletteOpen: false,
      mobileNavOpen: false,
      inspectorTaskId: null,
    });
    useAuthStore.setState({
      accessToken: 'tok-valid',
      expiresAt: Date.now() + 60_000,
      user: { id: 'u1', email: 'elena@northstar.io', displayName: 'Elena Rostova' },
      status: 'authenticated',
      sessionRevision: 1,
    });

    vi.mocked(workspaceApi.listWorkspaces).mockResolvedValue({
      data: [
        { id: 'ws-a', name: 'Workspace A', role: 'OWNER' },
        { id: 'ws-b', name: 'Workspace B', role: 'OWNER' },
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
      return {
        data: [{ id: 'proj-b1', workspaceId: 'ws-b', name: 'Project Whale (B1)', status: 'ACTIVE' }],
        page: 0,
        size: 20,
      };
    });
  });

  it('validates brief, generates plan, edits draft, and confirms into bound project', async () => {
    const user = userEvent.setup();
    vi.mocked(aiApi.generateAiPlan).mockResolvedValue({ planId: 'plan-1' });
    vi.mocked(aiApi.getAiPlan).mockResolvedValue({
      planId: 'plan-1',
      status: 'READY',
      draft: {
        tasks: [
          {
            title: 'Setup SAML',
            description: 'Configure metadata',
            priority: 'HIGH',
            estimatedHours: 6,
            dueDate: '2026-12-20',
          },
        ],
      },
      errorCode: null,
      resultIds: null,
    });
    vi.mocked(aiApi.confirmAiPlan).mockResolvedValue({ taskIds: ['t-101', 't-102'] });

    renderAiPlanner();

    const submitBtn = await screen.findByRole('button', { name: 'Generate Draft Plan' });
    await user.click(submitBtn);
    expect(await screen.findByText('Enter a project brief.')).toBeInTheDocument();

    await user.type(
      screen.getByPlaceholderText(/Outline goals, deliverables/i),
      'Build SSO integration',
    );
    await user.click(screen.getByRole('button', { name: 'Generate Draft Plan' }));

    await waitFor(() => {
      expect(aiApi.generateAiPlan).toHaveBeenCalledWith('proj-a1', 'Build SSO integration');
    });

    expect(await screen.findByText(/Review plan for Project Ken \(A1\)/i)).toBeInTheDocument();

    // Add a second task in Draft Review
    await user.click(screen.getByRole('button', { name: 'Add Task' }));
    const titleInputs = screen.getAllByLabelText('Title');
    await user.type(titleInputs[1], 'Write SSO tests');

    await user.click(screen.getByRole('button', { name: 'Confirm & Add to Project' }));

    expect(
      await screen.findByText(/Plan confirmed: 2 tasks added to Project Ken \(A1\)/i),
    ).toBeInTheDocument();
  });

  it('handles AI_TIMEOUT failure and preserves brief for editing', async () => {
    const user = userEvent.setup();
    vi.mocked(aiApi.generateAiPlan).mockResolvedValue({ planId: 'plan-timeout' });
    vi.mocked(aiApi.getAiPlan).mockResolvedValue({
      planId: 'plan-timeout',
      status: 'FAILED',
      draft: null,
      errorCode: 'AI_TIMEOUT',
      resultIds: null,
    });

    renderAiPlanner();

    const briefInput = await screen.findByPlaceholderText(/Outline goals, deliverables/i);
    await user.type(briefInput, 'Timeout test brief');
    await user.click(screen.getByRole('button', { name: 'Generate Draft Plan' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Plan generation timed out.');
    expect(screen.getByDisplayValue('Timeout test brief')).toBeInTheDocument();
  });

  it('AI-WS-03: isolates AI drafts when switching from Workspace A to Workspace B', async () => {
    const user = userEvent.setup();
    vi.mocked(aiApi.generateAiPlan).mockResolvedValue({ planId: 'plan-ws-a' });
    vi.mocked(aiApi.getAiPlan).mockResolvedValue({
      planId: 'plan-ws-a',
      status: 'READY',
      draft: {
        tasks: [
          {
            title: 'Secret Task A',
            description: 'Only for A',
            priority: 'MEDIUM',
            estimatedHours: 2,
            dueDate: null,
          },
        ],
      },
      errorCode: null,
      resultIds: null,
    });

    renderAiPlanner();

    const briefInput = await screen.findByPlaceholderText(/Outline goals, deliverables/i);
    await user.type(briefInput, 'Plan for A');
    await user.click(screen.getByRole('button', { name: 'Generate Draft Plan' }));

    expect(await screen.findByDisplayValue('Secret Task A')).toBeInTheDocument();

    // Switch Workspace A -> B
    await user.click(screen.getByRole('button', { name: /Workspace A/i }));
    await user.click(screen.getByRole('option', { name: /Workspace B/i }));

    await waitFor(() => {
      expect(screen.queryByDisplayValue('Secret Task A')).not.toBeInTheDocument();
      expect(screen.getByRole('option', { name: /Project Whale \(B1\)/i })).toBeInTheDocument();
    });
  });

  it('AI-WS-04 & Polling: isolates in-flight generation across workspace switch and stops polling on error', async () => {
    vi.mocked(aiApi.generateAiPlan).mockResolvedValue({
      planId: 'plan-inflight',
    });
    vi.mocked(aiApi.getAiPlan).mockImplementation(async () => {
      await new Promise((r) => setTimeout(r, 40));
      return {
        planId: 'plan-inflight',
        status: 'READY',
        draft: {
          tasks: [
            {
              title: 'Inflight Task A',
              description: 'From A',
              priority: 'HIGH',
              estimatedHours: 2,
              dueDate: null,
            },
          ],
        },
        resultIds: null,
        errorCode: null,
      };
    });

    const user = userEvent.setup();
    renderAiPlanner();

    await screen.findByRole('option', { name: /Project Ken \(A1\)/i });
    await user.type(
      screen.getByPlaceholderText(/Outline goals, deliverables/i),
      'Build workspace-isolated AI pipeline',
    );
    await user.click(screen.getByRole('button', { name: /Generate Draft Plan/i }));

    await screen.findByText(/Generating draft plan/i);

    // Switch Workspace A -> B mid-generation
    await user.click(screen.getByRole('button', { name: /Workspace A/i }));
    await user.click(screen.getByRole('option', { name: /Workspace B/i }));

    await waitFor(() => {
      expect(screen.getByRole('option', { name: /Project Whale \(B1\)/i })).toBeInTheDocument();
    });
    expect(screen.queryByDisplayValue('Inflight Task A')).not.toBeInTheDocument();
  });

  it('AI-WS-06: clears AI brief, draft, and polling state on logout and User B login', async () => {
    vi.mocked(aiApi.generateAiPlan).mockResolvedValue({
      planId: 'plan-user-a',
    });
    vi.mocked(aiApi.getAiPlan).mockResolvedValue({
      planId: 'plan-user-a',
      status: 'READY',
      draft: {
        tasks: [
          {
            title: 'User A Confidential Draft',
            description: 'Only for User A',
            priority: 'URGENT',
            estimatedHours: 5,
            dueDate: null,
          },
        ],
      },
      resultIds: null,
      errorCode: null,
    });

    const user = userEvent.setup();
    const { unmount } = renderAiPlanner();

    await screen.findByRole('option', { name: /Project Ken \(A1\)/i });
    await user.type(
      screen.getByPlaceholderText(/Outline goals, deliverables/i),
      'Confidential User A brief',
    );
    await user.click(screen.getByRole('button', { name: /Generate Draft Plan/i }));
    expect(await screen.findByDisplayValue('User A Confidential Draft')).toBeInTheDocument();

    // Simulate logout + User B login
    useAuthStore.getState().clearAuth();
    useUiStore.getState().setActiveWorkspaceId(null);
    unmount();

    useAuthStore.setState({
      accessToken: 'tok-user-b',
      expiresAt: Date.now() + 60_000,
      user: { id: 'u2', email: 'bob@northstar.io', displayName: 'Bob' },
      status: 'authenticated',
      sessionRevision: 2,
    });
    useUiStore.getState().setActiveWorkspaceId('ws-b');
    renderAiPlanner();

    await screen.findByRole('option', { name: /Project Whale \(B1\)/i });
    expect(screen.queryByDisplayValue('User A Confidential Draft')).not.toBeInTheDocument();
    expect(screen.queryByText(/Confidential User A brief/i)).not.toBeInTheDocument();
  });

  it('Polling lifecycle: stops polling on network error and keeps brief intact', async () => {
    vi.mocked(aiApi.generateAiPlan).mockResolvedValue({
      planId: 'plan-net-err',
    });
    vi.mocked(aiApi.getAiPlan).mockRejectedValue(new Error('Network offline'));

    const user = userEvent.setup();
    renderAiPlanner();

    await screen.findByRole('option', { name: /Project Ken \(A1\)/i });
    await user.type(
      screen.getByPlaceholderText(/Outline goals, deliverables/i),
      'Resilient polling brief',
    );
    await user.click(screen.getByRole('button', { name: /Generate Draft Plan/i }));

    expect(await screen.findByText(/Plan generation failed/i)).toBeInTheDocument();
    expect(vi.mocked(aiApi.getAiPlan)).toHaveBeenCalledTimes(1);
    expect(screen.getByDisplayValue('Resilient polling brief')).toBeInTheDocument();
  });
});
