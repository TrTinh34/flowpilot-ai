# Sprint 10 — AI Planning

## Sprint Information

- Ngày mở — 2026-11-29
- Trạng thái — IN_PROGRESS
- Tiến độ — 5/6 task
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
| AI-INT-01 | [Kiểm thử tích hợp và Sprint Review](tasks/AI-INT-01.md) | PENDING | AI-01..05 |

## Dependencies

Sprint 09 đã được Developer duyệt và đóng. Sử dụng PostgreSQL test, project authorization và cơ chế transaction hiện có.

## Acceptance Criteria

JSON sai hoặc timeout không tạo task. Không tạo task trước confirm. Confirm lặp không tạo bản ghi trùng và kiểm tra lại quyền.

## Definition of Done

Theo [Product Backlog](../../07-Backlog-Roadmap.md#definition-of-done). Kết thúc với kiểm thử tích hợp và Developer Review.

## Risks and Blockers

SDK adapter cần cấu hình provider khi kiểm thử dịch vụ thật. Regression sử dụng fake provider.

## Sprint Review

Chờ AI-INT-01.

## Sprint Retrospective

Ghi khi đóng Sprint.
