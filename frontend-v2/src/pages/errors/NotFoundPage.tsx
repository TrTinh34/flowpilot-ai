import { Link } from 'react-router-dom';
import { ArrowLeft, FolderKanban } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useUiStore } from '@/app/store/ui.store';

export function NotFoundPage() {
  const activeWorkspaceId = useUiStore((s) => s.activeWorkspaceId);
  const projectsPath = activeWorkspaceId
    ? `/workspaces/${activeWorkspaceId}/projects`
    : '/workspaces';

  return (
    <div className="min-h-screen bg-background text-on-background flex items-center justify-center px-4 py-12">
      <Card variant="elevated" className="w-full max-w-lg text-center p-8">
        <CardHeader className="items-center space-y-2">
          <span className="inline-flex items-center rounded-full bg-surface-container px-3 py-1 font-mono text-xs font-bold tracking-wider text-primary">
            ERROR 404
          </span>
          <CardTitle className="font-headline text-2xl font-bold text-on-surface">
            Page or resource not found
          </CardTitle>
          <CardDescription className="text-sm text-on-surface-variant max-w-md">
            The route or workspace resource you requested does not exist, may have been moved, or
            you do not have permission to view it.
          </CardDescription>
        </CardHeader>
        <CardContent className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link to="/dashboard">
            <Button variant="primary" leftIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}>
              Back to Dashboard
            </Button>
          </Link>
          <Link to={projectsPath}>
            <Button variant="secondary" leftIcon={<FolderKanban className="h-4 w-4" aria-hidden="true" />}>
              Go to Projects
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
