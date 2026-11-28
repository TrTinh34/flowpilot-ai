# REL-04 — Production Readiness, CI Workflow & Test Plan Sync

## 1. Thông tin Task

- Task ID: `REL-04`
- Tên Task: Production Readiness, CI Workflow & Test Plan Sync
- Sprint: [Sprint 11 — Release](../../sprints/sprint-11-release/README.md) · 2026-11-29 · `COMPLETED`
- Yêu cầu liên quan: [Definition of Done](../../07-Backlog-Roadmap.md#definition-of-done) · [Test Plan](../../08-Test-Plan.md)
- Nguồn bằng chứng: Đối chiếu trực tiếp source code production guards, `.github/workflows/ci.yml`, `README.md`, và kết quả chạy các checks local.

## 2. Tóm tắt triển khai

- Cập nhật `.github/workflows/ci.yml`: bổ sung bước `npm run test:architecture` trong job `backend` và thêm job `e2e` (`needs: [backend, frontend]`) chạy Playwright E2E trên PostgreSQL 17 service.
- Cập nhật `README.md`: đồng bộ tech stack (`Socket.IO 4.x`, `Playwright`), biến môi trường (`AI_PROVIDER`, `AI_API_KEY`, `AI_MODEL`, `AI_TIMEOUT_MS`, `VITE_USE_MOCK_API`), danh sách lệnh (`test:architecture`, `test:unit`, `test:integration`, `test:e2e`), luồng CI và bảng `Development Status` đến Sprint 11.
- Rà soát toàn bộ production guards trong source code:
  - `cors.ts` loại bỏ wildcard `*`, ép allowlist cụ thể kèm `credentials: true`.
  - `env.ts` kiểm tra chặt `JWT_ACCESS_SECRET` (64 hex), `DATABASE_URL` PostgreSQL và cặp S3 key/secret.
  - `fake-email.provider.ts` trả `503` khi `NODE_ENV=production`.
  - `error.middleware.ts` ẩn chi tiết lỗi 5xx khi `NODE_ENV=production`.
  - `auth.controller.ts` / `auth.module.ts` bật `cookie.secure = true` khi `NODE_ENV=production`.
  - `DashboardView.tsx` & `notification-demo.store.ts` khóa `VITE_USE_MOCK_API` chỉ hoạt động khi `import.meta.env.DEV === true`.
- Đồng bộ toàn bộ 23 test cases (`TC-*`) và mục `Release gates` trong `docs/08-Test-Plan.md` theo bằng chứng đã kiểm chứng.

## 3. File thay đổi

| File | Action | Description |
|---|---|---|
| `.github/workflows/ci.yml` | Modified | Thêm `test:architecture` và job `e2e` chạy `mvp-journey.spec.ts`. |
| `README.md` | Modified | Cập nhật stack, env, lệnh phát triển/test, CI và tiến độ Sprint. |
| `docs/08-Test-Plan.md` | Modified | Cập nhật trạng thái toàn bộ 23 `TC-*` và `Release gates`. |
| `docs/reports/08-release/REL-04-prod-readiness-ci.md` | Added | Báo cáo rà soát production readiness, CI và đồng bộ Test Plan. |
| `docs/sprints/sprint-11-release/`, `docs/sprints/README.md`, `docs/reports/README.md` | Modified | Cập nhật `REL-04` -> `COMPLETED` (`4/5` task). |

## 4. Quyết định kỹ thuật

- Thêm job `e2e` riêng trong `ci.yml` phụ thuộc `backend` và `frontend` để các unit/integration checks nhanh chạy song song trước, chỉ chạy Playwright E2E khi cả hai job nền tảng xanh.
- Ghi nguyên trạng thái thực tế vào `08-Test-Plan.md` kèm nguồn file kiểm chứng thay vì đánh dấu chung chung.

## 5. Kết quả kiểm chứng

| Check | Command or Evidence | Status |
|---|---|---|
| Production guards audit | Quét và đọc trực tiếp `cors.ts`, `env.ts`, `fake-email.provider.ts`, `error.middleware.ts`, `auth.controller.ts`, `DashboardView.tsx`, `notification-demo.store.ts` | PASSED |
| OpenAPI spec lint | `postman spec lint docs/06-API-Specification.yaml --issueType=syntax` | PASSED |
| Backend static & architecture | `typecheck`, `lint`, `format`, `build`, `test:architecture` (5/5) | PASSED |
| Frontend static, Vitest & production build | `typecheck`, `lint`, `format`, `test` (17/17 file, 107/107 test), `build` (bundle sạch fixture mock) | PASSED |
| GitHub Actions CI run trên remote | Cập nhật `ci.yml` ở local, chưa push lên GitHub | NOT VERIFIED |

## 6. Acceptance Criteria

| Criterion | Status | Notes |
|---|---|---|
| `.github/workflows/ci.yml`, `README.md` và `.env.example` nhất quán | PASSED | CI có đủ `test:architecture` và job `e2e`; README phản ánh đúng stack và lệnh thực tế. |
| Toàn bộ `TC-*` trong `docs/08-Test-Plan.md` đồng bộ đúng bằng chứng | PASSED | 23/23 `TC-*` gắn liên kết bằng chứng cụ thể từ Sprint 01–11. |
| Production guards được xác minh | PASSED | Cookie `Secure`, error redaction, CORS strict allowlist, fake email/demo mock block trong production đều xác minh. |

## 7. Vấn đề và blocker

Chờ thực thi `REL-INT-01` (Final Release Regression & Go/No-Go Review) để chạy hồi quy tổng thể sau toàn bộ thay đổi của Sprint 11.

## 8. Ghi chú cho developer

Workflow `.github/workflows/ci.yml` sẽ được kích hoạt và xác minh trên GitHub Actions sau khi Developer cho phép push nhánh `main`.

## 9. Task tiếp theo

[REL-INT-01 — Final Release Regression & Go/No-Go Review](../../sprints/sprint-11-release/tasks/REL-INT-01.md)
