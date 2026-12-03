# Báo cáo triển khai V2-S5 — Notifications, Settings & Profile

- **Initiative:** [FRONTEND-V2-STITCH](../../sprints/frontend-v2/README.md)
- **Sprint:** [V2-S5](../../sprints/frontend-v2/sprints/V2-S5.md) (`V2-S5-01..04`)
- **Trạng thái:** `IN_REVIEW` (chờ Project Owner nghiệm thu để mở `V2-S6`)
- **Ngày hoàn thành:** 2026-12-04

---

## 1. Tóm tắt triển khai (`V2-S5-01..04`)

1. **`V2-S5-01` — Notifications Center & Socket.IO Realtime (`PASSED`):**
   - Triển khai `NotificationsPage.tsx` (`/notifications`), `useNotificationsFeed.ts`, `notification.api.ts`, `notification.types.ts`, `socket-client.ts`, `useNotificationSocket.ts` và unread badge trên `AppShellLayout.tsx`.
   - Notifications là user-global (gắn `sessionRevision` trong `queryKeys.ts`, không bị lọc mất khi đổi Active Workspace). Deep-link `/tasks/:taskId` và `/projects/:projectId/overview` tự động đồng bộ `activeWorkspaceId`.
   - Kiểm chứng live Socket.IO (`task-1309`): `COMMENT_MENTIONED` từ Owner Alpha → Outbox Worker → `notification:new` cập nhật UI Member Charlie, `Mark all as read` persist qua reload.

2. **`V2-S5-02` — Workspace Settings, Members, Invitations & Ownership Transfer (`PASSED`):**
   - Triển khai `WorkspaceSettingsPage.tsx` (`/workspaces`) và `TransferOwnershipDialog.tsx` (`node_4091287132688375654`).
   - Tuân thủ `DEC-V2-003`: General Information hiển thị read-only (không có nút `Save Changes`), `Member access (Restricted)` ẩn hoàn toàn controls quản trị, Invite hiển thị local `previewUrl` thật (không fake email delivery), Role change, Remove member (`ConfirmDialog`), và Transfer Ownership (chọn eligible member + cảnh báo hậu quả + checkbox xác nhận + kiểm chứng live transfer).

3. **`V2-S5-03` — Project Settings & Project Members (`PASSED`):**
   - Triển khai `ProjectSettingsPage.tsx` (`/projects/:projectId`) theo `node_18167895351304306305` và `node_14575335942323146415`.
   - Tự động đồng bộ `activeWorkspaceId` theo `project.workspaceId`. Hỗ trợ cập nhật `name`/`status` (`PATCH /projects/:id`) và thêm eligible workspace members (`POST /projects/:id/members`). Ẩn `Delete Project` và `Remove Project Member` theo `DEC-V2-003`.

4. **`V2-S5-04` — User Profile & Session Restoration Fix (`PASSED`):**
   - Triển khai `ProfilePage.tsx` (`/settings/profile`) theo `node_6868927805231974315`: hiển thị read-only `displayName`, `email`, role của Active Workspace, links `/workspaces` & `/my-tasks` và `Sign Out` (ẩn `Save Profile` và `Change Password` theo `DEC-V2-003`).
   - Sửa lỗi `SessionBootstrap` trong `frontend-v2/src/App.tsx`: kiểm tra `sessionRevision === prevRevision && accessToken` sau `refreshSession()` + `getCurrentUser()` để `user` không bị `null` khi reload trình duyệt.

---

## 2. Quality Gates & Live Evidence

- `npm run typecheck`: **PASSED** (0 errors).
- `npm run lint`: **PASSED** (0 errors, 0 warnings).
- `npm run test` (`vitest run`): **PASSED** — **13/13 test files, 42/42 tests pass** (gồm `notifications-realtime.test.tsx` và `settings-administration.test.tsx`).
- `npm run build`: **PASSED**.
- **Live Backend (`http://localhost:3000`) + Socket.IO + Playwright E2E (`http://localhost:5174`, `task-1309`):**
  - `SEED_S5`, `LIVE_NOTIFICATIONS_SOCKET`, `MEMBER_RESTRICTED_VIEW`, `PROJECT_SETTINGS_MEMBERS`, `TRANSFER_OWNERSHIP`, `PROFILE_SIGNOUT_RESPONSIVE` (`1920..360px`, 0 horizontal overflow): **6/6 PASSED**.
- **Screenshots (`docs/reports/frontend-v2/screenshots/`):** `v2-s5-notifications-desktop.png`, `v2-s5-notifications-unread.png`, `v2-s5-notifications-mobile.png`, `v2-s5-workspace-settings-desktop.png`, `v2-s5-workspace-settings-mobile.png`, `v2-s5-workspace-member-restricted.png`, `v2-s5-workspace-invite-result.png`, `v2-s5-transfer-ownership-dialog.png`, `v2-s5-transfer-ownership-result.png`, `v2-s5-project-settings-desktop.png`, `v2-s5-project-settings-mobile.png`, `v2-s5-project-members.png`, `v2-s5-profile-desktop.png`, `v2-s5-profile-mobile.png`.
- **Deferred:** Live S3 Attachments (`V2-S3`) giữ ở `NOT_VERIFIED` / `DEFERRED` sang `V2-S6`/`V2-S7`.
