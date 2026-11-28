# AI-01 — Schema và migration AI Plan

## 1. Thông tin Task

- Sprint 10 · 2026-11-29 · `COMPLETED`
- Yêu cầu FR-AI-01 và UC-AI-01. Bằng chứng từ Prisma CLI và integration test trên PostgreSQL.

## 2. Tóm tắt triển khai

Tạo bảng `ai_plans` với khóa ngoại tới project và người yêu cầu, brief, draft JSON, trạng thái, lease, attempts, mã lỗi và danh sách task ID sau confirm.

## 3. File thay đổi

| File | Action | Description |
|---|---|---|
| `backend/prisma/schema.prisma` | Cập nhật | Model `AiPlan`, enum trạng thái và quan hệ ngược. |
| `backend/prisma/migrations/20261129000000_ai_plans/migration.sql` | Thêm | DDL, khóa ngoại, constraint và index phục vụ đọc và claim job. |
| `backend/tests/integration/ai-plan-schema.postgres.test.ts` | Thêm | Regression PostgreSQL cho default, lease và ràng buộc. |

## 4. Quyết định kỹ thuật

- Trạng thái gồm PENDING, GENERATING, READY, FAILED và CONFIRMED. Lease được lưu với thời gian UTC và truy vấn qua index status/lease.
- Kết quả confirm là mảng JSON. Constraint yêu cầu ghi kết quả cùng trạng thái CONFIRMED. Task AI-04 sẽ dùng transaction và khóa dòng để đảm bảo idempotency.
- Khóa ngoại dùng RESTRICT khi xóa để giữ lịch sử plan. PostgreSQL từ chối brief chỉ có khoảng trắng và attempts âm.

## 5. Kết quả kiểm chứng

| Check | Command or Evidence | Status |
|---|---|---|
| Prisma Client và PostgreSQL test | `prisma:generate`, `test:db:migrate` · 10 migrations | PASSED |
| PostgreSQL dev | `prisma migrate deploy`, `prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --exit-code` · không lệch | PASSED |
| Backend static checks | `typecheck`, `lint`, `build` | PASSED |
| Architecture Fitness | `test:architecture` · 5/5 | PASSED |
| Backend regression | `npm test -- --no-file-parallelism` với `REQUIRE_TEST_DATABASE=1` · 135/135 | PASSED |
| GitHub Actions | Kiểm chứng local cho task này | NOT VERIFIED |

## 6. Acceptance Criteria

| Criterion | Status | Notes |
|---|---|---|
| Migration áp dụng trên PostgreSQL | PASSED | Apply trên dev và test. Prisma Client sinh thành công. |
| Khóa ngoại, default, lease và constraint hoạt động | PASSED | Test kiểm tra FK sai, brief rỗng, attempts âm, trạng thái mặc định, ghi lease và tính nhất quán của kết quả confirm. |

## 7. Vấn đề và blocker

Chờ Developer Review cho bản triển khai local.

## 8. Ghi chú cho developer

Task này cung cấp persistence cho provider, worker và confirm API. Các luồng đó được triển khai ở các task tiếp theo.

## 9. Task tiếp theo

[AI-02 — AI Provider và kiểm tra structured output](../../sprints/sprint-10-ai-planning/tasks/AI-02.md)
