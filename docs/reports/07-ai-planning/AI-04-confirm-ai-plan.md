# AI-04 — Confirm kế hoạch idempotent

## 1. Thông tin Task

- Sprint 10 · 2026-11-29 · `COMPLETED`
- FR-AI-01 và UC-AI-01. Bằng chứng từ unit tests, Supertest và PostgreSQL test.

## 2. Tóm tắt triển khai

`POST /api/v1/ai/plans/:planId/confirm` nhận các task đã chỉnh sửa. Backend xác nhận quyền hiện tại, tạo task theo thứ tự ở cuối cột TODO, ghi Audit Log, lưu kết quả confirm và ghi Outbox trong cùng transaction.

## 3. File thay đổi

| File | Action | Description |
|---|---|---|
| `backend/src/modules/ai/` | Cập nhật | Validate draft, confirm use case, transaction adapter và HTTP route. |
| `backend/src/modules/task/` | Cập nhật | Tái sử dụng khóa project và cơ chế cấp position. Lưu estimatedHours cho task từ AI plan. |
| `backend/src/modules/notification/application/use-cases/process-outbox.use-case.ts` | Cập nhật | Xử lý sự kiện AI_PLAN_CONFIRMED trong Outbox. |
| `backend/tests/unit/confirm-ai-plan.use-case.test.ts`, `backend/tests/integration/ai-plan-confirm.postgres.test.ts` | Thêm | Kiểm tra replay, phân quyền, concurrency và rollback. |
| `docs/06-API-Specification.yaml` | Cập nhật | Payload và ngữ nghĩa confirm/replay. |

## 4. Quyết định kỹ thuật

- Confirm khóa workspace/project theo thứ tự Task module sử dụng, sau đó khóa hàng AI plan. Xác nhận lại quyền sau khóa project. Request đã xác nhận trả danh sách task ID lưu trong DB nếu người gọi vẫn có quyền.
- Plan mới phải READY và project phải ACTIVE. Validate 1–30 task, chuẩn hóa text, kiểm tra ngày và khoảng giá trị estimatedHours trước khi mở transaction.
- Mỗi task có audit event TASK_CREATED chứa aiPlanId. Mỗi confirm thành công có một Outbox event AI_PLAN_CONFIRMED. Worker ghi nhận sự kiện này đã xử lý, với danh sách người nhận rỗng theo phạm vi hiện tại.

## 5. Kết quả kiểm chứng

| Check | Command or Evidence | Status |
|---|---|---|
| Backend static checks | `typecheck`, `lint`, `build` | PASSED |
| Architecture Fitness | `test:architecture` · 5/5 | PASSED |
| Backend regression | `npm test -- --no-file-parallelism` với `REQUIRE_TEST_DATABASE=1` · 156/156 | PASSED |
| OpenAPI | `postman spec lint docs/06-API-Specification.yaml --issueType=syntax` | PASSED |
| GitHub Actions | Phiên kiểm chứng local | NOT VERIFIED |

## 6. Acceptance Criteria

| Criterion | Status | Notes |
|---|---|---|
| Confirm lặp và đồng thời trả cùng kết quả | PASSED | Hai request song song và replay với payload đã chỉnh khác trả cùng task IDs. PostgreSQL chỉ có hai task mới, hai audit logs và một Outbox event. |
| Lỗi rollback toàn bộ | PASSED | Buộc lỗi constraint ở bước ghi Outbox. Task và audit đều chưa tồn tại, plan giữ READY và resultIds null. Retry sau khi bỏ lỗi ghi thành công. |
| Kiểm tra lại quyền và dữ liệu | PASSED | Request chưa đăng nhập, người ngoài workspace, manager bị hạ quyền, project archived, plan chưa READY, ngày sai và estimate ngoài khoảng được kiểm tra qua Supertest. |

## 7. Vấn đề và blocker

Chờ Developer Review. UI confirm thuộc AI-05.

## 8. Ghi chú cho developer

Poll kế hoạch sau confirm trả `CONFIRMED` và `resultIds`. API confirm trả `taskIds` giữ nguyên thứ tự người dùng gửi.

## 9. Task tiếp theo

[AI-05 — Tích hợp giao diện AI Planner](../../sprints/sprint-10-ai-planning/tasks/AI-05.md)
