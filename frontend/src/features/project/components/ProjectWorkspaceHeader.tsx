import type { ReactNode } from 'react';
import { FolderKanban } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/common/PageHeader';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/utils/cn.util';
import type { Project } from '../api/project.api';

const sections = [
  { key: 'overview', label: 'Overview', suffix: '/overview' },
  { key: 'board', label: 'Kanban board', suffix: '/board' },
  { key: 'tasks', label: 'Project tasks', suffix: '/tasks' },
  { key: 'settings', label: 'Project settings', suffix: '' },
] as const;

export function ProjectWorkspaceHeader({
  project,
  section,
  actions,
}: {
  project?: Project;
  section: (typeof sections)[number]['key'];
  actions?: ReactNode;
}) {
  const current = sections.find(({ key }) => key === section);
  if (!project) return <PageHeader title={current?.label ?? 'Project'} />;

  return (
    <header className="min-w-0 border-b border-border">
      <div className="flex flex-wrap items-center gap-3 pb-4">
        <span className="grid size-11 shrink-0 place-items-center rounded-[var(--radius-md)] bg-nav-selected text-nav-selected-foreground">
          <FolderKanban size={20} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-page-title wrap-anywhere">{project.name}</h1>
            <Badge tone={project.status === 'ACTIVE' ? 'success' : 'neutral'}>
              {project.status === 'ACTIVE' ? 'Active' : 'Archived · read-only'}
            </Badge>
          </div>
          <Link
            to={`/workspaces/${project.workspaceId}/projects`}
            className="text-xs font-medium text-action-link hover:underline"
          >
            All workspace projects
          </Link>
        </div>
        {actions}
      </div>
      <nav aria-label="Project navigation" className="flex flex-wrap gap-x-4 gap-y-1">
        {sections.map(({ key, label, suffix }) => (
          <Link
            key={key}
            to={`/projects/${project.id}${suffix}`}
            aria-current={key === section ? 'page' : undefined}
            className={cn(
              'inline-flex min-h-11 items-center border-b-2 border-transparent px-1 text-sm font-medium text-muted-foreground hover:text-action-link',
              key === section && 'border-action text-action-link',
            )}
          >
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
