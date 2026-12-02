import { CheckSquare, Columns3, FolderKanban } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import type { Project } from '../api/project.api';

export function ProjectCard({ project }: { project: Project }) {
  return (
    <li className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 px-3 py-3.5 transition-colors hover:bg-muted/60 sm:grid-cols-[minmax(0,1fr)_7rem_9rem] sm:px-4">
      <div className="flex min-w-0 items-center gap-3">
        <span className="grid size-8 shrink-0 place-items-center rounded-[var(--radius)] bg-nav-selected text-nav-selected-foreground">
          <FolderKanban className="size-4" aria-hidden="true" />
        </span>
        <Link
          to={`/projects/${project.id}/overview`}
          className="wrap-anywhere text-card-title font-semibold text-foreground hover:text-action-link hover:underline"
        >
          {project.name}
        </Link>
      </div>
      <Badge
        className="justify-self-start"
        tone={project.status === 'ACTIVE' ? 'success' : 'neutral'}
      >
        {project.status === 'ACTIVE' ? 'Active' : 'Archived'}
      </Badge>
      <div className="col-span-2 flex flex-wrap items-center gap-1 pl-11 text-xs sm:col-span-1 sm:pl-0">
        <Link
          className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] px-2 py-1 font-medium text-action-link transition-colors hover:bg-muted"
          to={`/projects/${project.id}/tasks`}
          aria-label={`Tasks for ${project.name}`}
        >
          <CheckSquare className="size-3.5" aria-hidden="true" />
          Tasks
        </Link>
        <Link
          className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] px-2 py-1 font-medium text-action-link transition-colors hover:bg-muted"
          to={`/projects/${project.id}/board`}
          aria-label={`Board for ${project.name}`}
        >
          <Columns3 className="size-3.5" aria-hidden="true" />
          Board
        </Link>
      </div>
    </li>
  );
}
