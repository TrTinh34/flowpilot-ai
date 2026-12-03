import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, X } from 'lucide-react';
import { TaskDetailContent } from '@/features/task/components/TaskDetailContent';

export interface TaskInspectorDrawerProps {
  taskId: string | null;
  onClose: () => void;
}

export function TaskInspectorDrawer({ taskId, onClose }: TaskInspectorDrawerProps) {
  useEffect(() => {
    if (!taskId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [taskId, onClose]);

  if (!taskId) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-on-background/40"
      role="dialog"
      aria-modal="true"
      aria-label="Task inspector"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-full w-full max-w-2xl flex-col bg-surface-container-lowest shadow-[var(--shadow-overlay)] border-l border-outline-variant/60">
        <div className="flex items-center justify-between border-b border-outline-variant/40 px-5 py-3.5">
          <div className="flex items-center gap-3">
            <h2 className="font-headline text-base font-semibold text-on-surface">Task Inspector</h2>
            <Link
              to={`/tasks/${taskId}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              Open full page <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close inspector"
            className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-default)] text-on-surface-variant hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <TaskDetailContent key={taskId} taskId={taskId} />
        </div>
      </div>
    </div>
  );
}
