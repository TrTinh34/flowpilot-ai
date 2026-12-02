import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { History } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { Pagination } from '@/components/common/Pagination';
import { extractApiErrorMessage } from '@/services/api-client';
import { listProjectAudit, projectOverviewKey } from '../api/dashboard.api';

const actions: Record<string, string> = {
  PROJECT_CREATED: 'Created project',
  PROJECT_UPDATED: 'Updated project',
  PROJECT_ARCHIVED: 'Archived project',
  PROJECT_MEMBER_ADDED: 'Added project member',
  TASK_CREATED: 'Created task',
  TASK_UPDATED: 'Updated task',
  TASK_MOVED: 'Moved task',
};
const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

export function AuditLogTable({ projectId, revision }: { projectId: string; revision: number }) {
  const [page, setPage] = useState(0);
  const audit = useQuery({
    queryKey: [...projectOverviewKey(revision, projectId), 'audit', page],
    queryFn: ({ signal }) => listProjectAudit(projectId, page, signal),
    retry: false,
  });
  const forbidden = isAxiosError(audit.error) && audit.error.response?.status === 403;

  return (
    <section aria-labelledby="audit-log" className="min-w-0 space-y-3 border-t border-border pt-4">
      <h3 id="audit-log" className="text-card-title">
        Audit log
      </h3>
      {audit.isPending && <LoadingState label="Loading audit log" variant="list" />}
      {audit.isError && (
        <ErrorState
          headingLevel="h3"
          title={forbidden ? 'Audit log access denied' : 'Could not load audit log'}
          message={extractApiErrorMessage(audit.error)}
          onRetry={forbidden ? undefined : () => void audit.refetch()}
        />
      )}
      {audit.isSuccess && (
        <>
          {audit.data.data.length ? (
            <ol className="divide-y divide-border">
              {audit.data.data.map((event) => (
                <li
                  key={event.id}
                  className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-start gap-x-3 gap-y-1 py-3 sm:grid-cols-[auto_minmax(0,1fr)_auto]"
                >
                  <span
                    className="grid size-8 place-items-center rounded-[var(--radius)] bg-muted text-muted-foreground"
                    aria-hidden="true"
                  >
                    <History className="size-4" />
                  </span>
                  <div className="min-w-0 wrap-anywhere">
                    <p className="text-sm font-medium">
                      {actions[event.action] ?? event.action.replaceAll('_', ' ')}
                    </p>
                    <p className="text-secondary">{event.actorName}</p>
                    {event.targetType === 'TASK' && (
                      <Link
                        to={`/tasks/${event.targetId}`}
                        className="text-xs font-medium text-action-link hover:underline"
                      >
                        View task
                      </Link>
                    )}
                  </div>
                  <time
                    className="col-start-2 text-xs tabular-nums text-muted-foreground sm:col-start-3"
                    dateTime={event.createdAt}
                  >
                    {dateFormat.format(new Date(event.createdAt))}
                  </time>
                </li>
              ))}
            </ol>
          ) : (
            <EmptyState compact headingLevel="h3" title="No audit events on this page." />
          )}
          <Pagination
            label="Audit log pagination"
            page={page}
            hasNext={audit.data.hasNext}
            onPageChange={setPage}
          />
        </>
      )}
    </section>
  );
}
