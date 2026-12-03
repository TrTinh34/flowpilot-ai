import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

vi.mock('@/features/notification/api/notification.api', () => ({
  listNotifications: vi.fn().mockResolvedValue({ data: [], page: 0, size: 20, unreadCount: 0 }),
  markNotificationRead: vi.fn().mockResolvedValue(undefined),
  markAllNotificationsRead: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('@/sockets/socket-client', () => ({
  resolveSocketUrl: vi.fn().mockReturnValue('http://localhost:3000'),
  connectNotificationSocket: vi.fn().mockReturnValue(() => {}),
}));
