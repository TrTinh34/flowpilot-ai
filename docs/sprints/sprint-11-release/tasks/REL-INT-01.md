# REL-INT-01 — Final Release Regression & Go/No-Go Review

## Thông tin Task

- Task ID: `REL-INT-01`
- Tên Task: Final Release Regression & Go/No-Go Review
- Sprint: [Sprint 11 — Release](../README.md) (`COMPLETED`)
- Nguồn: [Release Roadmap](../../../07-Backlog-Roadmap.md) · [Release Gates](../../../08-Test-Plan.md#release-gates)

## Objective

Chạy kiểm thử hồi quy tổng thể sau chỉnh sửa cuối cùng, đối chiếu toàn bộ Release Gates và lập báo cáo Go/No-Go cho phiên bản MVP FlowPilot AI trước Developer Review.

## Related Requirements

[Definition of Done](../../../07-Backlog-Roadmap.md#definition-of-done) · [Release Gates](../../../08-Test-Plan.md#release-gates)

## Dependencies

REL-01, REL-02, REL-03, REL-04

## Scope

- Chạy lại đầy đủ sau commit cuối cùng:
  - Backend: `prisma:generate`, `test:db:migrate`, `typecheck`, `lint`, `format`, `build`, `test:architecture`, full `vitest` (`REQUIRE_TEST_DATABASE=1`).
  - Frontend: `typecheck`, `lint`, `format`, `test`, `build`, kiểm tra bundle sạch mock fixtures.
  - Playwright E2E suite & OpenAPI lint.
- Đối chiếu từng mục trong Release Gates (`08-Test-Plan.md`), liệt kê rõ mọi mục `PASSED` và `NOT VERIFIED` (ví dụ hạ tầng cloud staging/production nếu chưa cấp).
- Đồng bộ `Sprint 11 README`, `Sprint Index`, `Reports Index` và `Product Backlog`.

## Out of Scope

Thay đổi tính năng ngoài phạm vi sửa lỗi phát hiện khi regression.

## Implementation Requirements

Ghi đúng số liệu và trạng thái kiểm chứng sau chỉnh sửa cuối cùng theo [AGENTS.md](../../../../AGENTS.md).

## Acceptance Criteria

- 100% test tự động và E2E xanh sau chỉnh sửa cuối.
- Không còn lỗi critical/high mở.
- Báo cáo Go/No-Go hoàn chỉnh sẵn sàng chờ Developer Review.

## Testing Requirements

Chạy đầy đủ bộ checks local và lưu báo cáo tại `docs/reports/08-release/REL-INT-01-release-review.md`.

## Definition of Done

Báo cáo `REL-INT-01` hoàn thành, cập nhật Sprint 11 -> `IN_REVIEW`, đồng bộ tài liệu và tạo commit riêng cho `REL-INT-01`.

## Development Report Reference

[Báo cáo REL-INT-01](../../../reports/08-release/REL-INT-01-release-review.md)
