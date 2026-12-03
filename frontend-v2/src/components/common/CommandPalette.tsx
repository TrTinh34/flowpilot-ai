import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FolderKanban, LayoutDashboard, Search, Sparkles, CheckSquare, Bell, Settings, User } from 'lucide-react';
import { useUiStore } from '@/app/store/ui.store';
import type { Project } from '@/features/project/api/project.api';
import { cn } from '@/utils/cn.util';

interface CommandItem {
  id: string;
  label: string;
  group: 'Navigation' | 'Projects' | 'Actions';
  to: string;
  icon: typeof LayoutDashboard;
}

export interface CommandPaletteProps {
  activeWorkspaceId: string | null;
  projects: Project[];
}

export function CommandPalette({ activeWorkspaceId, projects }: CommandPaletteProps) {
  const open = useUiStore((s) => s.commandPaletteOpen);
  const setOpen = useUiStore((s) => s.setCommandPaletteOpen);
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(!open);
      } else if (e.key === 'Escape' && open) {
        e.preventDefault();
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, setOpen]);

  const items = useMemo<CommandItem[]>(() => {
    const base: CommandItem[] = [
      { id: 'nav-dashboard', label: 'Go to Dashboard', group: 'Navigation', to: '/dashboard', icon: LayoutDashboard },
      { id: 'nav-my-tasks', label: 'Go to My Tasks', group: 'Navigation', to: '/my-tasks', icon: CheckSquare },
      {
        id: 'nav-projects',
        label: 'Go to Projects Directory',
        group: 'Navigation',
        to: activeWorkspaceId ? `/workspaces/${activeWorkspaceId}/projects` : '/workspaces',
        icon: FolderKanban,
      },
      { id: 'nav-ai-planner', label: 'Open AI Planner Studio', group: 'Actions', to: '/ai/planner', icon: Sparkles },
      { id: 'nav-notifications', label: 'View Notifications', group: 'Navigation', to: '/notifications', icon: Bell },
      { id: 'nav-workspaces', label: 'Workspace Settings', group: 'Navigation', to: '/workspaces', icon: Settings },
      { id: 'nav-profile', label: 'User Profile', group: 'Navigation', to: '/settings/profile', icon: User },
    ];

    const projectItems: CommandItem[] = projects.map((p) => ({
      id: `proj-${p.id}`,
      label: `Project: ${p.name}`,
      group: 'Projects',
      to: `/projects/${p.id}/overview`,
      icon: FolderKanban,
    }));

    return [...base, ...projectItems];
  }, [activeWorkspaceId, projects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) => item.label.toLowerCase().includes(q) || item.group.toLowerCase().includes(q),
    );
  }, [items, query]);

  const safeIndex = filtered.length === 0 ? 0 : Math.min(activeIndex, filtered.length - 1);

  if (!open) return null;

  const selectItem = (item: CommandItem) => {
    setOpen(false);
    setQuery('');
    navigate(item.to);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-on-background/40 px-4 pt-20"
      role="dialog"
      aria-modal="true"
      aria-label="Quick navigation command palette"
      onClick={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      <div className="w-full max-w-lg overflow-hidden rounded-[var(--radius-lg)] border border-outline-variant/60 bg-surface-container-lowest shadow-[var(--shadow-overlay)]">
        <div className="flex items-center gap-2.5 border-b border-outline-variant/40 px-4 py-3">
          <Search className="h-4 w-4 text-outline" aria-hidden="true" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown' && filtered.length > 0) {
                e.preventDefault();
                setActiveIndex((i) => (i + 1) % filtered.length);
              } else if (e.key === 'ArrowUp' && filtered.length > 0) {
                e.preventDefault();
                setActiveIndex((i) => (i - 1 + filtered.length) % filtered.length);
              } else if (e.key === 'Enter' && filtered[safeIndex]) {
                e.preventDefault();
                selectItem(filtered[safeIndex]);
              }
            }}
            placeholder="Jump to route, project, or action..."
            aria-label="Search routes and accessible projects"
            className="w-full bg-transparent text-sm text-on-surface placeholder:text-outline focus:outline-none"
          />
          <kbd className="rounded bg-surface-container px-1.5 py-0.5 font-mono text-[11px] text-outline">
            Esc
          </kbd>
        </div>
        <div className="max-h-72 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <p className="px-3 py-6 text-center text-sm text-on-surface-variant">
              No matching routes or projects.
            </p>
          ) : (
            <ul role="listbox" aria-label="Command palette results" className="space-y-1">
              {filtered.map((item, idx) => {
                const Icon = item.icon;
                const active = idx === safeIndex;
                return (
                  <li key={item.id} role="option" aria-selected={active}>
                    <button
                      type="button"
                      onClick={() => selectItem(item)}
                      className={cn(
                        'flex w-full items-center justify-between rounded-[var(--radius-default)] px-3 py-2 text-left text-sm transition-colors cursor-pointer',
                        active
                          ? 'bg-surface-variant text-primary font-medium'
                          : 'text-on-surface hover:bg-surface-container-low',
                      )}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{item.label}</span>
                      </span>
                      <span className="font-mono text-[11px] text-outline">{item.group}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
