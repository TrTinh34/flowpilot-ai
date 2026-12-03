# Báo cáo triển khai & nghiệm thu V2-S4 — AI Planner, Workspace Isolation & AI Confirmation Transaction Reliability

- **Initiative:** [FRONTEND-V2-STITCH](../../sprints/frontend-v2/README.md)
- **Sprint:** [V2-S4](../../sprints/frontend-v2/sprints/V2-S4.md) (`V2-S4-01..03`) + **Phase A** (Workspace Isolation) + **Phase B** (`V2-S3` Closure) + **Backend AI Confirm Transaction Reliability**
- **Trạng thái:** `IN_REVIEW` (**READY FOR OWNER ACCEPTANCE**; giữ `IN_REVIEW` chờ Project Owner phê duyệt, chưa bắt đầu `V2-S5`)
- **Ngày cập nhật:** 2026-12-04

---

## 1. Root Cause Analysis & Optimization (Backend AI Confirmation)

1. **Defect Reproduction (`task-957` & `task-1018`):**
   - Trước tối ưu, `ConfirmAiPlan` (`backend/src/modules/ai/application/confirm-ai-plan.ts`) lặp tuần tự `createTask()` + `recordTaskCreated()` cho từng task trong `PrismaAiConfirmUnitOfWork`.
   - Tổng số database round trips trong một interactive `$transaction` là `8 + 2*N` (với `N` từ 1 đến 30 theo `ai-plan-output.validator.ts`).
   - Trên Neon PostgreSQL remote (~270–350ms/RTT), `N = 6` phát sinh 20 sequential RTTs → vượt quá Prisma default interactive transaction timeout `5000ms` (thực tế `5310–5851ms`, trả về `500 INTERNAL_ERROR` / `P2028` tại `prisma-audit.repository.ts:19`).

2. **Implemented Optimization Strategy:**
   - Thay thế vòng lặp tuần tự `createTask` + `recordTaskCreated` bằng batch operations trong cùng 1 transaction:
     - `createTasks(projectId, tasks, firstPosition)` dùng `tx.task.createMany(...)` với `randomUUID()` tạo trước, giữ nguyên `position = firstPosition + index` và trả về đúng `taskIds[]`.
     - `recordTasksCreated(...)` dùng `tx.auditLog.createMany(...)` ghi toàn bộ `TASK_CREATED` audit logs trong 1 round trip.
   - Giảm số DB round trips từ `8 + 2*N` (tối đa **68** RTTs ở 30 tasks) xuống **hằng số `10` RTTs** cho mọi workload `1..30` tasks.
   - Cấu hình timeout hẹp riêng cho `PrismaAiConfirmUnitOfWork`: `AI_CONFIRM_TX_TIMEOUT_MS` (mặc định `15000`ms, range `5000..60000`, `maxWait: 5000`ms) trong `backend/src/config/env.ts` và `backend/.env.example`.

3. **Before / After Benchmark (Measured on Neon PostgreSQL, `task-1018` vs `task-1037`):**

| Workload | Before HTTP | Before Duration | After HTTP | After Duration | Persisted Tasks / Audit |
|---|---|---|---|---|---|
| 2 Tasks | `200` | `5144 ms` | `200` | `4821 ms` | `2 / 2` |
| 6 Tasks | `500` (`P2028`) | `5851 ms` | `200` | `5016 ms` | `6 / 6` |
| 10 Tasks | `500` (`P2028`) | `5768 ms` | `200` | `4994 ms` | `10 / 10` |
| 20 Tasks | `500` (`P2028`) | `5919 ms` | `200` | `4723 ms` | `20 / 20` |
| 30 Tasks (Max) | `500` (`P2028`) | `5772 ms` | `200` | `5086 ms` | `30 / 30` |

---

## 2. Atomicity, Idempotency, Concurrency & Live E2E

- **Atomicity & Rollback (`ai-plan-confirm.postgres.test.ts` — `PASSED`, `2125ms`):** Controlled failure injection (`CHECK (event_type <> 'AI_PLAN_CONFIRMED')`) tại bước ghi outbox gây rollback toàn bộ (`0` tasks, `0` audit logs, `0` outbox events, `aiPlan.status === 'READY'`).
- **Concurrency & Idempotency:** Concurrent `Promise.all([confirm, confirm])` và repeated replay đều trả về cùng `taskIds` (`200 OK`), chỉ tạo 1 set tasks và 1 outbox event.
- **Live Gemini + PostgreSQL 25-Step E2E (`task-1062` — `PASSED`):** Sinh và confirm toàn bộ **6 tasks** (không cắt bớt, kèm sửa tiêu đề `[E2E] ...`), xác minh 6 `confirmedTaskIds` tồn tại trong PostgreSQL qua Backend API, reload browser, Project Overview, Kanban Board, Task List, Workspace A Dashboard và cô lập hoàn toàn khỏi Workspace B.
- **Frontend V2 Error Hardening:** `extractApiErrorMessage` (`frontend-v2/src/services/api-client.ts`) ẩn raw Prisma error/stack trên HTTP `>= 500` / `INTERNAL_ERROR`.

---

## 3. Quality Gates & Changed Files

- **Backend:** `typecheck` (`PASSED`), `lint` (`PASSED`), `test:unit` (`17/17` files, `107/107` tests `PASSED`), `test:architecture` (`5/5` tests `PASSED`), `build` (`PASSED`), Postgres integration tests (`ai-plan-confirm.postgres.test.ts`, `ai-planning.integration.test.ts` `PASSED`).
- **Frontend V2:** `typecheck` (`PASSED`), `lint` (`0` errors, `0` warnings `PASSED`), `test` (`11/11` files, `37/37` tests `PASSED`), `build` (`PASSED`), Live E2E (`task-1062` `PASSED`).
- **Deferred:** Live S3 Attachments (`V2-S3`) giữ ở `NOT_VERIFIED` / `DEFERRED` sang `V2-S6`/`V2-S7`.

### Changed Files
- Backend: `backend/src/config/env.ts`, `backend/.env.example`, `backend/src/modules/ai/application/confirm-ai-plan.ts`, `backend/src/modules/ai/infrastructure/prisma-ai-confirm.unit-of-work.ts`, `backend/tests/unit/confirm-ai-plan.use-case.test.ts`.
- Frontend V2: `frontend-v2/src/services/api-client.ts`, `frontend-v2/src/app/store/ui.store.ts`, `frontend-v2/src/features/task/api/task.api.ts`, `frontend-v2/src/features/ai/hooks/useAiPlanPolling.ts`, `frontend-v2/src/features/ai/hooks/useAiPlannerOrchestration.ts`, `frontend-v2/src/features/ai/components/AiPlannerStudio.tsx`, `frontend-v2/src/pages/dashboard/DashboardPage.tsx`, `MyTasksPage.tsx`, `AiPlannerPage.tsx`, `frontend-v2/tests/integration/workspace-isolation.test.tsx`, `ai-planner.test.tsx`.
