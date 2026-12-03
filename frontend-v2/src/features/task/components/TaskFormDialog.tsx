import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/app/store/auth.store';
import { FormErrorBanner } from '@/components/common/FormErrorBanner';
import { queryKeys } from '@/lib/query-keys';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Input, Textarea } from '@/components/ui/input';
import { getProjectMembers } from '@/features/project/api/project.api';
import { createTask, updateTask } from '@/features/task/api/task.api';
import { taskFormSchema, type TaskFormValues } from '@/features/task/schemas/task.schema';
import { taskPriorities, type Task } from '@/features/task/types/task.types';
import { extractApiErrorMessage } from '@/services/api-client';

export interface TaskFormDialogProps {
  projectId: string;
  open: boolean;
  onClose: () => void;
  task?: Task | null;
}

function toDateInputValue(iso: string | null | undefined): string {
  if (!iso) return '';
  return iso.slice(0, 10);
}

export function TaskFormDialog({ projectId, open, onClose, task }: TaskFormDialogProps) {
  const isEdit = Boolean(task);
  const revision = useAuthStore((s) => s.sessionRevision);
  const queryClient = useQueryClient();
  const [serverError, setServerError] = useState<string | null>(null);

  const membersQuery = useQuery({
    queryKey: queryKeys.projectMembers(revision, projectId),
    queryFn: () => getProjectMembers(projectId),
    enabled: open && Boolean(projectId),
  });

  const members = membersQuery.data?.data ?? [];

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      title: task?.title ?? '',
      description: task?.description ?? '',
      priority: task?.priority ?? 'MEDIUM',
      assigneeId: task?.assigneeId ?? '',
      dueDate: toDateInputValue(task?.dueDate),
    },
  });

  useEffect(() => {
    if (!open) return;
    reset({
      title: task?.title ?? '',
      description: task?.description ?? '',
      priority: task?.priority ?? 'MEDIUM',
      assigneeId: task?.assigneeId ?? '',
      dueDate: toDateInputValue(task?.dueDate),
    });
  }, [open, task, reset]);

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.boardTasks(revision, projectId) });
    queryClient.invalidateQueries({ queryKey: ['project', revision, projectId, 'tasks'] });
    queryClient.invalidateQueries({ queryKey: ['workspace', revision] });
    queryClient.invalidateQueries({ queryKey: queryKeys.projectMetrics(revision, projectId) });
    queryClient.invalidateQueries({ queryKey: queryKeys.projectAudit(revision, projectId) });
    if (task?.id) {
      queryClient.invalidateQueries({ queryKey: queryKeys.taskDetail(revision, task.id) });
    }
  };

  const mutation = useMutation({
    mutationFn: (values: TaskFormValues) => {
      const fields = {
        title: values.title,
        description: values.description,
        priority: values.priority,
        assigneeId: values.assigneeId ? values.assigneeId : null,
        dueDate: values.dueDate ? values.dueDate : null,
      };
      if (task) {
        return updateTask(task.id, { ...fields, version: task.version });
      }
      return createTask(projectId, fields);
    },
    onSuccess: () => {
      invalidateAll();
      setServerError(null);
      reset();
      onClose();
    },
    onError: (err) => {
      setServerError(extractApiErrorMessage(err));
    },
  });

  const handleClose = () => {
    setServerError(null);
    reset();
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      title={isEdit ? 'Edit task' : 'Create new task'}
      description={
        isEdit
          ? 'Update task details, priority, assignee, or due date.'
          : 'Add a new task to this project.'
      }
    >
      <div className="space-y-4">
        <FormErrorBanner message={serverError} />

        <form
          onSubmit={handleSubmit((values) => {
            setServerError(null);
            mutation.mutate(values);
          })}
          noValidate
          className="space-y-4"
        >
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-on-surface">Task title</span>
            <Input
              type="text"
              placeholder="e.g., Finalize API rate limiting"
              hasError={Boolean(errors.title)}
              {...register('title')}
            />
            {errors.title && (
              <span role="alert" className="text-xs text-error">
                {errors.title.message}
              </span>
            )}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-on-surface">Description</span>
            <Textarea
              rows={3}
              placeholder="Describe acceptance criteria and implementation notes..."
              hasError={Boolean(errors.description)}
              {...register('description')}
            />
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-on-surface">Priority</span>
              <select
                className="w-full rounded-[var(--radius-default)] border border-outline-variant bg-surface-container-lowest px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                {...register('priority')}
              >
                {taskPriorities.map((p) => (
                  <option key={p} value={p}>
                    {p.charAt(0) + p.slice(1).toLowerCase()}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-on-surface">Due date</span>
              <Input type="date" hasError={Boolean(errors.dueDate)} {...register('dueDate')} />
              {errors.dueDate && (
                <span role="alert" className="text-xs text-error">
                  {errors.dueDate.message}
                </span>
              )}
            </label>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-on-surface">Assignee</span>
            <select
              className="w-full rounded-[var(--radius-default)] border border-outline-variant bg-surface-container-lowest px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              {...register('assigneeId')}
            >
              <option value="">Unassigned</option>
              {members.map((m) => (
                <option key={m.userId} value={m.userId}>
                  {m.user.displayName} ({m.role})
                </option>
              ))}
            </select>
          </label>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button variant="tertiary" onClick={handleClose} disabled={mutation.isPending}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={mutation.isPending}>
              {isEdit ? 'Save Changes' : 'Create Task'}
            </Button>
          </div>
        </form>
      </div>
    </Dialog>
  );
}
