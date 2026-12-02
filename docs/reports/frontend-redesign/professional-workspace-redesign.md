# FlowPilot AI · Professional Workspace Redesign

**Version** · Working-tree implementation · 2026-12-03.  
**Local** · `http://localhost:5173/dashboard` sau đăng nhập.  
**Scope** · Toàn bộ route của AppRouter. Không đổi route, quyền, API, auth, storage hoặc schema.

## Implementation

Teal action, neutral canvas và surface hierarchy thống nhất trong light/dark. App Shell dùng cùng token sidebar ở Dashboard, My Tasks, project routes và mobile drawer. Shared page, header, panel, toolbar và record primitives cung cấp spacing và trạng thái tương tác chung. Taste Skill được áp dụng qua aligned edges, typography, dữ liệu thật và motion ngắn theo thao tác. UI/UX Pro Max định hướng density, keyboard, reflow và contrast. Prototype hero, CSS và PlanningOrb đã được gỡ; completion ring vẫn biểu diễn metric thật.

| Route / state | Source chính | Visual sau triển khai |
|---|---|---|
| Dashboard và empty | `features/dashboard/components/DashboardView.tsx`, `ProjectMetricsChart.tsx`, `styles/index.css` | [Desktop](evidence/professional-workspace/dashboard-1440.png) · [360](evidence/professional-workspace/dashboard-360.png) · [Dark](evidence/professional-workspace/dashboard-dark-1440.png) |
| My Tasks / Project Tasks | `features/task/components/{MyTasks,ProjectTasks,TaskList}.tsx` | [My Tasks](evidence/professional-workspace/my-tasks-1440.png) · [Project Tasks](evidence/professional-workspace/project-tasks-1440.png) |
| Projects / Project Settings | `features/project/components/{ProjectsForWorkspace,ProjectCard,ProjectSettings}.tsx` | [Projects](evidence/professional-workspace/projects-1440.png) · [Settings](evidence/professional-workspace/project-settings-1440.png) |
| Board | `pages/task/ProjectBoardPage.tsx`, `features/board/components/{KanbanBoard,KanbanColumn,KanbanCard}.tsx` | [Desktop](evidence/professional-workspace/board-1440.png) · [360](evidence/professional-workspace/board-360.png) · [Dark](evidence/professional-workspace/board-dark-1440.png) |
| Task Detail / Collaboration | `features/task/components/TaskDetailDrawer.tsx`, `features/collaboration/components/{CommentSection,AttachmentUploader}.tsx` | [Detail](evidence/professional-workspace/task-detail-1440.png) · [Comments](evidence/professional-workspace/comments-1440.png) · [Attachments](evidence/professional-workspace/attachments-360.png) |
| AI Planner | `features/ai/components/{AiPlanner,AiPlanWorkflow,AiPlanDraftEditor}.tsx` | [Brief](evidence/professional-workspace/planner-brief-1440.png) · [Draft](evidence/professional-workspace/planner-draft-1440.png) · [Dark](evidence/professional-workspace/planner-draft-dark-1440.png) |
| Notifications, workspace, profile | `pages/notification/NotificationsPage.tsx`, `features/workspace/components/WorkspaceSettings.tsx`, `pages/settings/ProfilePage.tsx` | [Inbox](evidence/professional-workspace/notifications-1440.png) · [Workspace](evidence/professional-workspace/workspace-settings-1440.png) · [Profile](evidence/professional-workspace/profile-1440.png) |
| Invite, auth, recovery | `features/workspace/components/AcceptWorkspaceInvitation.tsx`, `layouts/AuthLayout.tsx`, `features/auth/components/AuthHeroPanel.tsx`, `pages/errors/NotFoundPage.tsx` | [Invite](evidence/professional-workspace/invite-1440.png) · [Invalid](evidence/professional-workspace/invite-invalid-360.png) · [Login](evidence/professional-workspace/login-1440.png) · [Register](evidence/professional-workspace/register-1440.png) · [404](evidence/professional-workspace/not-found-1440.png) |
| App Shell / root redirect | `layouts/AppShellLayout.tsx`, `features/workspace/components/WorkspaceSwitcher.tsx`, global CSS | [Mobile drawer](evidence/professional-workspace/navigation-drawer-360.png) · [Root redirect](evidence/professional-workspace/root-redirect-360.png) |

48 ảnh bao gồm 360/1440, ba mẫu dark và drawer. Full-page capture mở tạm vùng main để ghi cả nội dung cuộn, sau đó trả DOM về styles cũ. Mọi phép đo responsive chạy trước khi mở vùng chụp. Ảnh trước dùng fixture tương đương từ [Visual B](visual-b-sprint-report.md), [Visual A](visual-a-sprint-report.md) và [Prototype](premium-dashboard-prototype.md).

## Verification

- Playwright Chromium chạy MVP với Owner/Member, backend thật và PostgreSQL test. Auth, workspace/invite, projects, AI draft và confirm, task edit, kéo-thả, keyboard move, reload, mention, notification read và audit đi qua entry points hiện có. AI provider dùng cấu hình test của repo.
- Đã quan sát 16 route patterns gồm root và wildcard, với 22 màn hình/trạng thái. 154 phép đo ở 360/390/768/1024/1280/1440/1920px đều có document delta 0px. Board vẫn cuộn nội vùng và accessibility move/focus giữ qua hồi quy VDR-05.
- Kiểm sidebar background khi chuyển Dashboard → My Tasks trong MVP, reduced-motion trên drawer, Escape/focus restore và native Chrome zoom 200% cho Dashboard/Board (DPR 2 và root/client 720/720).
- Typecheck, ESLint, production build và Vitest PASS (17 files, 108 tests). Bộ Vitest giữ functional coverage trước prototype. Test của orb được bỏ cùng component. Acceptance hiện kiểm Planner navigation và Playwright thêm shell consistency.
- Browser upload qua object store thật và forced socket reconnect chưa chạy. Luồng realtime mention/read và attachment render đã chạy.

Production comparison dùng cùng backend/test DB, một workspace và project, Chrome 1440×960 và cache disabled. So với prototype ngày đầu phiên qua ba lượt cold load mỗi variant.

| Chỉ số | Prototype | Professional Workspace | Median |
|---|---|---|---|
| Project ready (ms) | 941 / 941 / 974 | 937 / 973 / 966 | 941 → 966 |
| DOMContentLoaded (ms) | 94 / 95 / 110 | 98 / 107 / 112 | 95 → 107 |
| CLS sample | 0,009 / 0,007 / 0,009 | 0,057 / 0,019 / 0,013 | 0,009 → 0,019 |

Gzip entry JS 147,92 → 148,04 kB, CSS 10,19 → 10,58 kB. Dashboard JS 4,83 → 4,44 kB, loại CSS prototype chunk 1,76 kB. Lượt local nhỏ cho thấy median ready tăng 25 ms và CLS mẫu tăng. [VDR-10](../../sprints/frontend-visual-redesign/visual-c/tasks/VDR-10.md) giữ theo dõi startup CLS và field performance.

Taste gate **BLOCKED** theo lỗi `Page.enable` trước navigation đã xác định ở Visual A. Browser validation dùng Playwright. Kiểm contrast sRGB mẫu đạt 6,40–11,08:1 với CTA, text, active nav và focus. Dark screenshots của Dashboard, Planner và Board, theme dùng cùng tokens trên các route. Browser test không chứng nhận full accessibility audit hoặc field CWV.

## Source boundaries và handoff

Snapshot đầu phiên ghi diff/status và hashes trước sửa; [Visual A](visual-a-sprint-report.md), [Visual B](visual-b-sprint-report.md) và [prototype](premium-dashboard-prototype.md) là các baseline trước initiative này. So với snapshot đầu phiên, sửa 32 file source và xóa 2 file source prototype. Ngoài source còn sửa index.html và hai test files. Delta mới nằm trong source table ở trên cùng shared PageHeader, EmptyState, button/dialog, global tokens, brand metadata và các test Dashboard/MVP. Hai prototype files untracked trước đó được xóa theo yêu cầu. Không đổi dependencies, backend hoặc dữ liệu sản xuất. `ForbiddenPage` và `InitStatusPage` là components chưa mount trong AppRouter nên không đưa vào browser route count.

[Design System](../../design/frontend/design-system.md) và [Screen Specifications](../../design/frontend/screen-specifications.md) đã đồng bộ. Các trạng thái Visual C giữ theo acceptance riêng. VDR-10 tiếp tục theo dõi startup CLS. Handoff dưới dạng working-tree diff.
