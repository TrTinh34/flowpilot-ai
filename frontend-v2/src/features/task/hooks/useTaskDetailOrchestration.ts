import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/app/store/auth.store';
import {
  getAttachmentDownload,
  listAttachments,
  listComments,
  postComment,
  uploadAttachment,
} from '@/features/collaboration/api/collaboration.api';
import { moveBoardTask } from '@/features/board/api/board.api';
import { getProjectMembers } from '@/features/project/api/project.api';
import { createTask, getTask, updateTask } from '@/features/task/api/task.api';
import type { TaskFields, TaskStatus } from '@/features/task/types/task.types';
import { queryKeys } from '@/lib/query-keys';

export function useTaskDetailOrchestration(taskId: string) {
  const revision = useAuthStore((s) => s.sessionRevision);
  const queryClient = useQueryClient();

  const taskQuery = useQuery({
    queryKey: queryKeys.taskDetail(revision, taskId),
    queryFn: () => getTask(taskId),
    enabled: Boolean(taskId),
  });

  const projectId = taskQuery.data?.projectId ?? '';

  const membersQuery = useQuery({
    queryKey: queryKeys.projectMembers(revision, projectId),
    queryFn: () => getProjectMembers(projectId),
    enabled: Boolean(projectId),
  });

  const commentsQuery = useQuery({
    queryKey: queryKeys.taskComments(revision, taskId),
    queryFn: () => listComments(taskId, 0),
    enabled: Boolean(taskId),
  });

  const attachmentsQuery = useQuery({
    queryKey: queryKeys.taskAttachments(revision, taskId),
    queryFn: () => listAttachments(taskId, 0),
    enabled: Boolean(taskId),
  });

  const invalidateTaskRelated = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.taskDetail(revision, taskId) });
    queryClient.invalidateQueries({ queryKey: ['workspace', revision] });
    if (projectId) {
      queryClient.invalidateQueries({ queryKey: queryKeys.boardTasks(revision, projectId) });
      queryClient.invalidateQueries({ queryKey: ['project', revision, projectId, 'tasks'] });
      queryClient.invalidateQueries({ queryKey: queryKeys.projectMetrics(revision, projectId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.projectAudit(revision, projectId) });
    }
  };

  const updateMutation = useMutation({
    mutationFn: (fields: TaskFields & { version: number }) => updateTask(taskId, fields),
    onSuccess: invalidateTaskRelated,
  });

  const statusMutation = useMutation({
    mutationFn: (input: { status: TaskStatus; position: number; version: number }) =>
      moveBoardTask({ taskId, ...input }),
    onSuccess: invalidateTaskRelated,
  });

  const addSubtaskMutation = useMutation({
    mutationFn: (title: string) =>
      createTask(projectId, {
        title,
        description: '',
        priority: 'MEDIUM',
        assigneeId: null,
        dueDate: null,
        parentId: taskId,
      }),
    onSuccess: invalidateTaskRelated,
  });

  const postCommentMutation = useMutation({
    mutationFn: (body: string) => postComment(taskId, { body, mentionIds: [] }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.taskComments(revision, taskId) });
    },
  });

  const uploadMutation = useMutation({
    mutationFn: (file: File) => uploadAttachment(taskId, file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.taskAttachments(revision, taskId) });
    },
  });

  const downloadAttachment = async (attachmentId: string) => {
    const url = await getAttachmentDownload(attachmentId);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return {
    taskQuery,
    membersQuery,
    commentsQuery,
    attachmentsQuery,
    updateMutation,
    statusMutation,
    addSubtaskMutation,
    postCommentMutation,
    uploadMutation,
    downloadAttachment,
    invalidateTaskRelated,
  };
}
