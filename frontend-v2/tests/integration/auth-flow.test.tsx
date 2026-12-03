import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuthStore } from '@/app/store/auth.store';
import { AppRouter } from '@/app/router/AppRouter';
import * as authApi from '@/features/auth/api/auth.api';
import * as workspaceApi from '@/features/workspace/api/workspace.api';

vi.mock('@/features/auth/api/auth.api');
vi.mock('@/features/workspace/api/workspace.api');

function renderAuthRoute(path: string) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={[path]}>
        <AppRouter />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('Auth & Accept Invitation Flows (V2-S2-01)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.setState({
      accessToken: null,
      expiresAt: null,
      user: null,
      status: 'unauthenticated',
      sessionRevision: 1,
    });
  });

  it('validates Login form and handles 401 auth error without SAML button', async () => {
    const user = userEvent.setup();
    vi.mocked(authApi.login).mockRejectedValue({ response: { status: 401 } });

    renderAuthRoute('/login');

    expect(screen.queryByText(/SAML/i)).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Sign In to Workspace' }));
    expect(await screen.findByText('Email is required')).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText('alex@northstar.io'), 'elena@northstar.io');
    await user.type(screen.getByPlaceholderText('••••••••'), 'wrongpass');
    await user.click(screen.getByRole('button', { name: 'Sign In to Workspace' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Incorrect email or password. Please try again.',
    );
  });

  it('registers user and redirects to /login?registered=1', async () => {
    const user = userEvent.setup();
    vi.mocked(authApi.register).mockResolvedValue(undefined);

    renderAuthRoute('/register');

    await user.type(screen.getByLabelText('Full name'), 'Elena Rostova');
    await user.type(screen.getByLabelText('Work email'), 'elena@northstar.io');
    await user.type(screen.getByLabelText('Password'), 'password123');
    await user.type(screen.getByLabelText('Confirm password'), 'password123');
    await user.click(screen.getByRole('button', { name: 'Create Account' }));

    expect(
      await screen.findByText('Account created. Sign in with your email and password.'),
    ).toBeInTheDocument();
  });

  it('handles Accept Invitation states (missing token, query token, hash token) without Decline', async () => {
    const user = userEvent.setup();
    const { unmount } = renderAuthRoute('/invitations/accept');
    expect(await screen.findByText('Invitation invalid or expired')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Decline' })).not.toBeInTheDocument();
    unmount();

    useAuthStore.setState({
      accessToken: 'tok-1',
      expiresAt: Date.now() + 60_000,
      user: { id: 'u1', email: 'elena@northstar.io', displayName: 'Elena Rostova' },
      status: 'authenticated',
      sessionRevision: 2,
    });
    vi.mocked(workspaceApi.acceptInvitation).mockResolvedValue({ workspaceId: 'ws-99' });

    const q = renderAuthRoute('/invitations/accept?token=inv-abc');
    const acceptBtn = await screen.findByRole('button', { name: 'Accept Invitation' });
    await user.click(acceptBtn);

    await waitFor(() => {
      expect(screen.getByText('Welcome to the workspace')).toBeInTheDocument();
    });
    q.unmount();

    renderAuthRoute('/invitations/accept#token=hash-tok-123');
    await user.click(await screen.findByRole('button', { name: 'Accept Invitation' }));
    await waitFor(() => {
      expect(vi.mocked(workspaceApi.acceptInvitation)).toHaveBeenCalledWith('hash-tok-123');
    });
  });
});
