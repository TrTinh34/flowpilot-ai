import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/app/store/auth.store';
import { queryKeys } from '@/lib/query-keys';
import {
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../api/notification.api';

export function useNotificationsFeed({
  page,
  size,
  unreadOnly,
}: {
  page: number;
  size: number;
  unreadOnly: boolean;
}) {
  const revision = useAuthStore((s) => s.sessionRevision);
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: queryKeys.notifications(revision, page, unreadOnly),
    queryFn: () => listNotifications(page, size, unreadOnly),
  });

  const markReadMutation = useMutation({
    mutationFn: (id: string) => markNotificationRead(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.notificationsRoot(revision) }),
  });

  const markAllMutation = useMutation({
    mutationFn: () => markAllNotificationsRead(),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.notificationsRoot(revision) }),
  });

  return {
    items: query.data?.data ?? [],
    unreadCount: query.data?.unreadCount ?? 0,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
    markRead: markReadMutation.mutate,
    markAllRead: markAllMutation.mutate,
    isMutating: markReadMutation.isPending || markAllMutation.isPending,
  };
}
