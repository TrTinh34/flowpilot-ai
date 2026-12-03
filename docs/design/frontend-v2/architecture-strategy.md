# FlowPilot AI — Frontend V2 Architecture Strategy

## 1. Chiến lược Parallel Greenfield Rebuild (`frontend-v2/`)

Xây dựng `frontend-v2/` song song với `frontend/` (V1) và `backend/` trong cùng monorepo:
- `frontend/` (V1): Giữ nguyên hoạt động, không chỉnh sửa, làm baseline đối chiếu chức năng và fallback rollback.
- `frontend-v2/` (V2): Ứng dụng React + TypeScript + Vite mới, áp dụng hoàn toàn **Stitch Design System** (`docs/design/frontend-v2/stitch/design-system.md`).
- `backend/`: Giữ nguyên 100%, không sửa schema hay API chỉ để phục vụ visual redesign.

### Đánh giá phương án: Parallel `frontend-v2/` vs Isolated Git Branch

| Tiêu chí | Parallel `frontend-v2/` (Khuyến nghị) | Isolated Git Branch trên `frontend/` |
|---|---|---|
| **Rủi ro phá V1** | Gần như bằng 0; V1 luôn chạy song song để đối chiếu | Cao hơn nếu cần hotfix V1 hoặc merge conflict liên tục |
| **So sánh A/B & Parity** | Có thể mở V1 và V2 cùng lúc trỏ chung `backend/` | Phải checkout qua lại giữa 2 branch |
| **Clean Architecture & CSS** | Không bị rò rỉ CSS tokens/classes V1 sang V2 | Dễ sót class Tailwind V1 hoặc `index.css` cũ |
| **Chi phí / Rủi ro** | Cần dọn dẹp `frontend/` sau khi `V2-S7` nghiệm thu | Khó review PR lớn khi diff đè lên toàn bộ V1 |

**Kết luận:** Chọn **Parallel `frontend-v2/`**. Khi `V2-S7` đạt toàn bộ Quality Gates và Project Owner nghiệm thu, thực hiện cutover thay thế `frontend/` và lưu trữ/xóa V1 theo Migration & Rollback Plan.

---

## 2. Kiến trúc nội bộ `frontend-v2/`

Duy trì **Feature-based Architecture + Layered Separation of Concerns**:
- `frontend-v2/src/app/`: Providers (`QueryClientProvider`, `BrowserRouter`), `AppRouter.tsx` (lazy routes + `ProtectedRoute` / `PublicOnlyRoute`), `store/auth.store.ts`, `store/ui.store.ts` (Zustand).
- `frontend-v2/src/services/`: `api-client.ts` (Axios `withCredentials: true`, silent refresh interceptor, `extractApiErrorMessage`).
- `frontend-v2/src/sockets/`: `notification.socket.ts` (Socket.IO client).
- `frontend-v2/src/features/<feature>/`: `api/`, `schemas/` (Zod), `types/`, `hooks/`, `components/` (UI mới theo Stitch).
- `frontend-v2/src/components/ui/` & `components/common/`: Primitives theo `stitch/manifest.json` (`Button`, `Card`, `Chip`, `Input`, `Table`, `Dialog`, `Drawer`, `StatusBadge`, `PriorityBadge`, `EmptyState`, `ErrorState`, `LoadingState`).
- `frontend-v2/src/layouts/`: `AuthLayout.tsx` & `AppShellLayout.tsx` (**Top Command Bar** shell + contextual project sub-bar theo Stitch, thay thế sidebar V1).
- `frontend-v2/src/pages/`: Route-level composition (không chứa business logic hay API calls).
- `frontend-v2/src/styles/index.css`: Tailwind v4 `@theme` mapping chính xác các token từ `stitch/design-system.md`.

---

## 3. Reusable Technical Capabilities (Tái sử dụng an toàn từ V1)

| Thành phần | Nguồn V1 (`frontend/src/`) | Quyết định cho `frontend-v2/` |
|---|---|---|
| **HTTP Client & Silent Refresh** | `services/api-client.ts` | **Tái sử dụng nguyên vẹn** (in-memory token + HttpOnly refresh cookie + `withCredentials: true`) |
| **Auth Store & Security** | `app/store/auth.store.ts` | **Tái sử dụng** (Zustand in-memory, không localStorage) |
| **Feature API Clients** | `features/*/api/*.api.ts` | **Tái sử dụng 100%** (auth, workspace, project, task, board, collaboration, dashboard, notification, ai) |
| **Zod Schemas & Types** | `features/*/schemas/*.schema.ts`, `features/*/types/*.types.ts` | **Tái sử dụng 100%** (đảm bảo contract parity với Backend) |
| **Socket.IO Integration** | `sockets/` | **Tái sử dụng** cho realtime notifications |
| **Test Infrastructure** | `tests/setup.ts`, `vitest.config.ts`, `playwright.config.ts` | **Tái sử dụng cấu hình & patterns**, viết lại UI assertions theo Stitch DOM |
| **UI Components & Layouts V1** | `components/ui/`, `components/common/`, `layouts/`, `styles/index.css` | **KHÔNG sao chép** — xây mới theo Stitch `design-system.md` & `manifest.json` |
