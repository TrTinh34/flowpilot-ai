import { useRef, useState } from 'react';
import { Check, Copy, Download, Paperclip, Plus, Send, Upload } from 'lucide-react';
import { ErrorState } from '@/components/common/ErrorState';
import { FormErrorBanner } from '@/components/common/FormErrorBanner';
import { LoadingState } from '@/components/common/LoadingState';
import { PriorityBadge } from '@/components/common/PriorityBadge';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';
import { BOARD_COLUMNS } from '@/features/board/domain/board.rules';
import { useTaskDetailOrchestration } from '@/features/task/hooks/useTaskDetailOrchestration';
import {
  taskPriorities,
  type TaskDetail,
  type TaskPriority,
  type TaskStatus,
} from '@/features/task/types/task.types';
import { extractApiErrorMessage } from '@/services/api-client';

export interface TaskDetailContentProps {
  taskId: string;
}

export function TaskDetailContent({ taskId }: TaskDetailContentProps) {
  const orchestration = useTaskDetailOrchestration(taskId);
  const { taskQuery } = orchestration;

  if (taskQuery.isLoading) {
    return <LoadingState label="Loading task details..." />;
  }

  if (taskQuery.isError || !taskQuery.data) {
    return (
      <ErrorState
        title="Unable to load task"
        message={taskQuery.error ? extractApiErrorMessage(taskQuery.error) : 'Task not found.'}
        onRetry={() => taskQuery.refetch()}
      />
    );
  }

  return (
    <TaskDetailLoaded
      key={`${taskQuery.data.id}-${taskQuery.data.version}`}
      task={taskQuery.data}
      orchestration={orchestration}
    />
  );
}

function TaskDetailLoaded({
  task,
  orchestration,
}: {
  task: TaskDetail;
  orchestration: ReturnType<typeof useTaskDetailOrchestration>;
}) {
  const {
    membersQuery,
    commentsQuery,
    attachmentsQuery,
    updateMutation,
    statusMutation,
    addSubtaskMutation,
    postCommentMutation,
    uploadMutation,
    downloadAttachment,
  } = orchestration;

  const members = membersQuery.data?.data ?? [];
  const comments = commentsQuery.data?.data ?? [];
  const attachments = attachmentsQuery.data?.data ?? [];

  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);
  const [priority, setPriority] = useState<TaskPriority>(task.priority);
  const [assigneeId, setAssigneeId] = useState(task.assigneeId ?? '');
  const [dueDate, setDueDate] = useState(task.dueDate ? task.dueDate.slice(0, 10) : '');
  const [subtaskTitle, setSubtaskTitle] = useState('');
  const [commentBody, setCommentBody] = useState('');
  const [copied, setCopied] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const completedSubtasks = task.subtasks.filter((s) => s.status === 'DONE').length;

  const handleSave = async () => {
    if (!title.trim()) {
      setActionError('Task title is required.');
      return;
    }
    setActionError(null);
    try {
      await updateMutation.mutateAsync({
        version: task.version,
        title: title.trim(),
        description: description.trim(),
        priority,
        assigneeId: assigneeId || null,
        dueDate: dueDate || null,
      });
    } catch (err) {
      setActionError(extractApiErrorMessage(err));
    }
  };

  const handleStatusChange = async (nextStatus: TaskStatus) => {
    if (nextStatus === task.status) return;
    setActionError(null);
    try {
      await statusMutation.mutateAsync({
        status: nextStatus,
        position: 0,
        version: task.version,
      });
    } catch (err) {
      setActionError(extractApiErrorMessage(err));
    }
  };

  const handleAddSubtask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subtaskTitle.trim()) return;
    setActionError(null);
    try {
      await addSubtaskMutation.mutateAsync(subtaskTitle.trim());
      setSubtaskTitle('');
    } catch (err) {
      setActionError(extractApiErrorMessage(err));
    }
  };

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentBody.trim()) return;
    setActionError(null);
    try {
      await postCommentMutation.mutateAsync(commentBody.trim());
      setCommentBody('');
    } catch (err) {
      setActionError(extractApiErrorMessage(err));
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setActionError(null);
    try {
      await uploadMutation.mutateAsync(file);
    } catch (err) {
      setActionError(extractApiErrorMessage(err));
    } finally {
      e.target.value = '';
    }
  };

  const handleCopyLink = async () => {
    const url = `${window.location.origin}/tasks/${task.id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  return (
    <div className="space-y-6">
      <FormErrorBanner message={actionError} />

      {/* Top Metadata & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded bg-surface-container px-2 py-0.5 font-mono text-xs text-outline">
            {task.id.slice(0, 8)}
          </span>
          <StatusBadge status={task.status} />
          <PriorityBadge priority={task.priority} />
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleCopyLink}
            leftIcon={copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          >
            {copied ? 'Copied' : 'Copy Task Link'}
          </Button>
          <Button
            variant="primary"
            size="sm"
            isLoading={updateMutation.isPending}
            onClick={handleSave}
          >
            Save Changes
          </Button>
        </div>
      </div>

      {/* Editable Core Fields */}
      <div className="space-y-4">
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-on-surface">Title</span>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>

        <div className="grid gap-3 sm:grid-cols-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-on-surface">Status</span>
            <select
              aria-label="Task status"
              value={task.status}
              disabled={statusMutation.isPending}
              onChange={(e) => handleStatusChange(e.target.value as TaskStatus)}
              className="w-full rounded-[var(--radius-default)] border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none"
            >
              {BOARD_COLUMNS.map((c) => (
                <option key={c.status} value={c.status}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-on-surface">Priority</span>
            <select
              aria-label="Task priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              className="w-full rounded-[var(--radius-default)] border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none"
            >
              {taskPriorities.map((p) => (
                <option key={p} value={p}>
                  {p.charAt(0) + p.slice(1).toLowerCase()}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-on-surface">Assignee</span>
            <select
              aria-label="Task assignee"
              value={assigneeId}
              onChange={(e) => setAssigneeId(e.target.value)}
              className="w-full rounded-[var(--radius-default)] border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none"
            >
              <option value="">Unassigned</option>
              {members.map((m) => (
                <option key={m.userId} value={m.userId}>
                  {m.user.displayName}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-on-surface">Due date</span>
            <Input
              aria-label="Due date"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </label>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-on-surface">Description</span>
          <Textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add context, requirements, or links..."
          />
        </label>
      </div>

      {/* Subtasks */}
      <section className="space-y-3 border-t border-outline-variant/40 pt-4">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-base font-semibold text-on-surface">
            Subtasks ({completedSubtasks}/{task.subtasks.length})
          </h2>
        </div>

        {task.subtasks.length > 0 && (
          <ul className="space-y-1.5">
            {task.subtasks.map((sub) => (
              <li
                key={sub.id}
                className="flex items-center justify-between gap-2 rounded-[var(--radius-default)] border border-outline-variant/50 bg-surface-container-low/50 px-3 py-2 text-sm"
              >
                <span className="truncate text-on-surface">{sub.title}</span>
                <StatusBadge status={sub.status} />
              </li>
            ))}
          </ul>
        )}

        <form onSubmit={handleAddSubtask} className="flex items-center gap-2">
          <Input
            value={subtaskTitle}
            onChange={(e) => setSubtaskTitle(e.target.value)}
            placeholder="Add a subtask..."
            aria-label="New subtask title"
          />
          <Button
            type="submit"
            variant="secondary"
            size="sm"
            isLoading={addSubtaskMutation.isPending}
            leftIcon={<Plus className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            Add subtask
          </Button>
        </form>
      </section>

      {/* Attachments */}
      <section className="space-y-3 border-t border-outline-variant/40 pt-4">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-base font-semibold text-on-surface">
            Attachments ({attachments.length})
          </h2>
          <div>
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={handleUpload}
              aria-label="Upload attachment"
            />
            <Button
              variant="secondary"
              size="sm"
              isLoading={uploadMutation.isPending}
              onClick={() => fileInputRef.current?.click()}
              leftIcon={<Upload className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              Upload file
            </Button>
          </div>
        </div>

        {attachmentsQuery.isError ? (
          <p className="text-xs text-error">{extractApiErrorMessage(attachmentsQuery.error)}</p>
        ) : attachments.length === 0 ? (
          <p className="text-xs text-on-surface-variant">No attachments uploaded yet.</p>
        ) : (
          <ul className="space-y-1.5">
            {attachments.map((att) => (
              <li
                key={att.id}
                className="flex items-center justify-between gap-2 rounded-[var(--radius-default)] border border-outline-variant/50 bg-surface-container-low/50 px-3 py-2 text-xs"
              >
                <span className="flex items-center gap-2 truncate text-on-surface">
                  <Paperclip className="h-3.5 w-3.5 shrink-0 text-outline" aria-hidden="true" />
                  <span className="truncate">{att.filename}</span>
                </span>
                <Button
                  variant="tertiary"
                  size="sm"
                  onClick={() => downloadAttachment(att.id)}
                  leftIcon={<Download className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  Download
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Comments */}
      <section className="space-y-3 border-t border-outline-variant/40 pt-4">
        <h2 className="font-headline text-base font-semibold text-on-surface">
          Comments &amp; activity ({comments.length})
        </h2>

        {commentsQuery.isError ? (
          <p className="text-xs text-error">{extractApiErrorMessage(commentsQuery.error)}</p>
        ) : comments.length === 0 ? (
          <p className="text-xs text-on-surface-variant">No comments yet.</p>
        ) : (
          <ul className="space-y-2">
            {comments.map((c) => (
              <li
                key={c.id}
                className="rounded-[var(--radius-default)] border border-outline-variant/50 bg-surface-container-low/40 p-3 text-sm"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-on-surface">{c.authorName}</span>
                  <span className="font-mono text-[11px] text-outline tabular-nums">
                    {new Date(c.createdAt).toLocaleString()}
                  </span>
                </div>
                <p className="mt-1 text-on-surface-variant whitespace-pre-wrap">{c.body}</p>
              </li>
            ))}
          </ul>
        )}

        <form onSubmit={handlePostComment} className="space-y-2">
          <Textarea
            rows={2}
            value={commentBody}
            onChange={(e) => setCommentBody(e.target.value)}
            placeholder="Write a comment..."
            aria-label="Comment body"
          />
          <div className="flex justify-end">
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={postCommentMutation.isPending}
              leftIcon={<Send className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              Post Comment
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}
