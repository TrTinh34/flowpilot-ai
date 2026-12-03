import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShellRoute } from '@/app/router/AppShellRoute';
import { ProtectedRoute, PublicOnlyRoute } from '@/app/router/ProtectedRoute';
import { LoadingState } from '@/components/common/LoadingState';
import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';
import { NotFoundPage } from '@/pages/errors/NotFoundPage';

const DashboardPage = lazy(() =>
  import('@/pages/dashboard/DashboardPage').then((m) => ({ default: m.DashboardPage })),
);
const MyTasksPage = lazy(() =>
  import('@/pages/task/MyTasksPage').then((m) => ({ default: m.MyTasksPage })),
);
const ProjectsPage = lazy(() =>
  import('@/pages/project/ProjectsPage').then((m) => ({ default: m.ProjectsPage })),
);
const AcceptInvitePage = lazy(() =>
  import('@/pages/workspace/AcceptInvitePage').then((m) => ({ default: m.AcceptInvitePage })),
);
const ProjectOverviewPage = lazy(() =>
  import('@/pages/project/ProjectOverviewPage').then((m) => ({ default: m.ProjectOverviewPage })),
);
const ProjectBoardPage = lazy(() =>
  import('@/pages/task/ProjectBoardPage').then((m) => ({ default: m.ProjectBoardPage })),
);
const ProjectTasksPage = lazy(() =>
  import('@/pages/task/ProjectTasksPage').then((m) => ({ default: m.ProjectTasksPage })),
);
const TaskDetailPage = lazy(() =>
  import('@/pages/task/TaskDetailPage').then((m) => ({ default: m.TaskDetailPage })),
);
const AiPlannerPage = lazy(() =>
  import('@/pages/ai/AiPlannerPage').then((m) => ({ default: m.AiPlannerPage })),
);
const NotificationsPage = lazy(() =>
  import('@/pages/notification/NotificationsPage').then((m) => ({ default: m.NotificationsPage })),
);
const WorkspaceSettingsPage = lazy(() =>
  import('@/pages/workspace/WorkspaceSettingsPage').then((m) => ({
    default: m.WorkspaceSettingsPage,
  })),
);
const ProjectSettingsPage = lazy(() =>
  import('@/pages/project/ProjectSettingsPage').then((m) => ({ default: m.ProjectSettingsPage })),
);
const ProfilePage = lazy(() =>
  import('@/pages/settings/ProfilePage').then((m) => ({ default: m.ProfilePage })),
);

function RouteFallback() {
  return (
    <div className="w-full px-4 py-8">
      <LoadingState label="Loading page" />
    </div>
  );
}

export function AppRouter() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route element={<PublicOnlyRoute redirectTo="/dashboard" />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        <Route path="/invitations/accept" element={<AcceptInvitePage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AppShellRoute />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/my-tasks" element={<MyTasksPage />} />
            <Route path="/workspaces/:workspaceId/projects" element={<ProjectsPage />} />
            <Route path="/projects/:projectId/overview" element={<ProjectOverviewPage />} />
            <Route path="/projects/:projectId/board" element={<ProjectBoardPage />} />
            <Route path="/projects/:projectId/tasks" element={<ProjectTasksPage />} />
            <Route path="/tasks/:taskId" element={<TaskDetailPage />} />
            <Route path="/ai/planner" element={<AiPlannerPage />} />

            <Route path="/workspaces" element={<WorkspaceSettingsPage />} />
            <Route path="/projects/:projectId" element={<ProjectSettingsPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/settings/profile" element={<ProfilePage />} />
          </Route>
        </Route>

        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
