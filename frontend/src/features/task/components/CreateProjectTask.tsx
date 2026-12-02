import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/app/store/auth.store';
import { FormErrorBanner } from '@/components/common/FormErrorBanner';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { projectOverviewKey } from '@/features/dashboard/api/dashboard.api';
import type { ProjectMember } from '@/features/project/api/project.api';
import { extractApiErrorMessage } from '@/services/api-client';
import { createTask } from '../api/task.api';
import type { TaskFields } from '../types/task.types';
import { TaskForm } from './TaskForm';

export function CreateProjectTask({
  projectId,
  members,
}: {
  projectId: string;
  members: ProjectMember[];
}) {
  const revision = useAuthStore((state) => state.sessionRevision);
  const [createOpen, setCreateOpen] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const create = useMutation({
    mutationFn: (fields: TaskFields) => createTask(projectId, fields),
    onSuccess: async (task) => {
      await queryClient.invalidateQueries({ queryKey: projectOverviewKey(revision, projectId) });
      await queryClient.invalidateQueries({ queryKey: ['project-tasks', revision, projectId] });
      await queryClient.invalidateQueries({ queryKey: ['my-tasks', revision] });
      await queryClient.invalidateQueries({ queryKey: ['project-board', revision, projectId] });
      setCreateOpen(false);
      navigate(`/tasks/${task.id}`);
    },
  });

  return (
    <Dialog
      title="Create task"
      description="Add a task to this project."
      open={createOpen}
      onOpenChange={(open) => {
        setCreateOpen(open);
        if (!open) create.reset();
      }}
      busy={create.isPending}
      trigger={<Button type="button">Create task</Button>}
    >
      <div className="mt-4 space-y-3">
        <FormErrorBanner
          message={create.isError ? extractApiErrorMessage(create.error) : undefined}
        />
        <TaskForm
          members={members}
          label="Create task"
          pending={create.isPending}
          onSubmit={(input) => create.mutate(input)}
        />
      </div>
    </Dialog>
  );
}
