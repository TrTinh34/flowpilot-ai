import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Bell,
  CheckSquare,
  ChevronDown,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Search,
  Settings,
  Sparkles,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/app/store/auth.store';
import { useUiStore } from '@/app/store/ui.store';
import { Avatar } from '@/components/common/Avatar';
import { CommandPalette } from '@/components/common/CommandPalette';
import { logout } from '@/features/auth/api/auth.api';
import { listWorkspaces, type Workspace } from '@/features/workspace/api/workspace.api';
import { CreateWorkspaceDialog } from '@/features/workspace/components/CreateWorkspaceDialog';
import { useWorkspaceSwitch } from '@/features/workspace/hooks/useWorkspaceSwitch';
import { listProjects, type Project } from '@/features/project/api/project.api';
import { listNotifications } from '@/features/notification/api/notification.api';
import { useNotificationSocket } from '@/features/notification/hooks/useNotificationSocket';
import { queryKeys } from '@/lib/query-keys';
import { cn } from '@/utils/cn.util';

export function AppShellLayout({ children }: { children: ReactNode }) {
  const user = useAuthStore((s) => s.user);
  const revision = useAuthStore((s) => s.sessionRevision);
  const activeWorkspaceId = useUiStore((s) => s.activeWorkspaceId);
  const setActiveWorkspaceId = useUiStore((s) => s.setActiveWorkspaceId);
  const setCommandPaletteOpen = useUiStore((s) => s.setCommandPaletteOpen);
  const mobileNavOpen = useUiStore((s) => s.mobileNavOpen);
  const setMobileNavOpen = useUiStore((s) => s.setMobileNavOpen);

  const [wsMenuOpen, setWsMenuOpen] = useState(false);
  const [createWsOpen, setCreateWsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { projectId } = useParams();

  useNotificationSocket();

  const { data: unreadData } = useQuery({
    queryKey: queryKeys.notifications(revision, 0, true),
    queryFn: () => listNotifications(0, 1, true),
    retry: false,
  });
  const unreadCount = unreadData?.unreadCount ?? 0;

  const { data: workspacesData } = useQuery({
    queryKey: queryKeys.workspaces(revision),
    queryFn: () => listWorkspaces(0),
    staleTime: 30_000,
    retry: false,
  });

  const workspaces: Workspace[] = useMemo(
    () => workspacesData?.data ?? [],
    [workspacesData?.data],
  );
  const currentWorkspace =
    workspaces.find((w) => w.id === activeWorkspaceId) ?? workspaces[0] ?? null;

  useEffect(() => {
    if (workspaces.length === 0) return;
    const isValid = activeWorkspaceId && workspaces.some((w) => w.id === activeWorkspaceId);
    if (!isValid && currentWorkspace) {
      setActiveWorkspaceId(currentWorkspace.id);
    }
  }, [activeWorkspaceId, currentWorkspace, workspaces, setActiveWorkspaceId]);

  const effectiveWorkspaceId = currentWorkspace?.id ?? '';
  const { switchWorkspace } = useWorkspaceSwitch(workspaces);

  const { data: projectsData } = useQuery({
    queryKey: queryKeys.projects(revision, effectiveWorkspaceId),
    queryFn: () => listProjects(effectiveWorkspaceId, 0),
    enabled: Boolean(effectiveWorkspaceId),
    staleTime: 30_000,
    retry: false,
  });

  const projects: Project[] = projectsData?.data ?? [];
  const projectsPath = effectiveWorkspaceId
    ? `/workspaces/${effectiveWorkspaceId}/projects`
    : '/workspaces';
  const isProjectContext = Boolean(projectId && location.pathname.startsWith(`/projects/${projectId}`));

  const shortcutLabel =
    typeof navigator !== 'undefined' && /Mac/i.test(navigator.platform) ? '⌘K' : 'Ctrl+K';

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'inline-flex items-center gap-1.5 rounded-[var(--radius-default)] px-3 py-1.5 text-sm font-medium transition-colors duration-[var(--duration-state-change)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
      isActive
        ? 'bg-surface-variant text-primary font-semibold'
        : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface',
    );

  return (
    <div className="min-h-screen bg-background text-on-background flex flex-col">
      {/* Top Command Bar (Desktop & Mobile Header) */}
      <header className="sticky top-0 z-30 border-b border-outline-variant/60 bg-surface-container-lowest/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-3 px-4 md:px-6">
          {/* Left: Brand + Workspace Switcher + Primary Nav */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(!mobileNavOpen)}
              aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileNavOpen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-default)] text-on-surface-variant hover:bg-surface-container-low md:hidden cursor-pointer"
            >
              {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            <Link
              to="/dashboard"
              className="flex items-center gap-2 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-[var(--radius-default)]"
            >
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-[var(--radius-sm)] bg-primary text-on-primary font-headline text-xs font-bold">
                FP
              </span>
              <span className="hidden sm:inline font-headline text-sm font-bold tracking-tight text-on-surface">
                FlowPilot AI
              </span>
            </Link>

            {/* Workspace Switcher */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setWsMenuOpen((o) => !o)}
                aria-haspopup="listbox"
                aria-expanded={wsMenuOpen}
                className="inline-flex items-center gap-1.5 rounded-[var(--radius-default)] border border-outline-variant/70 bg-surface-container-low px-2.5 py-1.5 text-xs font-semibold text-on-surface hover:bg-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
              >
                <span className="max-w-[120px] truncate">
                  {currentWorkspace?.name ?? 'Workspace'}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-outline" aria-hidden="true" />
              </button>

              {wsMenuOpen && (
                <div
                  role="listbox"
                  aria-label="Switch workspace"
                  className="absolute left-0 mt-1.5 w-60 rounded-[var(--radius-md)] border border-outline-variant/60 bg-surface-container-lowest p-1.5 shadow-[var(--shadow-overlay)] z-40"
                >
                  {workspaces.length === 0 ? (
                    <p className="px-3 py-2 text-xs text-on-surface-variant">No workspaces loaded</p>
                  ) : (
                    workspaces.map((ws) => (
                      <button
                        key={ws.id}
                        type="button"
                        role="option"
                        aria-selected={ws.id === currentWorkspace?.id}
                        onClick={() => {
                          setWsMenuOpen(false);
                          void switchWorkspace(ws.id);
                        }}
                        className={cn(
                          'flex w-full items-center justify-between rounded-[var(--radius-sm)] px-3 py-2 text-left text-xs cursor-pointer',
                          ws.id === currentWorkspace?.id
                            ? 'bg-surface-variant text-primary font-semibold'
                            : 'text-on-surface hover:bg-surface-container-low',
                        )}
                      >
                        <span className="truncate">{ws.name}</span>
                        <span className="font-mono text-[10px] text-outline">{ws.role}</span>
                      </button>
                    ))
                  )}
                  <div className="mt-1 border-t border-outline-variant/40 pt-1 space-y-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setWsMenuOpen(false);
                        setCreateWsOpen(true);
                      }}
                      className="flex w-full items-center gap-2 rounded-[var(--radius-sm)] px-3 py-1.5 text-left text-xs font-medium text-primary hover:bg-surface-container-low cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      Create workspace
                    </button>
                    <Link
                      to="/workspaces"
                      onClick={() => setWsMenuOpen(false)}
                      className="flex items-center gap-2 rounded-[var(--radius-sm)] px-3 py-1.5 text-xs text-on-surface-variant hover:bg-surface-container-low"
                    >
                      <Settings className="h-3.5 w-3.5" aria-hidden="true" />
                      Workspace settings
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Desktop Primary Nav */}
            <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1 ml-1">
              <NavLink to="/dashboard" className={navLinkClass}>
                <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                Dashboard
              </NavLink>
              <NavLink to="/my-tasks" className={navLinkClass}>
                <CheckSquare className="h-4 w-4" aria-hidden="true" />
                My Tasks
              </NavLink>
              <NavLink to={projectsPath} className={navLinkClass}>
                <FolderKanban className="h-4 w-4" aria-hidden="true" />
                Projects
              </NavLink>
              <NavLink to="/ai/planner" className={navLinkClass}>
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                AI Planner
              </NavLink>
            </nav>
          </div>

          {/* Right: Command Palette, Notifications, Profile */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCommandPaletteOpen(true)}
              aria-label="Open quick navigation"
              className="hidden sm:inline-flex items-center gap-2 rounded-[var(--radius-default)] border border-outline-variant/70 bg-surface-container-low px-3 py-1.5 text-xs text-on-surface-variant hover:border-primary hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Search...</span>
              <kbd className="rounded bg-surface-container-high px-1.5 py-0.5 font-mono text-[10px] text-outline">
                {shortcutLabel}
              </kbd>
            </button>

            <Link
              to="/notifications"
              aria-label={unreadCount > 0 ? `Notifications (${unreadCount} unread)` : 'Notifications'}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-default)] text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              {unreadCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute right-1.5 top-1.5 inline-flex h-2 w-2 rounded-full bg-tertiary ring-2 ring-surface-container-lowest"
                />
              )}
            </Link>

            <Link
              to="/settings/profile"
              aria-label="User profile"
              className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              <Avatar name={user?.displayName || user?.email || 'User'} size="md" />
            </Link>

            <button
              type="button"
              onClick={async () => {
                await logout();
                navigate('/login', { replace: true });
              }}
              aria-label="Sign out"
              title="Sign out"
              className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-default)] text-on-surface-variant hover:bg-surface-container-low hover:text-error focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Contextual Project Sub-bar */}
        {isProjectContext && projectId && (
          <div className="border-t border-outline-variant/40 bg-surface-container-low/70">
            <nav
              aria-label="Project navigation"
              className="mx-auto flex max-w-[1440px] items-center gap-1 overflow-x-auto px-4 py-1.5 md:px-6"
            >
              <NavLink to={`/projects/${projectId}/overview`} className={navLinkClass}>
                Overview
              </NavLink>
              <NavLink to={`/projects/${projectId}/board`} className={navLinkClass}>
                Kanban Board
              </NavLink>
              <NavLink to={`/projects/${projectId}/tasks`} className={navLinkClass}>
                Task List
              </NavLink>
              <NavLink to={`/projects/${projectId}`} end className={navLinkClass}>
                Settings
              </NavLink>
            </nav>
          </div>
        )}

        {/* Mobile Drawer Navigation */}
        {mobileNavOpen && (
          <nav
            aria-label="Mobile navigation"
            className="border-t border-outline-variant/40 bg-surface-container-lowest px-4 py-3 space-y-1 md:hidden"
          >
            <NavLink to="/dashboard" onClick={() => setMobileNavOpen(false)} className={navLinkClass}>
              Dashboard
            </NavLink>
            <NavLink to="/my-tasks" onClick={() => setMobileNavOpen(false)} className={navLinkClass}>
              My Tasks
            </NavLink>
            <NavLink to={projectsPath} onClick={() => setMobileNavOpen(false)} className={navLinkClass}>
              Projects
            </NavLink>
            <NavLink to="/ai/planner" onClick={() => setMobileNavOpen(false)} className={navLinkClass}>
              AI Planner
            </NavLink>
            <NavLink to="/workspaces" onClick={() => setMobileNavOpen(false)} className={navLinkClass}>
              Workspace Settings
            </NavLink>
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 pb-20 md:px-6 md:pb-8">
        {children}
      </main>

      {/* Mobile Bottom Navigation (matches Stitch Mobile screens 390x884) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="fixed bottom-0 inset-x-0 z-30 flex items-center justify-around border-t border-outline-variant/60 bg-surface-container-lowest py-2 md:hidden"
      >
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            cn('flex flex-col items-center gap-0.5 text-[11px] font-medium', isActive ? 'text-primary' : 'text-on-surface-variant')
          }
        >
          <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
          <span>Home</span>
        </NavLink>
        <NavLink
          to="/my-tasks"
          className={({ isActive }) =>
            cn('flex flex-col items-center gap-0.5 text-[11px] font-medium', isActive ? 'text-primary' : 'text-on-surface-variant')
          }
        >
          <CheckSquare className="h-4 w-4" aria-hidden="true" />
          <span>My Tasks</span>
        </NavLink>
        <NavLink
          to={projectsPath}
          className={({ isActive }) =>
            cn('flex flex-col items-center gap-0.5 text-[11px] font-medium', isActive ? 'text-primary' : 'text-on-surface-variant')
          }
        >
          <FolderKanban className="h-4 w-4" aria-hidden="true" />
          <span>Projects</span>
        </NavLink>
        <NavLink
          to="/ai/planner"
          className={({ isActive }) =>
            cn('flex flex-col items-center gap-0.5 text-[11px] font-medium', isActive ? 'text-primary' : 'text-on-surface-variant')
          }
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>AI Plan</span>
        </NavLink>
      </nav>

      <CommandPalette activeWorkspaceId={effectiveWorkspaceId} projects={projects} />
      <CreateWorkspaceDialog open={createWsOpen} onClose={() => setCreateWsOpen(false)} />
    </div>
  );
}
