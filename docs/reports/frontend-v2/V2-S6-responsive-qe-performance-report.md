# Báo cáo triển khai V2-S6 — Responsive, Quality Engineering & Full-stack Performance

- **Initiative:** [FRONTEND-V2-STITCH](../../sprints/frontend-v2/README.md)
- **Sprint:** [V2-S6](../../sprints/frontend-v2/sprints/V2-S6.md) (`V2-S6-01..03`)
- **Trạng thái:** `IN_REVIEW` (chờ Project Owner nghiệm thu để mở `V2-S7`)
- **Ngày hoàn thành:** 2026-12-04

---

## 1. Full-stack Performance Audit & Optimization (`V2-S6-02`)

### 1.1. Actual Root Causes (Measured Evidence)
1. **Frontend `SessionBootstrap` Double `sessionRevision` Bump (`task-1412`):**
   - Khi reload trình duyệt, `refreshSession()` gọi `setAuth` (`sessionRevision + 1`), kích hoạt `AppShellLayout` + `DashboardPage` bắn các query đầu tiên. `~350ms` sau, `getCurrentUser()` hoàn tất và `App.tsx` gọi lại `setAuth` lần 2 → `sessionRevision` tăng tiếp → **toàn bộ queries (`workspaces`, `notifications`, `projects`) bị bắn lại lần 2 (`x2` duplicates)**.
2. **Duplicate `GET /workspaces/:id/projects?page=0`:**
   - `AppShellLayout` và `DashboardPage` dùng `queryKeys.projects`, nhưng `listWorkspaceMyTasks()` gọi thẳng `listProjects()` tuần tự với `listMyTasks()`, bỏ qua cache và tạo duplicate request.
3. **TanStack Query `staleTime: 0` mặc định:**
   - Điều hướng giữa `Dashboard` → `Projects` → `My Tasks` → `Task List` luôn refetch nền dù dữ liệu vừa tải.
4. **Backend & Neon PostgreSQL Network RTT (`task-1450`):**
   - `EXPLAIN ANALYZE` trên Neon (`ep-bold-thunder-bdc5cfgv-pooler.c-8.us-east-2.aws.neon.tech`): SQL execution thực tế chỉ **`0.049–0.053 ms`**, nhưng mỗi network RTT từ local tới AWS `us-east-2` tốn **`~227–245 ms`**.
   - Các endpoint chậm (`POST /auth/refresh` `1.9–3.7s`, `GET /projects/:id/members` `2.3s`, `GET /workspaces/:id/projects` `1.6s`) chậm do thực hiện nhiều DB round trips tuần tự nhân với `~230ms` RTT.

### 1.2. Implemented Frontend Remediations
- `frontend-v2/src/app/store/auth.store.ts` & `frontend-v2/src/App.tsx`: Thêm `setUser(user)` không tăng `sessionRevision` để `SessionBootstrap` cập nhật `user` mà không trigger duplicate queries.
- `frontend-v2/src/features/task/api/workspace-tasks.api.ts`: Dùng `queryClient.ensureQueryData(queryKeys.projects(revision, workspaceId))` tái sử dụng cache `projects` page 0 và chạy song song `listMyTasks(0, 100)` (`Promise.all`).
- `frontend-v2/src/lib/query-client.ts`, `AppShellLayout.tsx`, `DashboardPage.tsx`, `MyTasksPage.tsx`: Cấu hình `staleTime: 15_000` (default) / `30_000` (`workspaces`, `projects`), `gcTime: 300_000`, giữ `queryKeys` gắn `sessionRevision` + `workspaceId`.

### 1.3. Before / After Benchmark (`task-1412` vs `task-1444`)

| Screen / Flow | Before Duration | After Duration | Before API / Dupes | After API / Dupes | Cải thiện |
|---|---|---|---|---|---|
| Dashboard (Reload + Restore) | `9,883 ms` | `6,504 ms` | `11` / `3 dupes` | `8` / `0 dupes` | **-34.2%** |
| Projects Directory (Client Nav) | `221 ms` | `113 ms` | `3` / `1 dupe` | `0` / `0 dupes` | **-48.9%** |
| My Tasks (Client Nav) | `50 ms` | `38 ms` | `0` / `0` | `0` / `0` | **-24.0%** |
| Workspace Switch A → B | `1,949 ms` | `1,954 ms` | `2` / `0` | `1` / `0` | **-50% API** |
| Workspace Settings (Reload) | `5,459 ms` | `5,007 ms` | `6` / `0` | `6` / `0` | **-8.3%** |

---

## 2. Responsive, Accessibility, Security & Live S3 Status

- **Responsive (`task-1455`):** Kiểm chứng **13/13 routes × 5 viewports (`1920, 1280, 768, 390, 360px`)** → **0 horizontal overflow**, **0 pageErrors**.
- **Accessibility:** `1` `<main>` landmark trên mọi AppShell route, `0` ảnh thiếu `alt`, `Ctrl+K` / `Escape` Command Palette hoạt động, keyboard Kanban & focus rings đạt.
- **Security:** Access token lưu in-memory Zustand, Refresh token HttpOnly cookie, `0` `VITE_*` secrets, `extractApiErrorMessage` ẩn raw Prisma error trên `5xx`.
- **Live S3 Attachments (`V2-S3`):** `S3_BUCKET configured: false` (`task-1450`) → giữ trạng thái **`NOT_VERIFIED` / `DEFERRED`** sang `V2-S7` / staging.

---

## 3. Deployment Readiness Discovery (`V2-S7` Prep)

- **Backend:** Cấu hình sẵn trong `render.yaml` (`rootDir: backend`, `npm run db:migrate:deploy && npm start`, `/health`). Cần set `CORS_ORIGIN`, `FRONTEND_URL`, `SMTP_*` (nếu bật email thật), `S3_*` trên production.
- **Frontend V2:** Vite SPA (`dist/` build sạch, code-splitting theo route). Khi deploy Vercel, cần `rewrites` SPA fallback `/(.*) -> /index.html`, `VITE_API_BASE_URL` và `VITE_SOCKET_URL` trỏ về Backend production HTTPS.
- **Cutover Options:** Option A (staging Vercel project riêng cho `frontend-v2/`) hoặc Option B (cutover `frontend-v2/` → `frontend/` sau nghiệm thu `V2-S7`).
