import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, FolderKanban, Sparkles } from 'lucide-react';
import { useAuthStore } from '@/app/store/auth.store';
import { useUiStore } from '@/app/store/ui.store';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AiDraftReview } from '@/features/ai/components/AiDraftReview';
import { AiPlannerStudio } from '@/features/ai/components/AiPlannerStudio';
import { useAiPlannerOrchestration } from '@/features/ai/hooks/useAiPlannerOrchestration';
import { listProjects, type Project } from '@/features/project/api/project.api';
import { listWorkspaces } from '@/features/workspace/api/workspace.api';
import { queryKeys } from '@/lib/query-keys';
import { extractApiErrorMessage } from '@/services/api-client';

export function AiPlannerPage() {
  const revision = useAuthStore((s) => s.sessionRevision);
  const activeWorkspaceId = useUiStore((s) => s.activeWorkspaceId);

  const workspacesQuery = useQuery({
    queryKey: queryKeys.workspaces(revision),
    queryFn: () => listWorkspaces(0),
  });

  const workspaces = workspacesQuery.data?.data ?? [];
  const effectiveWorkspaceId =
    workspaces.find((w) => w.id === activeWorkspaceId)?.id ?? workspaces[0]?.id ?? '';

  const projectsQuery = useQuery({
    queryKey: queryKeys.projects(revision, effectiveWorkspaceId),
    queryFn: () => listProjects(effectiveWorkspaceId, 0),
    enabled: Boolean(effectiveWorkspaceId),
  });

  const projects = projectsQuery.data?.data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-primary">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            AI PLANNER STUDIO
          </span>
          <h1 className="font-headline text-2xl md:text-3xl font-bold tracking-tight text-on-surface">
            AI Planner Studio
          </h1>
          <p className="mt-1 text-sm text-on-surface-variant">
            Generate, review, and confirm structured project tasks scoped to your active workspace.
          </p>
        </div>
      </div>

      {!effectiveWorkspaceId ? (
        <EmptyState
          title="No workspace selected"
          description="Create or select a workspace before using AI Planner."
          icon={<FolderKanban className="h-5 w-5" aria-hidden="true" />}
        />
      ) : projectsQuery.isLoading ? (
        <LoadingState label="Loading workspace projects..." />
      ) : projectsQuery.isError ? (
        <ErrorState
          title="Unable to load projects"
          message={extractApiErrorMessage(projectsQuery.error)}
          onRetry={() => projectsQuery.refetch()}
        />
      ) : projects.length === 0 ? (
        <EmptyState
          title="No projects in this workspace"
          description="Create a project in the active workspace first, then return to AI Planner to generate tasks."
          icon={<FolderKanban className="h-5 w-5" aria-hidden="true" />}
          action={
            <Link to={`/workspaces/${effectiveWorkspaceId}/projects`}>
              <Button variant="primary">Go to Projects Directory</Button>
            </Link>
          }
        />
      ) : (
        <AiPlannerWorkspaceBound
          key={`${revision}-${effectiveWorkspaceId}`}
          revision={revision}
          workspaceId={effectiveWorkspaceId}
          projects={projects}
        />
      )}
    </div>
  );
}

function AiPlannerWorkspaceBound({
  revision,
  workspaceId,
  projects,
}: {
  revision: number;
  workspaceId: string;
  projects: Project[];
}) {
  const [selectedProjectId, setSelectedProjectId] = useState(projects[0]?.id ?? '');
  const validProject = projects.find((p) => p.id === selectedProjectId) ?? projects[0];
  const projectId = validProject?.id ?? '';

  const orchestration = useAiPlannerOrchestration(revision, workspaceId, projectId);

  if (orchestration.confirmedTaskIds) {
    return (
      <Card variant="elevated" className="p-6">
        <CardHeader>
          <div className="flex items-center gap-2 text-success">
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            <CardTitle className="text-lg">
              Plan confirmed: {orchestration.confirmedTaskIds.length} tasks added to{' '}
              {validProject.name}
            </CardTitle>
          </div>
          <CardDescription>
            All confirmed tasks have been persisted to the project and workspace metrics are updated.
          </CardDescription>
        </CardHeader>
        <CardContent className="mt-4 flex flex-wrap items-center gap-3">
          <Link to={`/projects/${projectId}/board`}>
            <Button variant="primary">Open Kanban Board</Button>
          </Link>
          <Link to={`/projects/${projectId}/tasks`}>
            <Button variant="secondary">View Task List</Button>
          </Link>
          <Button variant="tertiary" onClick={orchestration.resetToBrief}>
            Plan Another Brief
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (orchestration.plan?.status === 'READY' && orchestration.plan.draft) {
    return (
      <AiDraftReview
        projectName={validProject.name}
        draft={orchestration.plan.draft}
        isConfirming={orchestration.isConfirming}
        confirmError={orchestration.confirmError}
        onConfirm={orchestration.confirmDraft}
        onEditBrief={orchestration.resetToBrief}
        onDiscard={orchestration.resetToBrief}
      />
    );
  }

  return (
    <AiPlannerStudio
      projects={projects}
      selectedProjectId={projectId}
      onSelectProject={(nextId) => {
        setSelectedProjectId(nextId);
        orchestration.resetToBrief();
      }}
      initialBrief={orchestration.savedBrief}
      isGenerating={orchestration.isGenerating}
      generationError={orchestration.generationError}
      onSubmitBrief={orchestration.startGeneration}
      onRetryReset={orchestration.resetToBrief}
    />
  );
}
