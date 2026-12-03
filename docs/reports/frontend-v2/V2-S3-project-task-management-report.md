# Báo cáo · V2-S3 Project & Task Management (kèm V2-S2 Closure)

- **Initiative:** `FRONTEND-V2-STITCH` ([Initiative README](../../sprints/frontend-v2/README.md))
- **Sprint:** `V2-S3` ([V2-S3.md](../../sprints/frontend-v2/sprints/V2-S3.md)) · `V2-S2` ([V2-S2.md](../../sprints/frontend-v2/sprints/V2-S2.md))
- **Trạng thái:** `V2-S2` `COMPLETED` · `V2-S3` `IN_REVIEW` (5/5 tasks `COMPLETED` về mặt kỹ thuật, chờ Project Owner nghiệm thu để mở `V2-S4`)

## 1. Tóm tắt triển khai (`V2-S3-01..05`)

1. **`V2-S3-01` — Project Overview (`ProjectOverviewPage.tsx`, `node_7377300279215966102`):**
   - Nối `GET /projects/:id/members`, `GET /projects/:id/dashboard`, `GET /projects/:id/tasks`, `GET /projects/:id/audit`.
   - Hiển thị KPIs, Status & Priority distribution bars từ dữ liệu thật, Upcoming deadlines, Recent project activity, Team members.
2. **`V2-S3-02` — Project Kanban Board (`ProjectBoardPage.tsx`, `useBoardOrchestration.ts`, `board.rules.ts`):**
   - Desktop 4 cột với isolated `overflow-x-auto` (VDR-05 overflow guard), HTML5 Drag & Drop + status-move select (keyboard/touch accessible), optimistic update + rollback + `Unable to sync board` / `Retry Sync` khi `409 Conflict`, Mobile status tabs (`node_14876330906013727294`).
3. **`V2-S3-03` — Project Task Management (`ProjectTasksPage.tsx`, `node_3467690327926574554`):**
   - Table view, search, status chips, sort (`position`, `priority`, `dueDate`), pagination, Edit & Inspect triggers, EmptyState & ErrorState.
4. **`V2-S3-04` — Task Creation & Editing (`TaskFormDialog.tsx`, `task.schema.ts`, `node_736811387867176916`):**
   - Create & Edit mode, Zod validation (`YYYY-MM-DD` dueDate), assignee selector từ `getProjectMembers`, duplicate-submit prevention, cache invalidation.
5. **`V2-S3-05` — Task Inspector & Standalone Task Detail (`TaskInspectorDrawer.tsx`, `TaskDetailPage.tsx`, `TaskDetailContent.tsx`, `useTaskDetailOrchestration.ts`):**
   - Tái sử dụng 100% logic qua `useTaskDetailOrchestration` & `TaskDetailContent` giữa Drawer (`node_8706342001802004306`) và `/tasks/:taskId` (`node_17427687818414898472`, `node_11605790043842963174`): metadata edit, status move, Subtasks (`parentId`), Comments, Attachments upload/download.

## 2. Kết quả kiểm chứng

| Kiểm tra | Kết quả | Bằng chứng |
|---|---|---|
| `npm run typecheck` (`tsc --noEmit`) | `PASSED` | 0 errors |
| `npm run lint` (`eslint .`) | `PASSED` | 0 errors, 0 warnings |
| `npm run test` (`vitest run`) | `PASSED` | 9 test files, 24/24 tests passed (bao gồm `board.rules`, `409` rollback, `TaskFormDialog`, `TaskDetailPage`, `403/404`) |
| `npm run build` (`vite build`) | `PASSED` | Built cleanly (`7.42s`) |
| Live Backend + Playwright E2E (`http://localhost:5174` ↔ `http://localhost:3000`) | `PASSED` | Overview, Board Empty, Create Task, Status Move (`PATCH /move` 200 + persist on reload), Inspector (Subtask + Comment), Edit Task, Task List, Standalone Detail + Reload, Unauthorized Error State đều `true`; 0 overflow trên `1920..360px`; 11/11 screenshots; `pageErrors: []`. |
