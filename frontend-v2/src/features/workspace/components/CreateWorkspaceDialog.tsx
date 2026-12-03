import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { useAuthStore } from '@/app/store/auth.store';
import { useUiStore } from '@/app/store/ui.store';
import { queryKeys } from '@/lib/query-keys';
import { FormErrorBanner } from '@/components/common/FormErrorBanner';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { createWorkspace } from '@/features/workspace/api/workspace.api';
import { extractApiErrorMessage } from '@/services/api-client';

const createWorkspaceSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Workspace name is required')
    .max(80, 'Workspace name must be 80 characters or fewer'),
});

type CreateWorkspaceForm = z.infer<typeof createWorkspaceSchema>;

export interface CreateWorkspaceDialogProps {
  open: boolean;
  onClose: () => void;
  onCreated?: (workspaceId: string) => void;
}

export function CreateWorkspaceDialog({ open, onClose, onCreated }: CreateWorkspaceDialogProps) {
  const revision = useAuthStore((s) => s.sessionRevision);
  const queryClient = useQueryClient();
  const setActiveWorkspaceId = useUiStore((s) => s.setActiveWorkspaceId);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateWorkspaceForm>({
    resolver: zodResolver(createWorkspaceSchema),
    defaultValues: { name: '' },
  });

  const mutation = useMutation({
    mutationFn: (values: CreateWorkspaceForm) => createWorkspace(values.name),
    onSuccess: (ws) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.workspaces(revision) });
      setActiveWorkspaceId(ws.id);
      reset();
      setServerError(null);
      onCreated?.(ws.id);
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
      title="Create workspace"
      description="Create a shared workspace for your team's projects and tasks."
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
            <span className="text-xs font-semibold text-on-surface">Workspace name</span>
            <Input
              type="text"
              placeholder="e.g., Northstar Labs"
              hasError={Boolean(errors.name)}
              {...register('name')}
            />
            <span className="text-xs text-on-surface-variant">
              You will be assigned as the Workspace Owner.
            </span>
            {errors.name && (
              <span role="alert" className="text-xs text-error">
                {errors.name.message}
              </span>
            )}
          </label>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button variant="tertiary" onClick={handleClose} disabled={mutation.isPending}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={mutation.isPending}>
              Create Workspace
            </Button>
          </div>
        </form>
      </div>
    </Dialog>
  );
}
