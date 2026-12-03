import type { Socket } from 'socket.io-client';
import type { NotificationItem } from '@/features/notification/types/notification.types';
import { env } from '@/lib/env';

export interface NotificationSocketOptions {
  url: string;
  token: string;
  onNotification: (notification: NotificationItem) => void;
  onConnect: () => void;
}

export function resolveSocketUrl(): string {
  const explicit = import.meta.env.VITE_SOCKET_URL?.trim();
  if (explicit) return explicit;
  return env.backendOrigin;
}

export function connectNotificationSocket({
  url,
  token,
  onNotification,
  onConnect,
}: NotificationSocketOptions): () => void {
  let disposed = false;
  let socket: Socket | undefined;

  void import('socket.io-client').then(({ io }) => {
    if (disposed) return;
    const instance = io(url, {
      auth: { token },
      withCredentials: true,
      autoConnect: true,
      transports: ['websocket', 'polling'],
    });
    socket = instance;
    instance.on('connect', onConnect);
    instance.on('notification:new', onNotification);
  });

  return () => {
    disposed = true;
    socket?.off('connect', onConnect);
    socket?.off('notification:new', onNotification);
    socket?.disconnect();
  };
}
