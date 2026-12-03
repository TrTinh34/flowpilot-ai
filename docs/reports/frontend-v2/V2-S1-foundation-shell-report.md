# Báo cáo · V2-S1 Foundation & Application Shell

- **Initiative:** `FRONTEND-V2-STITCH` ([Initiative README](../../sprints/frontend-v2/README.md))
- **Sprint:** `V2-S1` ([V2-S1.md](../../sprints/frontend-v2/sprints/V2-S1.md))
- **Trạng thái:** `IN_REVIEW` (4/4 tasks `COMPLETED` về mặt kỹ thuật, chờ Project Owner nghiệm thu trước khi mở `V2-S2`)

## 1. Tóm tắt triển khai (`V2-S1-01..04`)

1. **`V2-S1-01` — Bootstrap `frontend-v2/` & Reusable Infra:**
   - Khởi tạo `frontend-v2/` (React 19.3, TypeScript 5.9, Vite 8.4, Tailwind v4, TanStack Query v5, Zustand v5, React Router v7) chạy song song với V1 tại port `5174`.
   - Tái sử dụng `api-client.ts` (Axios + `withCredentials: true` + silent refresh), `auth.store.ts` (in-memory JWT), `auth.api.ts`, `auth.schema.ts`, `workspace.api.ts`, `project.api.ts`, `ProtectedRoute` / `PublicOnlyRoute`.
2. **`V2-S1-02` — Stitch Design Tokens & Typography:**
   - Áp dụng đầy đủ token từ `docs/design/frontend-v2/stitch/design-system.md` vào `frontend-v2/src/styles/index.css`: Deep Forest Teal (`#00433D`), Warm Terracotta (`#A73918`), Warm Alabaster (`#FBF9F6`..`#E4E2DF`), semantic Emerald/Amber/Crimson, `Space Grotesk` / `Instrument Sans` / `Space Mono`, `tabular-nums`, radius & motion.
3. **`V2-S1-03` — Core UI Primitives:**
   - Xây dựng `Button`, `Card`, `Chip`, `Input`, `Textarea`, `Table`, `Dialog`, `StatusBadge`, `PriorityBadge`, `Avatar`, `LoadingState`, `EmptyState`, `ErrorState`, `FormErrorBanner`, `ConfirmDialog`.
4. **`V2-S1-04` — Top Command Bar App Shell & Command Palette (`DEC-V2-004`):**
   - `AppShellLayout.tsx` với Top Command Bar (Workspace Switcher, Dashboard, My Tasks, Projects, AI Planner, Notifications, Profile), Contextual Project Sub-bar, Mobile Drawer + Mobile Bottom Nav, và client-side `CommandPalette` (`Ctrl+K` / `⌘K`, `Esc` đóng, keyboard nav).

## 2. Kết quả kiểm chứng (Quality Gates)

| Kiểm tra | Kết quả | Bằng chứng |
|---|---|---|
| `npm run typecheck` (`tsc --noEmit`) | `PASSED` | 0 errors |
| `npm run lint` (`eslint .`) | `PASSED` | 0 errors |
| `npm run test` (`vitest run`) | `PASSED` | 3 test files, 10/10 tests passed |
| `npm run build` (`vite build`) | `PASSED` | `dist/` built cleanly (`420.08 kB` JS, `28.92 kB` CSS) |
| Playwright Browser Verification (`http://127.0.0.1:5174`) | `PASSED` (Public/Auth/404 routes) | `--primary: #00433d`, `--background: #fbf9f6`, `--secondary: #a73918`, `Instrument Sans`, 0 overflow (`1280×1024` & `390×884`), 0 page errors. Screenshots: `docs/reports/frontend-v2/screenshots/v2-s1-*.png` |
| Authenticated AppShell Browser E2E | `NOT_APPLICABLE` (chưa chạy backend live trong V2-S1) | Đã kiểm chứng qua `tests/integration/app-shell.test.tsx`; live E2E sẽ chạy ở `V2-S2`/`V2-S7`. |
