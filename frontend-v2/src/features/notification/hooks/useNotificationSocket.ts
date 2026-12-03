import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/app/store/auth.store';
import { queryKeys } from '@/lib/query-keys';
import { connectNotificationSocket, resolveSocketUrl } from '@/sockets/socket-client';
import type { NotificationItem } from '../types/notification.types';

export function useNotificationSocket(options: { enabled?: boolean } = {}) {
  const accessToken = useAuthStore((s) => s.accessToken);
  const revision = useAuthStore((s) => s.sessionRevision);
  const queryClient = useQueryClient();
  const seenIdsRef = useRef<Set<string>>(new Set());
  const active = (options.enabled ?? true) && Boolean(accessToken);

  useEffect(() => {
    seenIdsRef.current.clear();
  }, [revision]);

  useEffect(() => {
    if (!active || !accessToken) return;

    const refresh = () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.notificationsRoot(revision) });
    };

    const handleNotification = (notification: NotificationItem) => {
      if (notification?.id && seenIdsRef.current.has(notification.id)) return;
      if (notification?.id) {
        seenIdsRef.current.add(notification.id);
      }
      refresh();
    };

    return connectNotificationSocket({
      url: resolveSocketUrl(),
      token: accessToken,
      onConnect: refresh,
      onNotification: handleNotification,
    });
  }, [active, accessToken, revision, queryClient]);
}
