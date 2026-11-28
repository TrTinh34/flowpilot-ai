# REL-02 — Playwright E2E Suite cho luồng MVP

## Thông tin Task

- Task ID: `REL-02`
- Tên Task: Playwright E2E Suite cho luồng MVP
- Sprint: [Sprint 11 — Release](../README.md) (`COMPLETED`)
- Nguồn: [Release Roadmap](../../../07-Backlog-Roadmap.md) · [Test Plan](../../../08-Test-Plan.md#tc-e2e-01)

## Objective

Thiết lập Playwright E2E suite kiểm thử tự động luồng nghiệp vụ đầu-cuối (`TC-E2E-01`) trên trình duyệt thật kết nối backend + PostgreSQL test DB.

## Related Requirements

[FR-AUTH/WS/PROJ/TASK/BOARD/COL/NOTI/DASH/AI](../../../02-SRS.md) · [Test Plan](../../../08-Test-Plan.md)

## Dependencies

REL-01

## Scope

- Cấu hình Playwright trong repo (`playwright.config.ts` và scripts chạy E2E với `AI_PROVIDER=fake` + `VITE_USE_MOCK_API=false`).
- Viết E2E spec cho luồng `TC-E2E-01`:
  1. Register / Login Owner -> Tạo Workspace -> Mời Member -> Member (browser context thứ 2) accept invite đúng email.
  2. Owner tạo Project -> Phân quyền Member -> Owner/Manager chạy AI Planner -> Edit draft -> Confirm tạo task.
  3. Member xem My Tasks -> Kéo/chuyển cột trên Kanban (kèm kiểm tra conflict `409` khi version cũ) -> Comment & `@mention` Owner -> Owner nhận thông báo real-time và đọc thông báo.
  4. Owner kiểm tra Dashboard metrics khớp DB & Audit timeline -> Responsive `360 px` & `1440 px`, 0 console/pageerror ngoài dự kiến.

## Out of Scope

Load test `p95` và AI evaluation 5 brief (`REL-03`).

## Implementation Requirements

Không hardcode credential thật; seed/cleanup fixture sạch trên PostgreSQL test DB (`flowpilot_ai_test`), tách biệt hoàn toàn khỏi dev DB.

## Acceptance Criteria

- Playwright E2E suite chạy pass 100% với backend thật và PostgreSQL test DB.
- Không lỗi JS console hay lỗi layout ngang ở `360 px` và `1440 px`.

## Testing Requirements

Chạy Playwright E2E trên Chromium headless và lưu báo cáo tại `docs/reports/08-release/REL-02-playwright-e2e.md`.

## Definition of Done

Đạt Acceptance Criteria, cập nhật Sprint Backlog, Reports Index và commit cho `REL-02`.

## Development Report Reference

[Báo cáo REL-02](../../../reports/08-release/REL-02-playwright-e2e.md)
