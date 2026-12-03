# Product Backlog & Roadmap
**v0.1 | Draft**
12 tuần giả định 15–20 giờ/tuần; điều chỉnh theo velocity thực tế. Mỗi sprint 2 tuần, có demo và test. GitHub Projects: Backlog → Ready → In Progress → Review → Done.
| Sprint | Goal | Exit criteria |
|---|---|---|
| 1 | Foundation + AUTH | Khởi tạo monorepo (React/Vite + Node.js/Express/TS), GitHub Actions CI, Prisma Migrate (`users`, `refresh_tokens`), login/register/refresh/logout |
| 2 | WS + PROJ | Prisma Migrate (`workspaces`, `invitations`, `projects`), invite, Express RBAC/tenant isolation middleware, Supertest tests |
| 3 | TASK + BOARD | Task detail, assignment, optimistic locking (`version`) & Prisma transaction board move, dnd-kit drag/drop, conflict handling |
| 4 | COL + NOTI + DASH | Comment, S3 file upload validation, Socket.IO auth/rooms + outbox inbox, Recharts dashboard, audit |
| 5 | AI | AI Provider Abstraction SDK, Zod structured output, async worker (`ai_plans`), preview/edit/confirm; fake provider tests |
| 6 | Release | Regression, security tests, Playwright E2E, Express `/health` & Pino logging check, staging, production, demo |

## Frontend Redesign & UI/UX Enhancement

[Sprint 06 trong Sprint Index](sprints/sprint-06-frontend-redesign/README.md) đã hoàn thành đợt Foundation với 5/5 task. Bảng đầu tài liệu giữ các mốc dự kiến ban đầu, bao gồm Release. Thứ tự thực tế theo [Sprint Index](sprints/README.md).

- Ưu tiên design tokens, shared UI và shell, sau đó nâng cấp core screens và QA qua các timebox tiếp theo. [Sprint Backlog](sprints/sprint-06-frontend-redesign/README.md#sprint-backlog)
- REDESIGN-02 đã áp dụng Design System và kiểm tra trên Edge. [Báo cáo REDESIGN-02](reports/frontend-redesign/REDESIGN-02-design-system.md)
- REDESIGN-03 đã áp dụng shared UI cho Projects và task lists. [Báo cáo REDESIGN-03](reports/frontend-redesign/REDESIGN-03-shared-components.md)
- My Tasks local có corrective task riêng cho schema đã thiếu. Notification, Dashboard/audit và AI backend giữ nguyên backlog feature. [Frontend Audit](design/frontend/frontend-audit.md)
- ENV-01 đã khôi phục schema development local và xác minh My Tasks API trả 200. [Báo cáo ENV-01](reports/frontend-redesign/ENV-01-my-tasks-local-schema.md)
- REDESIGN-04 đã hoàn thành shell, breadcrumb theo route và mobile drawer. [Báo cáo REDESIGN-04](reports/frontend-redesign/REDESIGN-04-application-shell.md)
- [Sprint 07 — Core flows](sprints/sprint-07-frontend-core-flows/README.md) đã mở Timebox B. REDESIGN-05 đã hoàn thành redesign Auth và xác minh luồng phiên trên Edge. [Báo cáo REDESIGN-05](reports/frontend-redesign/REDESIGN-05-authentication.md)
- REDESIGN-07 đã kiểm chứng lại luồng Workspace, phân quyền member và lời mời trên Edge. [Báo cáo REDESIGN-07](reports/frontend-redesign/REDESIGN-07-workspace.md)
- REDESIGN-08 đã hoàn thành Projects và Project Settings. Owner tạo project và thấy project mới trong danh sách. Member xem project và settings, không có Create/Archive. [Báo cáo REDESIGN-08](reports/frontend-redesign/REDESIGN-08-projects.md)
- REDESIGN-09 đã hoàn thành My Tasks và Project Tasks. My Tasks và Project Tasks tải dữ liệu từ PostgreSQL test. My Tasks vừa màn hình 360 px. [Báo cáo REDESIGN-09](reports/frontend-redesign/REDESIGN-09-task-management.md)
- REDESIGN-10 đã hoàn thành Kanban và Task Detail. Bàn phím chuyển cột, khôi phục focus, gặp HTTP 409 do version cũ, tải lại và di chuyển thành công. Task Detail hiển thị subtask. [Báo cáo REDESIGN-10](reports/frontend-redesign/REDESIGN-10-kanban.md)

- REDESIGN-06 hoàn thành Dashboard với My Tasks dùng API thật và Demo chỉ bật trong dev. Timebox B đạt 6/6 task, chờ Developer Review. [Báo cáo REDESIGN-06](reports/frontend-redesign/REDESIGN-06-dashboard.md)

- [Sprint 07 — Core flows](sprints/sprint-07-frontend-core-flows/README.md) và [Sprint 08 — Timebox C & R](sprints/sprint-08-frontend-collaboration-quality/README.md) đã hoàn thành 100% và được Developer đóng nghiệm thu (2026-11-28): `REDESIGN-05..16` & `REFINE-01..07` đều `COMPLETED` (`97/97` tests, Lighthouse Accessibility `100`, bundle `498.48 kB`). [REFINE-03..06](reports/frontend-redesign/REFINE-03-to-06-implementation.md) · [REFINE-07](reports/frontend-redesign/REFINE-07-regression-visual-qa.md) · [REDESIGN-15](reports/frontend-redesign/REDESIGN-15-responsive-accessibility.md) · [REDESIGN-16](reports/frontend-redesign/REDESIGN-16-visual-qa.md)
- [Sprint 09 — Notifications, Dashboard & Audit Log](sprints/sprint-09-notifications-dashboard-audit/README.md) đạt 7/7 task và đã được Developer duyệt đóng ngày 2026-11-29 (`COMPLETED`) cho `US-NOTI-01` và `US-DASH-01`. [Báo cáo NOTI-01](reports/06-notifications-dashboard/NOTI-01-notifications-schema.md) · [Báo cáo NOTI-02](reports/06-notifications-dashboard/NOTI-02-notification-api-outbox.md) · [Báo cáo NOTI-03](reports/06-notifications-dashboard/NOTI-03-socket-realtime-frontend.md) · [Báo cáo DASH-01](reports/06-notifications-dashboard/DASH-01-audit-schema-ports.md) · [Báo cáo DASH-02](reports/06-notifications-dashboard/DASH-02-dashboard-audit-api.md) · [Báo cáo DASH-03](reports/06-notifications-dashboard/DASH-03-dashboard-audit-frontend.md)

- Kiểm thử hồi quy, Chrome và Lighthouse đã đạt trên bản `910dc4d`. PostgreSQL và Notification Center xác nhận hỗ trợ loại `TASK_UPDATED`. [Báo cáo NOTI-DASH-INT-01](reports/06-notifications-dashboard/NOTI-DASH-INT-01-integration-review.md)

- [Sprint 11 — Release](sprints/sprint-11-release/README.md) đã hoàn thành 5/5 task và được Developer duyệt đóng ngày 2026-11-29 (`COMPLETED`). [REL-01](reports/08-release/REL-01-security-observability.md) · [REL-02](reports/08-release/REL-02-playwright-e2e.md) · [REL-03](reports/08-release/REL-03-perf-ai-eval-backup.md) · [REL-04](reports/08-release/REL-04-prod-readiness-ci.md) · [REL-INT-01](reports/08-release/REL-INT-01-release-review.md)

## Backlog

### US-AUTH-01 — Đăng ký, đăng nhập, refresh, logout
- Epic: AUTH; priority: Must; FR-AUTH-01 / UC-AUTH-01.
- Story: Là Guest / User, tôi muốn đăng ký, đăng nhập, refresh, logout để hoàn thành công việc trong phạm vi quyền.
- Acceptance: Đăng nhập đúng trả token; sai trả 401; Email duy nhất; refresh token xoay vòng và thu hồi.
- Tiến độ và dependencies của từng Task được quản lý tại [Sprint 01 Backlog](sprints/sprint-01-authentication/README.md#sprint-backlog).
- Sprint 01 đã nghiệm thu. AUTH-12 đạt regression, browser smoke, code review và GitHub Actions.
- Tasks: Khởi tạo Express.js + TS + Pino/Helmet/CORS/rate-limit; Prisma schema & Prisma Migrate (`users`, `refresh_tokens` + custom SQL `LOWER(email)` unique); auth service (`bcrypt`, JWT, refresh rotation/reuse detection) & Zod schemas; UI form (React Hook Form + Zod); integration test (Vitest + Supertest + PostgreSQL test DB), review.

### US-WS-01 — Tạo workspace, mời và quản lý thành viên

- Tiến độ Workspace và Project theo [Sprint 02 Backlog](sprints/sprint-02-workspace-project/README.md#sprint-backlog).
- WS-04 đã hoàn thành. Xem [báo cáo](reports/02-workspace-project/WS-04-workspace-frontend.md).
- WS-03 đã hoàn thành. Xem [báo cáo](reports/02-workspace-project/WS-03-workspace-invitations.md).
- WS-01 đã hoàn thành schema và kiểm chứng migration trên PostgreSQL test.
- WS-02 đã kiểm chứng Workspace API, membership, chuyển quyền Owner và cách ly workspace bằng Supertest trên PostgreSQL test.
- Epic: WS; priority: Must; FR-WS-01 / UC-WS-01.
- Story: Là Owner / Admin, tôi muốn tạo workspace, mời và quản lý thành viên để hoàn thành công việc trong phạm vi quyền.
- Acceptance: Người được mời đúng email chấp nhận một lần; Owner cuối không được rời; lời mời hết hạn sau 48 giờ.
- Tasks: Prisma Migrate (`workspaces`, `workspace_members`, `invitations` + custom SQL partial unique pending invite); Express workspace RBAC middleware & service (`prisma.$transaction` cho create/transfer/accept); UI quản lý workspace & invite; integration test (Vitest + Supertest), review.

### US-PROJ-01 — Tạo, cập nhật, lưu trữ project và quản lý thành viên
- PROJ-01 và PROJ-02 đã hoàn thành. Xem [Project schema](reports/02-workspace-project/PROJ-01-project-database.md) và [Project API](reports/02-workspace-project/PROJ-02-project-api-authorization.md).
- PROJ-03 đã hoàn thành. Xem [báo cáo](reports/02-workspace-project/PROJ-03-project-frontend.md).
- Sprint 02 đã nghiệm thu 8/8 Task. Regression, browser smoke và [GitHub Actions](https://github.com/TrTinh34/flowpilot-ai/actions/runs/45853025353) đều đạt.
- Epic: PROJ; priority: Must; FR-PROJ-01 / UC-PROJ-01.
- Story: Là Owner / Admin / Manager, tôi muốn tạo, cập nhật, lưu trữ project và quản lý thành viên để hoàn thành công việc trong phạm vi quyền.
- Acceptance: Manager tạo task trong project được cấp quyền; Project thuộc đúng workspace; project lưu trữ chỉ đọc.
- Tasks: Prisma Migrate (`projects`, `project_members`); Express project/resource authorization middleware (DB membership check, trả 404/403 chuẩn tenant isolation) & service/API; UI danh sách & cài đặt project; integration test (Vitest + Supertest), review.

### US-TASK-01 — Tạo task, subtask, giao việc, deadline, priority
- Tiến độ và dependencies theo [Sprint 03 Backlog](sprints/sprint-03-task-board/README.md#sprint-backlog). TASK-01 đã kiểm chứng migration trên PostgreSQL test.
- TASK-03 đã tích hợp Project Tasks, Task Detail, subtask và My Tasks. Frontend tests xác nhận thao tác và xử lý version conflict.
- Epic: TASK; priority: Must; FR-TASK-01 / UC-TASK-01.
- Story: Là Manager / Member, tôi muốn tạo task, subtask, giao việc, deadline, priority để hoàn thành công việc trong phạm vi quyền.
- Acceptance: Task được giao xuất hiện trong My Tasks; Assignee thuộc project; subtask cùng project; deadline hợp lệ.
- Tasks: Prisma Migrate (`tasks` + `version >= 0` check); Express task service/API với Zod validation & optimistic update (`updateMany` theo `version`); UI task detail & subtask (React Hook Form + TanStack Query); integration test (Vitest + Supertest) & RTL component test, review.

### US-BOARD-01 — Kanban, kéo thả và sắp xếp task
- BOARD-01 đã kiểm chứng Board Move API, quyền theo project và cập nhật đồng thời trên PostgreSQL test.
- BOARD-02 đã tích hợp Kanban theo project, kéo thả, điều khiển bằng bàn phím và tải lại board khi xung đột version.
- Sprint 03 đã nghiệm thu 7/7 Task. TASK-BOARD-INT-01 đã qua regression PostgreSQL, smoke test Edge và GitHub Actions. [Báo cáo kiểm chứng](reports/03-task-board/TASK-BOARD-INT-01-integration-review.md)
- Epic: BOARD; priority: Must; FR-BOARD-01 / UC-BOARD-01.
- Story: Là Manager / Member, tôi muốn kanban, kéo thả và sắp xếp task để hoàn thành công việc trong phạm vi quyền.
- Acceptance: Hai cập nhật đồng thời không ghi đè âm thầm; Kiểm tra version khi di chuyển; cập nhật thứ tự nguyên tử.
- Tasks: Express board move API dùng `prisma.$transaction` + `SELECT ... FOR UPDATE` trên project row, kiểm tra `version` trả 409 khi conflict; UI Kanban bằng `dnd-kit` + nút đổi trạng thái thay thế; integration test concurrency (Vitest + Supertest) & RTL test, review.

### US-COL-01 — Bình luận, mention, đính kèm
- Triển khai theo [Sprint 05 — Collaboration](sprints/sprint-05-collaboration/README.md) trong Sprint Index. Bảng roadmap phía trên giữ các mốc dự kiến ban đầu.
- COL-01 đã kiểm chứng schema bình luận và tệp đính kèm trên PostgreSQL test. [Báo cáo COL-01](reports/05-collaboration/COL-01-collaboration-schema.md)
- COL-02 đã kiểm chứng Comment API và ghi sự kiện mention trong cùng transaction. [Báo cáo COL-02](reports/05-collaboration/COL-02-comment-api.md)
- COL-03 đã kiểm chứng Attachment API, giới hạn tệp và cleanup với fake storage. [Báo cáo COL-03](reports/05-collaboration/COL-03-attachment-api.md)
- COL-04 đã nối Collaboration UI với backend thật và kiểm thử trên Edge. [Báo cáo COL-04](reports/05-collaboration/COL-04-collaboration-frontend.md)
- Sprint 05 đã nghiệm thu 5/5 task. Việc gửi thông báo mention tới người nhận thuộc US-NOTI-01. [Báo cáo nghiệm thu](reports/05-collaboration/COL-INT-01-integration-review.md)
- Epic: COL; priority: Must; FR-COL-01 / UC-COL-01.
- Story: Là Manager / Member, tôi muốn bình luận, mention, đính kèm để hoàn thành công việc trong phạm vi quyền.
- Acceptance: Bình luận hiển thị và người được mention nhận thông báo; Mention chỉ thành viên project; file tối đa 10 MB.
- Tasks: Prisma Migrate (`comments`, `attachments`); Express multipart upload & magic-byte/MIME validation, S3 integration & signed download URL, ghi `outbox_events` khi mention; UI comment/mention & upload; integration test (Vitest + Supertest với fake storage), review.

### US-NOTI-01 — Thông báo trong app và real-time
- Tiến độ theo [Sprint 09 Backlog](sprints/sprint-09-notifications-dashboard-audit/README.md#sprint-backlog) (`NOTI-01..03`).
- Epic: NOTI; priority: Must; FR-NOTI-01 / UC-NOTI-01.
- Story: Là User, tôi muốn thông báo trong app và real-time để hoàn thành công việc trong phạm vi quyền.
- Acceptance: Reconnect tải lại thông báo chưa đọc; Chỉ người nhận đọc hoặc đánh dấu đã đọc.
- Tasks: Prisma Migrate (`notifications`, `outbox_events`); Socket.IO server với JWT handshake auth & server-managed rooms (`user:{userId}`, `project:{projectId}`), outbox worker trong `src/jobs/`, REST inbox endpoints; UI Socket.IO Client & notification inbox; integration test Socket.IO auth/room isolation (Vitest + Supertest + Socket.IO client), review.

### US-DASH-01 — Dashboard tiến độ, My Tasks, audit log
- Tiến độ theo [Sprint 09 Backlog](sprints/sprint-09-notifications-dashboard-audit/README.md#sprint-backlog) (`DASH-01..03`).
- Epic: DASH; priority: Must; FR-DASH-01 / UC-DASH-01.
- Story: Là Manager / Member, tôi muốn dashboard tiến độ, my tasks, audit log để hoàn thành công việc trong phạm vi quyền.
- Acceptance: Số task hoàn thành khớp dữ liệu; Thống kê theo quyền; audit chỉ Owner/Admin/Manager trong phạm vi.
- Tasks: Prisma Migrate (`audit_logs`); Express dashboard aggregation (`/dashboard`, `/me/tasks`, `/audit`) kiểm tra quyền theo scope; UI biểu đồ Recharts & trang My Tasks/Audit; integration test (Vitest + Supertest) & RTL test, review.

### US-AI-01 — Sinh kế hoạch AI, chỉnh sửa và xác nhận
- [Sprint 10](sprints/sprint-10-ai-planning/README.md) đã hoàn thành 6/6 task và được Developer duyệt đóng ngày 2026-11-29 (`COMPLETED`). [Báo cáo AI-01](reports/07-ai-planning/AI-01-ai-plan-schema.md) · [Báo cáo AI-02](reports/07-ai-planning/AI-02-ai-provider.md) · [Báo cáo AI-03](reports/07-ai-planning/AI-03-ai-plan-api-worker.md) · [Báo cáo AI-04](reports/07-ai-planning/AI-04-confirm-ai-plan.md) · [Báo cáo AI-05](reports/frontend/AI-05-ai-planner-integration.md) · [Báo cáo AI-INT-01](reports/07-ai-planning/AI-INT-01-integration-review.md)
- Epic: AI; priority: Must; FR-AI-01 / UC-AI-01.
- Story: Là Manager, tôi muốn sinh kế hoạch ai, chỉnh sửa và xác nhận để hoàn thành công việc trong phạm vi quyền.
- Acceptance: JSON sai không tạo task; xác nhận hai lần không nhân đôi; Không tạo task trước xác nhận; xác nhận idempotent.
- Tasks: Prisma Migrate (`ai_plans`); AI Provider Abstraction (`AiProvider` interface + Node.js SDK adapter + `FakeAiProvider`), Zod structured output validation, in-process async job worker (`src/jobs/`) có lease, idempotent confirm trong `prisma.$transaction` (`FOR UPDATE`); UI AI brief + Preview/Edit/Confirm; integration test fake provider/timeout/idempotency (Vitest + Supertest), review.

## Definition of Done
Acceptance pass; backend authorization; migration reviewed (`prisma/migrations`); unit/integration tests (Vitest/Supertest/RTL); UI loading/error/empty states; API contract updated; PR self-review; CI green. Không có lỗi critical/high chưa xử lý. Mỗi sprint review lại scope. Nếu thiếu thời gian, bỏ attachment trước, sau đó dashboard nâng cao; giữ tenant isolation, Kanban và AI approval.


## Frontend Visual Redesign · Initiative

**IN_PROGRESS.** Project Owner duyệt roadmap 3 sprint và 10 task ngày 2026-12-03. Visual A đã nghiệm thu. Visual B đạt 3/3 task và READY_FOR_REVIEW. Visual C chờ phê duyệt riêng. [Initiative và Roadmap](sprints/frontend-visual-redesign/README.md) · [Planning Report](reports/frontend-redesign/visual-redesign-planning-report.md) · [Visual A Report](reports/frontend-redesign/visual-a-sprint-report.md) · [Visual B Report](reports/frontend-redesign/visual-b-sprint-report.md).

- Cập nhật 2026-12-03 · Presentation layer theo hướng Jira-inspired workspace đã có implementation và browser evidence. Visual C và VDR-10 tiếp tục theo tiêu chí hiện hành. [Implementation Report](reports/frontend-redesign/jira-inspired-workspace-rebuild.md).

## Stitch-Driven Frontend V2 Rebuild · Initiative (`FRONTEND-V2-STITCH`)

**IN_PROGRESS (`DEC-V2-001`..`DEC-V2-006` APPROVED 2026-12-03).** `V2-S0..V2-S5` (`COMPLETED`) · `V2-S6` (`IN_REVIEW`) · `V2-S7` (`PENDING`). [Initiative & Roadmap](sprints/frontend-v2/README.md) · [Decision Log](sprints/frontend-v2/decisions.md) · [Coverage Audit](design/frontend-v2/coverage-audit.md) · [V2-S0 Report](reports/frontend-v2/stitch-import-and-preparation-report.md).

### Technical Debt & Deferred Verification (Recorded in V2-S4 Closure)
- **Server-side Workspace-Scoped My Tasks (`GET /api/v1/me/tasks?workspaceId=...`):** Hiện tại Frontend V2 lọc an toàn across all pages qua `listWorkspaceMyTasks`; cân nhắc bổ sung filter server-side cho workspace dữ liệu lớn ở sprint tối ưu hiệu năng.
- **AI Confirmation Performance Monitoring & Concurrent Load Testing:** Theo dõi `AI_CONFIRM_TX_TIMEOUT_MS` (15000ms) và kiểm thử concurrent workload lớn trên production-like DB.
- **Live S3 Attachment Verification (`V2-S3`):** `NOT_VERIFIED` / `DEFERRED` sang `V2-S6`/`V2-S7` (yêu cầu cấu hình `S3_BUCKET` và credentials).

### Backlog Future Enhancements (Deferred by `DEC-V2-003` Backend Scope Freeze)
- **Enterprise SSO (SAML):** Hỗ trợ đăng nhập SAML SSO trên màn Login.
- **Global Search API (`⌘K`):** Full-text search backend across workspaces, projects và tasks (V2 MVP dùng client-side Command Palette theo `DEC-V2-004`).
- **Delete Project (`DELETE /api/v1/projects/:projectId`):** Hỗ trợ xóa project trong Project Settings Danger Zone.
- **Update Workspace Details (`PATCH /api/v1/workspaces/:workspaceId`):** Hỗ trợ cập nhật tên/thông tin workspace trong Workspace Settings.
- **User Profile Update & Change Password (`PATCH /auth/me`, `POST /auth/change-password`):** Hỗ trợ chỉnh sửa profile và đổi mật khẩu.
- **Decline Workspace Invitation (`POST /api/v1/invitations/decline`):** Hỗ trợ từ chối lời mời workspace trên màn `/invitations/accept`.
- **Remove Project Member (`DELETE /api/v1/projects/:projectId/members/:userId`):** Hỗ trợ xóa thành viên khỏi project trên màn Project Settings & Members.
