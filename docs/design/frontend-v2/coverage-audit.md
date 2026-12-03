# FlowPilot AI — Functional & Design Coverage Audit (Stitch V2)

## 1. Phạm vi đối chiếu

Đối chiếu toàn bộ **18 Stitch screens** trong `projects/2173119911819084062` (đã đọc trực tiếp HTML sinh từ Stitch) với source code thực tế của `frontend/src/app/router/AppRouter.tsx`, `frontend/src/features/*` và `backend/src/routes/index.ts` + `backend/src/modules/*`.

---

## 2. Functional & Design Coverage Matrix

| Feature ID | Existing Feature | Existing Route | API Contract (Backend) | Stitch Screen | Screen ID | Design Coverage | Functional Gap | Required Action |
|---|---|---|---|---|---|---|---|---|
| `FEAT-AUTH-01` | Login | `/login` | `POST /api/v1/auth/login`, `POST /auth/refresh`, `GET /auth/me` | Login | `node_6792622823571510256` | `COMPLETE` | Stitch có nút **Continue with Enterprise SSO (SAML)** chưa có backend support | Implement email/password + error/signed-in states; ẩn hoặc vô hiệu hóa nút SAML SSO theo quyết định PO |
| `FEAT-AUTH-02` | Register | `/register` | `POST /api/v1/auth/register` | Register | `node_18041137721986700104` | `COMPLETE` | Stitch ghi "Create Workspace & Continue" (backend register tạo user, sau đó login/create workspace) | Nối đúng flow `POST /auth/register` + redirect `/login` hoặc auto-login theo contract hiện tại |
| `FEAT-DASH-01` | Workspace Dashboard | `/dashboard` | `GET /api/v1/workspaces`, `GET /projects/:id/dashboard`, `GET /me/tasks` | Workspace Dashboard + Mobile Dashboard | `node_18089042331886554141`, `node_8997697749330946815` | `COMPLETE` | Top Command Bar có nút **Search... ⌘K** chưa có global search API | Implement Dashboard bento + charts + switcher; xác định scope `⌘K` (client-side quick jump hoặc ẩn) |
| `FEAT-TASK-01` | My Tasks | `/my-tasks` | `GET /api/v1/me/tasks` | My Tasks | `node_13610653474288967209` | `COMPLETE` | Không | Implement filter chips (`All`, `To Do`, `In Progress`, `In Review`) + Inspector trigger |
| `FEAT-PROJ-01` | Projects Directory | `/workspaces/:workspaceId/projects` | `GET/POST /api/v1/workspaces/:workspaceId/projects` | Projects Directory | `node_2396056888199614931` | `COMPLETE` | Cần modal Create Project tương thích `POST /projects` | Implement grid + Create Project dialog + Plan with AI CTA |
| `FEAT-PROJ-02` | Project Overview | `/projects/:projectId/overview` | `GET /api/v1/projects/:projectId/dashboard`, `GET /projects/:projectId/audit` | Project Overview | `node_7377300279215966102` | `COMPLETE` | Không | Implement Project sub-bar + status/priority charts + deadlines + recent activity |
| `FEAT-BOARD-01` | Project Kanban Board + Drag-and-Drop | `/projects/:projectId/board` | `GET /projects/:id/tasks`, `PATCH /api/v1/tasks/:taskId/move` | Project Kanban Board + Mobile Kanban Board | `node_8706342001802004306`, `node_14876330906013727294` | `COMPLETE` | Mobile board dùng tab theo cột thay vì drag-and-drop | Implement dnd-kit + optimistic concurrency (`version`) + mobile status tabs |
| `FEAT-TASK-02` | Project Task List | `/projects/:projectId/tasks` | `GET /api/v1/projects/:projectId/tasks` | Project Task Management | `node_3467690327926574554` | `COMPLETE` | Không | Implement table view, filters, pagination, Edit action |
| `FEAT-TASK-03` | Task Creation & Editing | Modal / Form | `POST /projects/:id/tasks`, `PATCH /api/v1/tasks/:taskId` | Task Creation & Editing | `node_736811387867176916` | `COMPLETE` | Không | Implement Create/Edit mode + Zod validation errors |
| `FEAT-TASK-04` | Task Detail, Subtasks, Comments, Attachments | `/tasks/:taskId` & Drawer | `GET /tasks/:id`, `POST /projects/:id/tasks` (`parentId`), `GET/POST /tasks/:id/comments`, `GET/POST /tasks/:id/attachments`, `GET /attachments/:id/download` | Project Kanban Board + Standalone Task Detail + Mobile Task Detail | `node_8706342001802004306`, `node_17427687818414898472`, `node_11605790043842963174` | `COMPLETE` | Không (đã bổ sung Standalone Task Detail & Mobile Task Detail) | Implement Drawer + `/tasks/:taskId` + Mobile Task Detail nối full APIs |
| `FEAT-AI-01` | AI Planner Studio & Draft Review | `/ai/planner` | `POST /projects/:id/ai/plans`, `GET /ai/plans/:planId`, `POST /ai/plans/:planId/confirm` | AI Planner — Studio + Draft Review & Confirm + Mobile AI Planner Studio | `node_16322952741730747833`, `node_9161776998666121997`, `node_15714772317172296810` | `COMPLETE` | Không | Implement full state machine Desktop + Mobile |
| `FEAT-NOTI-01` | Notifications & Realtime | `/notifications` | `GET /notifications`, `PATCH /notifications/read-all`, `PATCH /notifications/:id/read`, Socket.IO | Notifications | `node_1713543960947723884` | `COMPLETE` | Filter `All` / `Unread` xử lý client-side hoặc query param | Implement notifications list + unread badge + Socket.IO live updates |
| `FEAT-WS-01` | Workspace Settings & Members | `/workspaces` | `GET/POST /workspaces`, `GET/PATCH/DELETE /workspaces/:id/members`, `POST /invitations`, `POST /transfer` | Workspace Settings + Create Workspace Dialog + Transfer Ownership Dialog | `node_11455945522672985812`, `node_17445018703779777062`, `node_4091287132688375654` | `COMPLETE` | Stitch có nút **Save Changes** (chưa có `PATCH /workspaces/:id`) | Ẩn/read-only Save Changes (`DEC-V2-003`); implement Create Workspace & Transfer Ownership dialogs |
| `FEAT-WS-02` | Accept Workspace Invitation | `/invitations/accept` | `POST /api/v1/invitations/accept` | Accept Workspace Invitation | `node_1702486399175533911` | `COMPLETE` | Stitch có nút **Decline** chưa có backend API | Implement Accept/Loading/Auth/Expired/Error states; ẩn nút Decline (`DEC-V2-003`) |
| `FEAT-PROJ-03` | Project Settings & Members | `/projects/:projectId` | `PATCH /projects/:projectId`, `GET/POST /projects/:projectId/members` | Project Settings + Project Settings & Members | `node_18167895351304306305`, `node_14575335942323146415` | `COMPLETE` | Stitch có **Delete Project** & **Remove Member** chưa có backend API | Ẩn Delete Project & Remove Member (`DEC-V2-003`); implement Project Details & Add/List Members |
| `FEAT-USER-01` | User Profile | `/settings/profile` | `GET /api/v1/auth/me`, `POST /api/v1/auth/logout` | User Profile | `node_6868927805231974315` | `PARTIAL` | Stitch có **Save Profile** & **Change Password** chưa có backend API | Hiển thị profile read-only từ `/auth/me` + Sign Out; ẩn Save Profile & Change Password (`DEC-V2-003`) |
| `FEAT-STATE-01` | Empty, Permission, Error, Toast, 404 States | Cross-route | N/A | Application States + 404 Not Found | `node_1410763057725917337`, `node_17287546827666827362` | `COMPLETE` | Không | Áp dụng 5 state patterns + 404 screen |

---

## 3. Phân loại Gaps & Đề xuất xử lý

### A. Unsupported Design Features (Có trong Stitch, Backend chưa hỗ trợ)
1. **Enterprise SSO (SAML)** trên `Login` (`node_6792622823571510256`) → *Classification:* **Optional future enhancement** (khuyến nghị ẩn trong V2 MVP để không gây lỗi cho user).
2. **Global Search `⌘K`** trên Top Command Bar → *Classification:* **Required product decision** (làm Client-side Quick Switcher cho projects/routes hay ẩn).
3. **Delete Project** trên `Project Settings` (`node_18167895351304306305`) → *Classification:* **Unsupported design feature** (Backend chưa có `DELETE /api/v1/projects/:projectId`).
4. **Update Workspace Name (`Save Changes`)** trên `Workspace Settings` (`node_11455945522672985812`) → *Classification:* **Unsupported design feature** (Backend chưa có `PATCH /api/v1/workspaces/:workspaceId`).
5. **Save Profile & Change Password** trên `User Profile` (`node_6868927805231974315`) → *Classification:* **Unsupported design feature** (Backend chưa có `PATCH /auth/me` hoặc `POST /auth/change-password`).

### B. Supplementary Design Screens (Đã đồng bộ lên Canvas & Snapshot)
Đã tải HTML/CSS thực tế, tạo SHA-256 checksums và render 8 screenshots tại [stitch-supplementary/metadata.json](stitch-supplementary/metadata.json) (`APPROVED` theo quyết định Project Owner ngày 2026-12-03 — các ID cũ không có trên canvas đã đánh dấu `SUPERSEDED`):
1. **Accept Workspace Invitation (`/invitations/accept`)**: `node_1702486399175533911` *(bổ sung lưu ý: nút `Decline` chưa có Backend API → ẩn theo `DEC-V2-003`)*.
2. **Project Settings & Members (`/projects/:projectId`)**: `node_14575335942323146415` *(bổ sung lưu ý: nút `Remove` project member chưa có Backend API → ẩn theo `DEC-V2-003`)*.
3. **Create Workspace Dialog**: `node_17445018703779777062` (`POST /api/v1/workspaces`).
4. **Transfer Workspace Ownership Dialog**: `node_4091287132688375654` (`POST /api/v1/workspaces/:workspaceId/transfer`).
5. **Standalone Task Detail (`/tasks/:taskId`)**: `node_17427687818414898472`.
6. **404 Not Found (`*`)**: `node_17287546827666827362`.
7. **Mobile — AI Planner Studio (`390×884`)**: `node_15714772317172296810`.
8. **Mobile — Task Detail (`390×914`)**: `node_11605790043842963174`.
