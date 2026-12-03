import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Check, Mail, MessageSquare, UserPlus } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Chip } from '@/components/ui/chip';
import { useNotificationsFeed } from '@/features/notification/hooks/useNotificationsFeed';
import type { NotificationType } from '@/features/notification/types/notification.types';
import { extractApiErrorMessage } from '@/services/api-client';
import { cn } from '@/utils/cn.util';

const PAGE_SIZE = 20;

const TYPE_LABEL: Record<NotificationType, { label: string; icon: typeof Bell }> = {
  TASK_ASSIGNED: { label: 'Assignment', icon: Bell },
  TASK_UPDATED: { label: 'Task update', icon: Bell },
  TASK_COMMENT: { label: 'Comment', icon: MessageSquare },
  TASK_MENTION: { label: 'Mention', icon: Mail },
  INVITATION: { label: 'Invitation', icon: UserPlus },
};

function formatTimeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export function NotificationsPage() {
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [page, setPage] = useState(0);

  const {
    items,
    unreadCount,
    isLoading,
    isError,
    error,
    refetch,
    markRead,
    markAllRead,
    isMutating,
  } = useNotificationsFeed({ page, size: PAGE_SIZE, unreadOnly: filter === 'unread' });

  const hasNext = items.length >= PAGE_SIZE;

  return (
    <div className="mx-auto max-w-[1000px] space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl md:text-3xl font-bold tracking-tight text-on-surface">
            Notifications
          </h1>
          <p className="mt-1 text-sm text-on-surface-variant">
            Real-time updates for task assignments, comments, mentions, and invitations.
          </p>
        </div>
        {unreadCount > 0 && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={isMutating}
            onClick={() => markAllRead()}
            leftIcon={<Check className="h-4 w-4" aria-hidden="true" />}
          >
            Mark all as read
          </Button>
        )}
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Notification filter">
        <Chip
          selected={filter === 'all'}
          onClick={() => {
            setFilter('all');
            setPage(0);
          }}
        >
          All ({items.length})
        </Chip>
        <Chip
          selected={filter === 'unread'}
          onClick={() => {
            setFilter('unread');
            setPage(0);
          }}
        >
          Unread ({unreadCount})
        </Chip>
      </div>

      {isError ? (
        <ErrorState
          title="Could not load notifications"
          message={extractApiErrorMessage(error)}
          onRetry={() => void refetch()}
        />
      ) : isLoading ? (
        <LoadingState label="Loading notifications..." />
      ) : items.length === 0 ? (
        <EmptyState
          title={filter === 'unread' ? 'No unread notifications' : 'You are all caught up'}
          description={
            filter === 'unread'
              ? 'All notifications have been marked as read.'
              : 'New assignments, comments, mentions, and invitations will appear here.'
          }
          icon={<Bell className="h-6 w-6 text-primary" aria-hidden="true" />}
        />
      ) : (
        <Card variant="elevated" className="divide-y divide-outline-variant/40 overflow-hidden p-0">
          {items.map((item) => {
            const meta = TYPE_LABEL[item.type] ?? TYPE_LABEL.TASK_UPDATED;
            const Icon = meta.icon;
            const destination = item.taskId
              ? `/tasks/${item.taskId}`
              : item.projectId
                ? `/projects/${item.projectId}/overview`
                : null;
            const actionLabel = item.taskId ? 'Open Task' : item.projectId ? 'Open Project' : null;

            return (
              <div
                key={item.id}
                className={cn(
                  'flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between',
                  !item.isRead ? 'bg-surface-variant/35' : 'bg-surface-container-lowest',
                )}
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <span
                    aria-hidden="true"
                    className={cn(
                      'mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full',
                      !item.isRead ? 'bg-tertiary' : 'bg-transparent border border-outline-variant',
                    )}
                  />
                  <div className="min-w-0 space-y-1">
                    <p
                      className={cn(
                        'text-sm leading-snug text-on-surface',
                        !item.isRead ? 'font-semibold' : 'font-normal',
                      )}
                    >
                      {item.message}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-on-surface-variant">
                      <span className="inline-flex items-center gap-1">
                        <Icon className="h-3 w-3" aria-hidden="true" />
                        {meta.label}
                      </span>
                      <span>·</span>
                      <span>{formatTimeAgo(item.createdAt)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2 pl-6 sm:pl-0">
                  {!item.isRead && (
                    <Button
                      type="button"
                      variant="tertiary"
                      size="sm"
                      disabled={isMutating}
                      onClick={() => markRead(item.id)}
                    >
                      Mark read
                    </Button>
                  )}
                  {destination && actionLabel && (
                    <Link
                      to={destination}
                      onClick={() => {
                        if (!item.isRead) markRead(item.id);
                      }}
                    >
                      <Button type="button" variant="secondary" size="sm">
                        {actionLabel}
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </Card>
      )}

      {(page > 0 || hasNext) && (
        <div className="flex items-center justify-between pt-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={page === 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
          >
            Previous
          </Button>
          <span className="font-mono text-xs text-outline">Page {page + 1}</span>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={!hasNext}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
