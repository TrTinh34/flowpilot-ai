import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { useUiStore } from '@/app/store/ui.store';
import type { Workspace } from '@/features/workspace/api/workspace.api';

export function useWorkspaceSwitch(workspaces: Workspace[]) {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const activeWorkspaceId = useUiStore((s) => s.activeWorkspaceId);
  const setActiveWorkspaceId = useUiStore((s) => s.setActiveWorkspaceId);
  const setInspectorTaskId = useUiStore((s) => s.setInspectorTaskId);
  const setCommandPaletteOpen = useUiStore((s) => s.setCommandPaletteOpen);
  const setMobileNavOpen = useUiStore((s) => s.setMobileNavOpen);

  const switchWorkspace = useCallback(
    async (targetWorkspaceId: string) => {
      if (!workspaces.some((w) => w.id === targetWorkspaceId)) return;
      if (targetWorkspaceId === activeWorkspaceId) return;

      // Cancel in-flight workspace/project/task queries to prevent stale responses
      await Promise.all([
        queryClient.cancelQueries({ queryKey: ['workspace'] }),
        queryClient.cancelQueries({ queryKey: ['project'] }),
        queryClient.cancelQueries({ queryKey: ['task'] }),
        queryClient.cancelQueries({ queryKey: ['ai'] }),
      ]);

      // Reset contextual UI state
      setInspectorTaskId(null);
      setCommandPaletteOpen(false);
      setMobileNavOpen(false);
      setActiveWorkspaceId(targetWorkspaceId);

      // Workspace-aware routing
      const path = location.pathname;
      if (path.startsWith('/projects/') || path.startsWith('/tasks/')) {
        navigate(`/workspaces/${targetWorkspaceId}/projects`, { replace: true });
      } else if (/^\/workspaces\/[^/]+\/projects/.test(path)) {
        navigate(`/workspaces/${targetWorkspaceId}/projects`, { replace: true });
      }
    },
    [
      workspaces,
      activeWorkspaceId,
      queryClient,
      setInspectorTaskId,
      setCommandPaletteOpen,
      setMobileNavOpen,
      setActiveWorkspaceId,
      location.pathname,
      navigate,
    ],
  );

  return { switchWorkspace };
}
