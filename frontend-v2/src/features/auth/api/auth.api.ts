import axios from 'axios';
import { useAuthStore } from '@/app/store/auth.store';
import { useUiStore } from '@/app/store/ui.store';
import { queryClient } from '@/lib/query-client';
import { apiClient, refreshSession, withSessionCookie } from '@/services/api-client';
import type { AuthTokenResponse, CurrentUser } from '@/features/auth/types/auth.types';
import type { LoginFormValues, RegisterApiPayload } from '@/features/auth/schemas/auth.schema';

export async function getCurrentUser(): Promise<CurrentUser> {
  const response = await apiClient.get<{ data: CurrentUser }>('/auth/me');
  return response.data.data;
}

export async function login(payload: LoginFormValues): Promise<AuthTokenResponse> {
  return withSessionCookie(async () => {
    const response = await apiClient.post<AuthTokenResponse>('/auth/login', payload);
    return response.data;
  });
}

export async function register(payload: RegisterApiPayload): Promise<void> {
  await apiClient.post('/auth/register', payload);
}

export async function logout(): Promise<void> {
  await withSessionCookie(async () => {
    try {
      await apiClient.post('/auth/logout');
    } catch (error) {
      if (!axios.isAxiosError(error) || error.response?.status !== 401) throw error;
    }
    useAuthStore.getState().clearAuth();
    useUiStore.getState().setActiveWorkspaceId(null);
    useUiStore.getState().setInspectorTaskId(null);
    queryClient.clear();
  });
}

export async function refreshToken(): Promise<AuthTokenResponse> {
  return refreshSession();
}
