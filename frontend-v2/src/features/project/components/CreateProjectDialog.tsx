import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { useAuthStore } from '@/app/store/auth.store';
import { FormErrorBanner } from '@/components/common/FormErrorBanner';
import { queryKeys } from '@/lib/query-keys';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { createProject } from '@/features/project/api/project.api';
import { listWorkspaceMembers } from '@/features/workspace/api/workspace.api';
import { extractApiErrorMessage } from '@/services/api-client';

const createProjectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Project name is required')
    .max(100, 'Project name must be 100 characters or fewer'),
  managerId: z.string().min(1, 'Project manager is required'),
});

type CreateProjectForm = z.infer<typeof createProjectSchema>;

export interface CreateProjectDialogProps {
  workspaceId: string;
  open: boolean;
  onClose: () => void;
}

export function CreateProjectDialog({ workspaceId, open, onClose }: CreateProjectDialogProps) {
  const user = useAuthStore((s) => s.user);
  const revision = useAuthStore((s) => s.sessionRevision);
  const queryClient = useQueryClient();
  const [serverError, setServerError] = useState<string | null>(null);

  const membersQuery = useQuery({
    queryKey: queryKeys.workspaceMembers(revision, workspaceId),
    queryFn: () => listWorkspaceMembers(workspaceId),
    enabled: open && Boolean(workspaceId),
  });

  const members = membersQuery.data?.data ?? [];

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateProjectForm>({
    resolver: zodResolver(createProjectSchema),
    values: {
      name: '',
      managerId: user?.id ?? members[0]?.userId ?? '',
    },
  });

  const mutation = useMutation({
    mutationFn: (values: CreateProjectForm) =>
      createProject(workspaceId, { name: values.name, managerId: values.managerId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.projects(revision, workspaceId) });
      reset();
      setServerError(null);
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
      title="Create project"
      description="Set up a new project in this workspace."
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
            <span className="text-xs font-semibold text-on-surface">Project name</span>
            <Input
              type="text"
              placeholder="e.g., Q4 Platform Migration"
              hasError={Boolean(errors.name)}
              {...register('name')}
            />
            {errors.name && (
              <span role="alert" className="text-xs text-error">
                {errors.name.message}
              </span>
            )}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-on-surface">Project manager</span>
            <select
              aria-invalid={Boolean(errors.managerId) || undefined}
              className="w-full rounded-[var(--radius-default)] border border-outline-variant bg-surface-container-lowest px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              {...register('managerId')}
            >
              {members.length > 0 ? (
                members.map((m) => (
                  <option key={m.userId} value={m.userId}>
                    {m.user.displayName} ({m.role})
                  </option>
                ))
              ) : user ? (
                <option value={user.id}>{user.displayName || user.email}</option>
              ) : (
                <option value="">Select manager...</option>
              )}
            </select>
            {errors.managerId && (
              <span role="alert" className="text-xs text-error">
                {errors.managerId.message}
              </span>
            )}
          </label>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button variant="tertiary" onClick={handleClose} disabled={mutation.isPending}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={mutation.isPending}>
              Create Project
            </Button>
          </div>
        </form>
      </div>
    </Dialog>
  );
}
