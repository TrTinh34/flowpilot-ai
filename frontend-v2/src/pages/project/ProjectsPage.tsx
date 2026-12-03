import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, FolderKanban, FolderPlus, Sparkles } from 'lucide-react';
import { useAuthStore } from '@/app/store/auth.store';
import { useUiStore } from '@/app/store/ui.store';
import { queryKeys } from '@/lib/query-keys';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { LoadingState } from '@/components/common/LoadingState';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { listProjects } from '@/features/project/api/project.api';
import { CreateProjectDialog } from '@/features/project/components/CreateProjectDialog';
import { extractApiErrorMessage } from '@/services/api-client';

export function ProjectsPage() {
  const { workspaceId: routeWorkspaceId } = useParams();
  const revision = useAuthStore((s) => s.sessionRevision);
  const activeWorkspaceId = useUiStore((s) => s.activeWorkspaceId);
  const setActiveWorkspaceId = useUiStore((s) => s.setActiveWorkspaceId);
  const workspaceId = routeWorkspaceId || activeWorkspaceId || '';
  const [createOpen, setCreateOpen] = useState(false);

  useEffect(() => {
    if (routeWorkspaceId && routeWorkspaceId !== activeWorkspaceId) {
      setActiveWorkspaceId(routeWorkspaceId);
    }
  }, [routeWorkspaceId, activeWorkspaceId, setActiveWorkspaceId]);

  const query = useQuery({
    queryKey: queryKeys.projects(revision, workspaceId),
    queryFn: () => listProjects(workspaceId, 0),
    enabled: Boolean(workspaceId),
  });

  const projects = query.data?.data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-2xl md:text-3xl font-bold tracking-tight text-on-surface">
            Projects
          </h1>
          <p className="mt-1 text-sm text-on-surface-variant">
            Browse workspace projects, open Kanban boards, or generate a plan with AI.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link to="/ai/planner">
            <Button variant="secondary" leftIcon={<Sparkles className="h-4 w-4" aria-hidden="true" />}>
              Plan with AI
            </Button>
          </Link>
          {workspaceId && (
            <Button
              variant="primary"
              leftIcon={<FolderPlus className="h-4 w-4" aria-hidden="true" />}
              onClick={() => setCreateOpen(true)}
            >
              Create Project
            </Button>
          )}
        </div>
      </div>

      {!workspaceId ? (
        <EmptyState
          title="No workspace selected"
          description="Select or create a workspace to view its projects."
          icon={<FolderKanban className="h-5 w-5" aria-hidden="true" />}
        />
      ) : query.isLoading ? (
        <LoadingState label="Loading projects..." />
      ) : query.isError ? (
        <ErrorState
          title="Unable to load projects"
          message={extractApiErrorMessage(query.error)}
          onRetry={() => query.refetch()}
        />
      ) : projects.length === 0 ? (
        <EmptyState
          title="No projects yet"
          description="Create your first project to organize tasks, milestones, and team collaboration."
          icon={<FolderKanban className="h-5 w-5" aria-hidden="true" />}
          action={
            <Button
              variant="primary"
              leftIcon={<FolderPlus className="h-4 w-4" aria-hidden="true" />}
              onClick={() => setCreateOpen(true)}
            >
              Create First Project
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <Card key={project.id} variant="interactive" className="flex flex-col justify-between">
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-lg">{project.name}</CardTitle>
                  <span className="shrink-0 rounded-full bg-surface-variant px-2.5 py-0.5 font-mono text-[11px] font-semibold text-primary">
                    {project.status}
                  </span>
                </div>
                <CardDescription className="font-mono text-[11px] text-outline">
                  ID: {project.id.slice(0, 8)}
                </CardDescription>
              </CardHeader>

              <CardFooter className="justify-between">
                <div className="flex items-center gap-3 text-xs font-medium text-on-surface-variant">
                  <Link to={`/projects/${project.id}/board`} className="hover:text-primary">
                    Board
                  </Link>
                  <Link to={`/projects/${project.id}/tasks`} className="hover:text-primary">
                    Tasks
                  </Link>
                </div>
                <Link
                  to={`/projects/${project.id}/overview`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  Overview <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {workspaceId && (
        <CreateProjectDialog
          workspaceId={workspaceId}
          open={createOpen}
          onClose={() => setCreateOpen(false)}
        />
      )}
    </div>
  );
}
