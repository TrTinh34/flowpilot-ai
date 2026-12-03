import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useUiStore } from '@/app/store/ui.store';
import { Card, CardContent } from '@/components/ui/card';
import { TaskDetailContent } from '@/features/task/components/TaskDetailContent';
import { useTaskDetailOrchestration } from '@/features/task/hooks/useTaskDetailOrchestration';

export function TaskDetailPage() {
  const { taskId = '' } = useParams();
  const { taskQuery, membersQuery } = useTaskDetailOrchestration(taskId);
  const projectId = taskQuery.data?.projectId;
  const activeWorkspaceId = useUiStore((s) => s.activeWorkspaceId);
  const setActiveWorkspaceId = useUiStore((s) => s.setActiveWorkspaceId);

  useEffect(() => {
    const wsId = membersQuery.data?.project?.workspaceId;
    if (wsId && wsId !== activeWorkspaceId) {
      setActiveWorkspaceId(wsId);
    }
  }, [membersQuery.data?.project?.workspaceId, activeWorkspaceId, setActiveWorkspaceId]);

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-medium text-on-surface-variant">
          {projectId ? (
            <Link
              to={`/projects/${projectId}/board`}
              className="inline-flex items-center gap-1 text-primary hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to Project Board
            </Link>
          ) : (
            <Link
              to="/my-tasks"
              className="inline-flex items-center gap-1 text-primary hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to My Tasks
            </Link>
          )}
        </div>
      </div>

      <Card variant="elevated" className="p-6">
        <CardContent className="mt-0">
          <TaskDetailContent key={taskId} taskId={taskId} />
        </CardContent>
      </Card>
    </div>
  );
}
