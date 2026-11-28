# Sprint 10 — AI Planning

## Sprint Information

- Ngày mở — 2026-11-29
- Trạng thái — COMPLETED
- Tiến độ — 6/6 task
- Nguồn — [US-AI-01](../../07-Backlog-Roadmap.md#us-ai-01--sinh-kế-hoạch-ai-chỉnh-sửa-và-xác-nhận)

## Sprint Goal

Manager có thể sinh draft từ brief, chỉnh sửa và xác nhận tạo task đúng quyền.

## Scope

Schema, AI Provider, worker, API, giao diện và kiểm thử tích hợp AI Planner.

## Sprint Backlog

| Task ID | Task | Trạng thái | Dependencies |
|---|---|---|---|
| AI-01 | [Schema và migration AI Plan](tasks/AI-01.md) | COMPLETED | PROJ-01, AUTH-01 |
| AI-02 | [AI Provider và kiểm tra structured output](tasks/AI-02.md) | COMPLETED | AI-01 |
| AI-03 | [AI Plan API và worker](tasks/AI-03.md) | COMPLETED | AI-01, AI-02 |
| AI-04 | [Confirm kế hoạch idempotent](tasks/AI-04.md) | COMPLETED | AI-03, TASK-02, DASH-01 |
| AI-05 | [Tích hợp giao diện AI Planner](tasks/AI-05.md) | COMPLETED | AI-03, AI-04, REDESIGN-13 |
| AI-INT-01 | [Kiểm thử tích hợp và Sprint Review](tasks/AI-INT-01.md) | COMPLETED | AI-01..05 |

## Dependencies

Sprint 09 đã được Developer duyệt và đóng. Sử dụng PostgreSQL test, project authorization và cơ chế transaction hiện có.

## Acceptance Criteria

JSON sai hoặc timeout không tạo task. Không tạo task trước confirm. Confirm lặp không tạo bản ghi trùng và kiểm tra lại quyền.

## Definition of Done

Theo [Product Backlog](../../07-Backlog-Roadmap.md#definition-of-done). Kết thúc với kiểm thử tích hợp và Developer Review.

## Risks and Blockers

SDK adapter cần cấu hình provider khi kiểm thử dịch vụ thật. Regression sử dụng fake provider.

## Sprint Review

Backend đạt 158/158 test trên PostgreSQL (Architecture Fitness 5/5), frontend đạt 107/107 test và build production sạch chuỗi fixture mock. Đã bổ sung adapter `AI_PROVIDER=gemini` kèm unit test HTTP giả lập. Chrome trên backend thật xác minh luồng Manager sinh draft, sửa bàn phím, confirm, lưu PostgreSQL và replay idempotent ở `1440 px` và `360 px`, cùng trạng thái từ chối quyền cho Member. Sprint đạt 6/6 task. Developer duyệt đóng Sprint ngày 2026-11-29. [Báo cáo kiểm thử và ảnh chứng cứ](../../reports/07-ai-planning/AI-INT-01-integration-review.md)

## Sprint Retrospective

Giữ kiểm thử cô lập theo tầng (Vitest + PostgreSQL test DB + Chrome smoke) và tách `AiProvider` port giúp bổ sung `GeminiProvider` nhanh mà không cần sửa Use Case hay UI. Cần kiểm tra quota/availability của model Gemini mới khi test API thật.
