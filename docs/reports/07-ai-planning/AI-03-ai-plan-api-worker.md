# AI-03 — AI Plan API và worker

## 1. Thông tin Task

- Sprint 10 · 2026-11-29 · `COMPLETED`
- FR-AI-01 và UC-AI-01. Bằng chứng từ unit tests, Supertest và PostgreSQL test.

## 2. Tóm tắt triển khai

- `POST /api/v1/projects/:projectId/ai/plans` kiểm tra quyền sửa project, lưu brief và trả `202` cùng plan ID.
- `GET /api/v1/ai/plans/:planId` kiểm tra lại quyền và trả trạng thái, draft hoặc mã lỗi.
- Worker xử lý job qua provider, lưu `READY` hoặc `FAILED` và phục hồi job khi lease hết hạn.

## 3. File thay đổi

| File | Action | Description |
|---|---|---|
| `backend/src/modules/ai/` | Cập nhật | Domain, use cases, transaction port, PostgreSQL repository, router và composition. |
| `backend/src/jobs/ai-plan.worker.ts`, `backend/src/server.ts`, `backend/src/app.ts`, `backend/src/routes/index.ts` | Cập nhật | Lắp ráp worker và hai endpoint. |
| `backend/tests/unit/ai-plan.use-cases.test.ts`, `backend/tests/integration/ai-planning.integration.test.ts` | Cập nhật | Quyền, lỗi, pending, hết lease và kết quả cũ. |
| `docs/06-API-Specification.yaml` | Cập nhật | Mô tả phản hồi poll và 503 khi chưa bật provider. |

## 4. Quyết định kỹ thuật

- Trả `GENERATING` cho cả hàng đang chờ và hàng có worker đang chạy, theo hợp đồng POST hiện có. Draft chỉ được lưu sau khi provider trả kết quả.
- Create lấy khóa project và kiểm tra lại quyền trong transaction. Workspace Owner, Admin hoặc Project Manager có quyền. Worker kiểm tra lại quyền trước khi gửi brief tới provider.
- PostgreSQL claim từng hàng bằng `FOR UPDATE SKIP LOCKED`; lần claim tăng attempts và cập nhật lease theo đồng hồ DB. Chỉ lần claim hiện tại được ghi kết quả. Lease cho cấu hình runtime dài hơn timeout provider 10 giây.
- Backend bật generation nếu server có `AI_PROVIDER`. Dev và test có thể cấu hình `AI_PROVIDER=fake`; môi trường thiếu provider nhận 503 khi tạo plan.

## 5. Kết quả kiểm chứng

| Check | Command or Evidence | Status |
|---|---|---|
| Backend static checks | `typecheck`, `lint`, `build` | PASSED |
| Architecture Fitness | `test:architecture` · 5/5 | PASSED |
| Backend regression | `npm test -- --no-file-parallelism` với `REQUIRE_TEST_DATABASE=1` · 153/153 | PASSED |
| OpenAPI | `postman spec lint docs/06-API-Specification.yaml --issueType=syntax` | PASSED |
| OpenAI thật và GitHub Actions | Regression dùng fake provider và SDK test transport. | NOT VERIFIED |

## 6. Acceptance Criteria

| Criterion | Status | Notes |
|---|---|---|
| Job được xử lý và phục hồi lease | PASSED | Supertest và PostgreSQL kiểm tra pending, READY, timeout chuyển FAILED và worker cũ không ghi đè kết quả. |
| Request sai quyền bị từ chối | PASSED | Kiểm tra Owner, Admin, Manager, Member, người ngoài workspace và project archived. |
| Sinh draft chưa tạo task | PASSED | Task count vẫn bằng 0 sau khi tạo, xử lý và phục hồi plan. |

## 7. Vấn đề và blocker

- Kiểm thử OpenAI thật cần model và API key được cấp cho môi trường.

## 8. Ghi chú cho developer

- Worker và API dùng cùng PostgreSQL. Confirm và tạo task sẽ triển khai trong AI-04.

## 9. Task tiếp theo

[AI-04 — Confirm kế hoạch idempotent](../../sprints/sprint-10-ai-planning/tasks/AI-04.md)
