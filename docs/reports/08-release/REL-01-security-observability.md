# REL-01 — Security, Isolation & Observability Verification

## 1. Thông tin Task

- Task ID: `REL-01`
- Tên Task: Security, Isolation & Observability Verification
- Sprint: [Sprint 11 — Release](../../sprints/sprint-11-release/README.md) · 2026-11-29 · `COMPLETED`
- Yêu cầu liên quan: [NFR-02 / NFR-03 / NFR-04](../../02-SRS.md) · [System Design](../../04-System-Design.md) · [Test Plan](../../08-Test-Plan.md)
- Nguồn bằng chứng: Vitest unit/architecture tests và Supertest + Socket.IO integration tests trên PostgreSQL test DB (`flowpilot_ai_test`).

## 2. Tóm tắt triển khai

Mở rộng kiểm chứng bảo mật và khả năng quan sát cho phiên bản Release:
- Bổ sung danh sách redaction cho Pino tại `backend/src/config/logger.ts` (`loggerRedactPaths` cho cả trường top-level và nested: `password`, `passwordHash`, `token`, `refreshToken`, `accessToken`, `apiKey`, `secret`, `AI_API_KEY`, `DATABASE_URL`, cùng headers `authorization`, `cookie`, `set-cookie`).
- Thêm suite unit test `backend/tests/unit/observability-hardening.test.ts` kiểm chứng Pino redaction, `GET /health` trả `503 degraded` khi DB lỗi kèm Helmet headers (`x-content-type-options`, `x-frame-options`, không có `x-powered-by`) và `429 RATE_LIMITED` kèm headers `RateLimit` draft-8.
- Thêm suite PostgreSQL integration `backend/tests/integration/release-security-observability.postgres.test.ts` kiểm chứng trực tiếp `TC-SEC-01`, `TC-SEC-02`, `TC-AI-06` và `GET /health` `200 ok`.

## 3. File thay đổi

| File | Action | Description |
|---|---|---|
| `backend/src/config/logger.ts` | Modified | Xuất `createLogger` và `loggerRedactPaths` bảo đảm redact cả top-level và nested secrets. |
| `backend/tests/unit/observability-hardening.test.ts` | Added | Kiểm thử Pino log redaction, `/health` `503`, Helmet headers và `429 RATE_LIMITED`. |
| `backend/tests/integration/release-security-observability.postgres.test.ts` | Added | Kiểm thử cross-tenant `404`, Socket.IO expired JWT & room isolation, AI prompt-injection isolation và `/health` `200`. |
| `docs/sprints/sprint-11-release/`, `docs/sprints/README.md`, `docs/reports/README.md` | Added / Modified | Mở Sprint 11 (`REL-01..04`, `REL-INT-01`) và cập nhật trạng thái `REL-01` -> `COMPLETED`. |

## 4. Quyết định kỹ thuật

- Thêm các key nhạy cảm ở cả top-level (`password`, `apiKey`, `AI_API_KEY`, `DATABASE_URL`, ...) vào `loggerRedactPaths` thay vì chỉ `*.field` để tránh rò rỉ nếu có log object trực tiếp ở root.
- Giữ kiểm thử `release-security-observability.postgres.test.ts` cô lập hoàn toàn dữ liệu hai tenant và dọn sạch bản ghi trong `finally`.

## 5. Kết quả kiểm chứng

| Check | Command or Evidence | Status |
|---|---|---|
| Backend static & build | `npm --prefix backend run format:write`, `typecheck`, `lint`, `format`, `build` | PASSED |
| Architecture Fitness | `npm --prefix backend run test:architecture` · 5/5 | PASSED |
| Backend full regression | `REQUIRE_TEST_DATABASE=1` + `npm --prefix backend test -- --no-file-parallelism` · 40/40 file, 162/162 test | PASSED |
| Observability & Hardening unit tests | `observability-hardening.test.ts` · 3/3 (Pino redact, `/health` 503 + Helmet, rate limit 429) | PASSED |
| Security & Isolation integration | `release-security-observability.postgres.test.ts` · 1/1 (`TC-SEC-01`, `TC-SEC-02`, `TC-AI-06`, `/health` 200), cùng `auth.session.postgres.test.ts` (`TC-AUTH-02`) và `ai-plan-confirm.postgres.test.ts` (`TC-AI-05`) | PASSED |
| GitHub Actions CI | Kiểm chứng ở local | NOT VERIFIED |

## 6. Acceptance Criteria

| Criterion | Status | Notes |
|---|---|---|
| `TC-SEC-01` cross-tenant isolation `404` | PASSED | Tenant A gọi Task GET/PATCH, Comment, Attachment download, Dashboard, Audit, AI Plan GET/Confirm của Tenant B đều trả `404`. |
| `TC-SEC-02` Socket.IO JWT & room isolation | PASSED | Missing/invalid/expired JWT bị từ chối; `project:join` sai UUID (`INVALID_PROJECT_ID`) hoặc ngoài dự án (`FORBIDDEN`); emit `user:join` giả mạo không nhận được `notification:new` của user khác. |
| `TC-AUTH-02` & `TC-AI-05/06` | PASSED | Reuse refresh token thu hồi family (`auth.session.postgres.test.ts`); thu hồi quyền trước confirm trả `403` (`ai-plan-confirm.postgres.test.ts`); brief prompt-injection chỉ truyền brief của user A, không truy xuất/tạo task ở Tenant B. |
| `/health`, Pino redaction, Helmet, CORS, rate limit | PASSED | `/health` trả `200 ok` / `503 degraded` kèm `x-request-id`; Pino thay `[REDACTED]` cho mọi secret; Helmet, CORS `403`, rate limit `429` đều pass. |

## 7. Vấn đề và blocker

Chờ Developer Review hoặc tiếp tục sang `REL-02` (Playwright E2E Suite).

## 8. Ghi chú cho developer

Báo cáo tổng hợp cập nhật trạng thái bảng `TC-*` trong `docs/08-Test-Plan.md` sẽ được đồng bộ ở `REL-04`.

## 9. Task tiếp theo

[REL-02 — Playwright E2E Suite cho luồng MVP](../../sprints/sprint-11-release/tasks/REL-02.md)
