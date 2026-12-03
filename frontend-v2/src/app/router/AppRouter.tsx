import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShellRoute } from '@/app/router/AppShellRoute';
import { ProtectedRoute, PublicOnlyRoute } from '@/app/router/ProtectedRoute';
import { LoadingState } from '@/components/common/LoadingState';
import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';
import { NotFoundPage } from '@/pages/errors/NotFoundPage';
import { FoundationRoutePage } from '@/pages/foundation/FoundationPlaceholderPage';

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

            {/* Scheduled for V2-S3..V2-S5 */}
            <Route
              path="/workspaces"
              element={
                <FoundationRoutePage
                  title="Workspace Settings"
                  sprint="V2-S5-02"
                  description="Workspace members and settings scheduled in V2-S5."
                />
              }
            />
            <Route
              path="/projects/:projectId"
              element={
                <FoundationRoutePage
                  title="Project Settings"
                  sprint="V2-S5-03"
                  description="Project details and members scheduled in V2-S5."
                />
              }
            />
            <Route
              path="/projects/:projectId/overview"
              element={
                <FoundationRoutePage
                  title="Project Overview"
                  sprint="V2-S3-01"
                  description="Project overview charts and activity scheduled in V2-S3."
                />
              }
            />
            <Route
              path="/projects/:projectId/board"
              element={
                <FoundationRoutePage
                  title="Project Kanban Board"
                  sprint="V2-S3-02"
                  description="Kanban board and drag-and-drop scheduled in V2-S3."
                />
              }
            />
            <Route
              path="/projects/:projectId/tasks"
              element={
                <FoundationRoutePage
                  title="Project Task Management"
                  sprint="V2-S3-03"
                  description="Project task table scheduled in V2-S3."
                />
              }
            />
            <Route
              path="/tasks/:taskId"
              element={
                <FoundationRoutePage
                  title="Task Detail"
                  sprint="V2-S3-05"
                  description="Standalone task detail scheduled in V2-S3."
                />
              }
            />
            <Route
              path="/ai/planner"
              element={
                <FoundationRoutePage
                  title="AI Planner Studio"
                  sprint="V2-S4-01"
                  description="AI Planner Studio and draft review scheduled in V2-S4."
                />
              }
            />
            <Route
              path="/notifications"
              element={
                <FoundationRoutePage
                  title="Notifications"
                  sprint="V2-S5-01"
                  description="Notifications and Socket.IO realtime sync scheduled in V2-S5."
                />
              }
            />
            <Route
              path="/settings/profile"
              element={
                <FoundationRoutePage
                  title="User Profile"
                  sprint="V2-S5-04"
                  description="User profile and sign out scheduled in V2-S5."
                />
              }
            />
          </Route>
        </Route>

        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
