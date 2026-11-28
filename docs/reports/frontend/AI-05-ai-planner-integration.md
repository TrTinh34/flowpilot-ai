# AI-05 — Tích hợp giao diện AI Planner

## 1. Thông tin Task

- Sprint 10 · 2026-11-29 · `COMPLETED`
- FR-AI-01 và UC-AI-01. Bằng chứng từ RTL, production build và Chrome với backend thật trên PostgreSQL test.

## 2. Tóm tắt triển khai

- `/ai/planner` cho phép chọn project đang hoạt động. API quyền project quyết định có hiển thị form.
- Manager nhập brief, chờ xử lý, chỉnh sửa tiêu đề, mô tả, priority, giờ ước tính và hạn. Confirm tạo task trong project và hiển thị link đến danh sách task.
- Lỗi tạo plan giữ brief, lỗi đọc trạng thái có Retry trên cùng plan ID, lỗi Confirm giữ bản nháp đã chỉnh. Dữ liệu Demo của AI Planner đã được gỡ.

## 3. File thay đổi

| File | Action | Description |
|---|---|---|
| `frontend/src/features/ai/` | Cập nhật | API, polling, schema và UI create/review/confirm. |
| `frontend/src/pages/ai/AiPlannerPage.tsx` | Cập nhật | Compose feature trên route hiện có. |
| `frontend/tests/integration/ai-planner.test.tsx`, `frontend/vitest.config.ts` | Cập nhật | Kích hoạt kiểm thử tích hợp và kiểm chứng payload/lỗi. |
| `docs/design/frontend/` | Cập nhật | Đồng bộ screen spec và API readiness. |

## 4. Quyết định kỹ thuật

- React Hook Form và Zod dùng cùng ràng buộc brief, draft và estimate của backend.
- TanStack Query poll khi trạng thái GENERATING. Retry khi lỗi mạng dùng lại plan ID. Retry sau FAILED tạo plan mới từ brief đã gửi.
- Sau Confirm, invalidate các query danh sách task, board và Project Overview. Backend kiểm tra quyền cho mỗi thao tác và giữ tính idempotent.

## 5. Kết quả kiểm chứng

| Check | Command or Evidence | Status |
|---|---|---|
| Frontend static checks và build | `typecheck`, `lint`, `format`, `build` | PASSED |
| Frontend regression | `npm test -- --maxWorkers=3` · 107/107, trong đó AI Planner 4/4 | PASSED |
| Bản build production | JS chunk lớn nhất 473.00 kB. Quét chuỗi fixture AI Planner không tìm thấy kết quả. | PASSED |
| Chrome + PostgreSQL test | Project Manager tạo, sửa bằng bàn phím và confirm tại 1440 px và 360 px. Kiểm tra 360, 390, 768, 1024, 1280, 1440 và 1920 px không tràn ngang. | PASSED |
| OpenAI thật, GitHub Actions và accessibility audit tự động | Chrome dùng fake provider ở backend. | NOT VERIFIED |

## 6. Acceptance Criteria

| Criterion | Status | Notes |
|---|---|---|
| Manager hoàn tất luồng trên desktop và mobile | PASSED | Chrome kiểm tra task count trước confirm, tiêu đề và giờ ước tính sau confirm trong PostgreSQL và link danh sách task. Không có JS exception trong smoke test. |
| RTL và frontend checks đạt | PASSED | RTL kiểm tra payload, polling, deny access, validation, retry và xác nhận bản nháp. |

## 7. Vấn đề và blocker

Kiểm thử OpenAI thật cần API key và model hỗ trợ Structured Outputs.

## 8. Ghi chú cho developer

Mở `/ai/planner`. Khi kiểm thử local, bật provider ở backend. `AI_PROVIDER=fake` dùng cùng API và DB với dữ liệu draft cố định. Confirm vẫn tạo task thật trên DB mà backend đang trỏ tới.

## 9. Task tiếp theo

[AI-INT-01 — Kiểm thử tích hợp và Sprint Review](../../sprints/sprint-10-ai-planning/tasks/AI-INT-01.md)
