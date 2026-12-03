import { cn } from '@/utils/cn.util';

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'DONE';

const STATUS_MAP: Record<TaskStatus, { label: string; className: string }> = {
  TODO: {
    label: 'To Do',
    className: 'bg-surface-container-high text-on-surface-variant',
  },
  IN_PROGRESS: {
    label: 'In Progress',
    className: 'bg-warning-container text-on-warning-container',
  },
  IN_REVIEW: {
    label: 'In Review',
    className: 'bg-surface-variant text-primary',
  },
  DONE: {
    label: 'Done',
    className: 'bg-success-container text-on-success-container',
  },
};

export function StatusBadge({ status, className }: { status: TaskStatus; className?: string }) {
  const cfg = STATUS_MAP[status];
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold leading-4',
        cfg.className,
        className,
      )}
    >
      {cfg.label}
    </span>
  );
}
