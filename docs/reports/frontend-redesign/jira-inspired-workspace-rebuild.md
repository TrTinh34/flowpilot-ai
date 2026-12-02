# FlowPilot AI · Jira-inspired Workspace Rebuild

## 1. Thông tin

- Triển khai ngày 2026-12-03 trong initiative Frontend Visual Redesign. Trạng thái **PARTIAL** đối với toàn bộ acceptance QA.
- Brief triển khai lấy từ văn bản Project Owner. Ảnh FlowPilot AI SaaS Dashboard Reference định hướng indigo, mật độ dữ liệu và bố cục. Số liệu, task mẫu và control trong ảnh chỉ minh họa.
- Tham chiếu [Jira](https://www.atlassian.com/software/jira), [Atlassian Design System](https://atlassian.design/), [Asana Project Dashboards](https://help.asana.com/s/article/project-dashboards) và [ClickUp Project Views](https://help.clickup.com/hc/en-us/articles/9764027803415-Create-views-for-project-management). Áp dụng design-taste-frontend cho alignment, hệ thống token và motion tiết chế. Dùng UI/UX Pro Max cho palette, table overflow và accessibility.

## 2. Quyết định và thay đổi

- Một bảng token indigo/neutral điều khiển light/dark và shell. Navigation cấp workspace đi cùng project tabs và trang Overview theo URL riêng. Các URL hiện có tiếp tục hoạt động.
- Dashboard dùng API assignment, project metrics và audit. Chỉ số assignment thuộc trang đang tải, còn completion/status/priority thuộc project đang chọn. My Tasks và Project Tasks dùng semantic table và giữ pagination/filter theo trang.
- Board hiển thị count trong lane và mở Create task bằng dialog dùng chung. Permission conditions, optimistic move, version conflict và keyboard move giữ theo luồng hiện có. Planner hiển thị brief/draft và state từ workflow thật.
- Project API hiện cung cấp name, workspace và status. Các affordance như global search, label/issue key tự tạo, bulk task actions, timeline và fake AI stages không xuất hiện.
- Trước phiên này, Git diff đã có 49 tracked frontend files và không có untracked frontend file. Đối chiếu SHA-256 trước/sau xác nhận thay đổi trong các file nêu ở matrix, cùng shared CSS, router, shell context, bốn file frontend mới và hai file test. Các báo cáo Visual A/B và baseline lịch sử được giữ.

## 3. Route matrix

36 ảnh mới trong [Jira-inspired Evidence](evidence/jira-inspired/), baseline trong [Professional Workspace Evidence](evidence/professional-workspace/). Tên bên dưới dùng cùng prefix cho ảnh 360px và 1440px. Dữ liệu E2E có tên và timestamp tạo riêng cho từng lượt, nên ảnh cũ/mới chỉ tương đương về vai trò, workflow và mật độ đại diện. Overview là route mới.

| Route | Presentation trước | Presentation hiện tại | Source chính | Browser evidence | Kết quả |
|---|---|---|---|---|---|
| / | Redirect | Redirect vào workspace mới | AppRouter.tsx | dashboard | Destination checked |
| /login | Card form | Form surface tách nền cùng brand | AuthLayout.tsx | login | Checked |
| /register | Card form | Form surface tách nền cùng brand | AuthLayout.tsx | register | Checked |
| /dashboard | Metric strip bên trong hai cột | KPI row, progress charts, project/task panels | DashboardView.tsx, ProjectMetricsChart.tsx | dashboard | Checked |
| /my-tasks | Structured rows | Native task table và filters | TaskList.tsx | my-tasks, my-tasks-empty | Checked |
| /notifications | Toolbar và list panels theo nhóm | Activity Inbox surface có nhóm thời gian | NotificationsPage.tsx | notifications | Checked |
| /workspaces | Hai panel | Workspace directory sticky ở desktop, membership management | WorkspaceSettings.tsx | workspace-settings | Checked |
| /workspaces/:workspaceId/projects | Project rows mở Settings | Tên project mở Overview, shortcuts Tasks/Board | ProjectsForWorkspace.tsx, ProjectCard.tsx | projects | Checked |
| /invitations/accept | Invitation panel | Invitation panel theo token mới | styles/index.css, AppShellLayout.tsx | invitation | Workflow checked, riêng bố cục chưa thay |
| /projects/:projectId/overview | Chỉ có metrics xem từ Dashboard | Project Overview độc lập với progress, tab và audit | ProjectOverviewPage.tsx, ProjectOverviewWorkspace.tsx, ProjectWorkspaceHeader.tsx | project-overview | Checked |
| /projects/:projectId | Project header chuyên biệt | Identity và tabs dùng chung cho Settings | ProjectSettings.tsx, ProjectWorkspaceHeader.tsx | project-settings | Checked |
| /projects/:projectId/tasks | List và riêng nút điều hướng | Project header, native table và shared Create task | ProjectTasks.tsx, TaskList.tsx, CreateProjectTask.tsx | project-tasks | Checked |
| /projects/:projectId/board | Header riêng và summary lặp count | Project tabs, count theo lane, Create task theo quyền | ProjectBoardPage.tsx, KanbanCard.tsx, KanbanColumn.tsx | board | Checked |
| /tasks/:taskId | Task inspection | Task inspection có project metadata liên kết Overview | TaskDetailDrawer.tsx | task-detail | Checked |
| /ai/planner | Split layout ở viewport rộng | Step strip và brief/draft split sớm hơn ở desktop | AiPlanWorkflow.tsx | planner-brief, planner-draft | Checked |
| /settings/profile | Stacked account/actions | Account và workspace navigation song song ở desktop | ProfilePage.tsx | profile | Checked |
| * | Error page một cột | Branded recovery panel | NotFoundPage.tsx | not-found | Checked |

## 4. Quality gates và acceptance

| Gate | Kết quả | Bằng chứng |
|---|---|---|
| TypeScript, ESLint, production build | PASSED | npm frontend typecheck (cũng chạy trong build), lint, build |
| Vitest | PASSED | 108 tests, 17 files |
| Playwright MVP | PASSED | Owner/member, invitation, project, AI draft/confirm, Board pointer và keyboard move, task comment, live notification, Dashboard và chuỗi điều hướng |
| Responsive | PASSED trong phạm vi lấy mẫu | Chrome 360/768/1024/1440/1920; VDR-05 kiểm thêm lúc drag và sau reload |
| Accessibility | PARTIAL | Keyboard Board, Escape đóng Create dialog, table semantics và focusable scroll container. Năm cặp token text/surface trong Chrome đạt 6,68–15,98:1 ở light/dark. Public probes chạy với reduced motion. Full contrast, zoom 200% và screen-reader audit còn thiếu |
| Performance | PARTIAL | Production bundle khoảng 475 kB initial JS (148 kB gzip). Dev warm public-page probe cuối cùng ghi CLS .0097 và DCL 100–101ms tại 1440px cho Login và 404. Cần phép đo authenticated before/after và field data cho VDR-10 |
| Taste native checker | BLOCKED | CDP socket closed; kết quả INCOMPLETE ở 1440 và 390. Browser evidence thay thế bằng Playwright |
| Rare states / normal-density parity | PARTIAL | Có sparse và empty assignment fixture. Chưa xác minh định lượng từng state hoặc cả hai theme theo route |

Lượt Playwright đầu ghi một HTTP 429 ở browser console. Lượt kiểm lại trên isolated server sạch hoàn thành toàn bộ test. Không chỉnh API rate limit.

## 5. Theo dõi

- Ưu tiên kiểm contrast, 200% zoom và reduced motion trên các authenticated routes, rồi đo authenticated startup/CLS tương đương theo VDR-10.
- Hoàn tất coverage cho permission/error/success states và dense datasets trước khi đóng Visual C.
- Preview local tại http://localhost:5173. Không commit, push hoặc mở PR trong phiên này.
