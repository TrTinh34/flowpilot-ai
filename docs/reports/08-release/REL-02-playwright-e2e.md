# REL-02 — Playwright E2E Suite cho luồng MVP

## 1. Thông tin Task

- Task ID: `REL-02`
- Tên Task: Playwright E2E Suite cho luồng MVP
- Sprint: [Sprint 11 — Release](../../sprints/sprint-11-release/README.md) · 2026-11-29 · `COMPLETED`
- Yêu cầu liên quan: [TC-E2E-01](../../08-Test-Plan.md) · [Release Roadmap](../../07-Backlog-Roadmap.md)
- Nguồn bằng chứng: `@playwright/test` chạy trên Google Chrome headless với backend thật (`dist/server.js`, `AI_PROVIDER=fake`), Vite dev server (`VITE_USE_MOCK_API=false`) và PostgreSQL test DB (`flowpilot_ai_test`).

## 2. Tóm tắt triển khai

Thiết lập bộ kiểm thử Playwright E2E và thay thế file placeholder `frontend/tests/e2e/mvp-journey.spec.ts` bằng kịch bản đầy đủ `TC-E2E-01` sử dụng 2 browser context độc lập (Owner & Member):
1. Đăng ký và đăng nhập Owner & Member qua `/register` và `/login`.
2. Owner tạo Workspace, gửi lời mời email và lấy link mời local.
3. Member mở link lời mời và bấm `Accept invitation` bằng đúng tài khoản được mời.
4. Owner tạo Project và thêm Member vào Project.
5. Owner dùng `/ai/planner` sinh draft, chỉnh sửa tiêu đề task, xác nhận (`Confirm Plan` -> `Create tasks`) và giao task cho Member trên Task Detail.
6. Member kiểm tra `/my-tasks`, chuyển task từ `TODO` sang `DONE` trên Kanban, mở tab `Comments` và `@mention` Owner.
7. Owner nhận thông báo real-time qua Socket.IO (badge chưa đọc trên chuông), mở xem và bấm `Mark all read`.
8. Owner kiểm tra Dashboard metrics (`100% completed`) và `Audit log`, kiểm tra responsive `1440 px` và `360 px` không tràn ngang trên cả 2 context, 0 `pageerror` / `console.error` ngoài dự kiến, và dọn sạch fixture trong `flowpilot_ai_test`.

## 3. File thay đổi

| File | Action | Description |
|---|---|---|
| `frontend/package.json`, `frontend/package-lock.json` | Modified | Thêm `@playwright/test` (`devDependencies`) và script `test:e2e`. |
| `frontend/playwright.config.ts` | Added | Cấu hình Playwright `webServer` (backend test port `4321` + frontend `4181`), đọc `TEST_DATABASE_URL` từ `backend/.env.test`. |
| `frontend/eslint.config.js`, `frontend/tsconfig.json` | Modified | Bổ sung `playwright.config.ts` vào TypeScript check và ignore `playwright-report` / `test-results` trong ESLint. |
| `frontend/tests/e2e/mvp-journey.spec.ts` | Modified | Triển khai kịch bản E2E đầy đủ `TC-E2E-01` và cleanup PostgreSQL fixture. |
| `docs/sprints/sprint-11-release/`, `docs/sprints/README.md`, `docs/reports/README.md` | Modified | Cập nhật trạng thái `REL-02` -> `COMPLETED` (`2/5` task). |

## 4. Quyết định kỹ thuật

- Trên Windows, `playwright.config.ts` tự nhận Chrome local khi tồn tại để chạy ổn định không cần tải thêm binary trùng lặp; trên Linux/CI dùng Chromium mặc định của Playwright.
- `webServer` chạy backend ở cổng `4321` (`AI_PROVIDER=fake`, `DATABASE_URL` lấy từ `TEST_DATABASE_URL`) và frontend ở cổng `4181` (`VITE_USE_MOCK_API=false`) để cô lập hoàn toàn khỏi dev server và dev database.
- Khi tạo Project thành công, `ProjectsForWorkspace` tự điều hướng sang `/projects/:projectId`; test chờ URL chuyển sang trang settings project trước khi thêm Member.

## 5. Kết quả kiểm chứng

| Check | Command or Evidence | Status |
|---|---|---|
| Playwright E2E (`TC-E2E-01`) | `npm --prefix frontend run test:e2e` · 1/1 passed (`21.7s` test, `26.6s` total) | PASSED |
| Frontend static & build | `typecheck`, `lint`, `format`, `build` (`index-DyzPwC8M.js` `473.00 kB`) | PASSED |
| Frontend Vitest regression | `npm --prefix frontend test -- --maxWorkers=3` · 17/17 file, 107/107 test | PASSED |
| Test DB cleanup | Kiểm tra `flowpilot_ai_test` sau chạy và dọn sạch fixture E2E | PASSED |
| GitHub Actions CI | Kiểm chứng ở local | NOT VERIFIED |

## 6. Acceptance Criteria

| Criterion | Status | Notes |
|---|---|---|
| `TC-E2E-01` chạy pass 100% trên backend thật và PostgreSQL test DB | PASSED | Toàn bộ luồng 2 người dùng từ Register -> Workspace Invite -> Project -> AI Planner -> Kanban -> Comment Mention -> Socket.IO Notification -> Dashboard/Audit đạt. |
| Không lỗi JS console hay tràn ngang ở `360 px` và `1440 px` | PASSED | `ownerErrors` và `memberErrors` rỗng; `scrollWidth <= innerWidth` ở cả hai viewport trên cả hai context. |

## 7. Vấn đề và blocker

Chờ Developer Review hoặc tiếp tục sang `REL-03` (Performance Benchmark, AI Evaluation & DB Backup Smoke).

## 8. Ghi chú cho developer

Trước khi chạy `npm --prefix frontend run test:e2e`, cần bảo đảm `backend/dist/server.js` đã được build (`npm --prefix backend run build`) và PostgreSQL test DB (`backend/.env.test`) đang chạy.

## 9. Task tiếp theo

[REL-03 — Performance Benchmark, AI Evaluation & DB Backup Smoke](../../sprints/sprint-11-release/tasks/REL-03.md)
