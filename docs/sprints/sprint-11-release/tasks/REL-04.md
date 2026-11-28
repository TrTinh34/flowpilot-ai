# REL-04 — Production Readiness, CI Workflow & Test Plan Sync

## Thông tin Task

- Task ID: `REL-04`
- Tên Task: Production Readiness, CI Workflow & Test Plan Sync
- Sprint: [Sprint 11 — Release](../README.md) (`COMPLETED`)
- Nguồn: [Release Roadmap](../../../07-Backlog-Roadmap.md) · [Test Plan](../../../08-Test-Plan.md)

## Objective

Rà soát cấu hình production/CI, cập nhật `.github/workflows/ci.yml`, đồng bộ `README.md` và cập nhật toàn bộ bảng trạng thái kiểm thử trong `docs/08-Test-Plan.md`.

## Related Requirements

[Definition of Done](../../../07-Backlog-Roadmap.md#definition-of-done) · [Test Plan](../../../08-Test-Plan.md)

## Dependencies

REL-01, REL-02, REL-03

## Scope

- Rà soát và cập nhật `.github/workflows/ci.yml` để đảm bảo chạy đủ `test:architecture`, `postman` / OpenAPI check (nếu phù hợp) và Playwright E2E / CI checks ổn định.
- Rà soát cấu hình production: `NODE_ENV=production` guards (`VITE_USE_MOCK_API` không bật trong production, `fakeEmailProvider` reject trong production, `JWT_ACCESS_SECRET`, `CORS_ORIGIN`, S3/AI env validation), bundle size frontend, và hướng dẫn vận hành/deploy trong `README.md`.
- Đối chiếu và cập nhật trạng thái toàn bộ các dòng `TC-*` trong `docs/08-Test-Plan.md` dựa trên bằng chứng thực tế đã kiểm chứng từ Sprint 01–11.

## Out of Scope

Deploy lên cloud server bên ngoài nếu chưa được giao tài khoản/hạ tầng staging/production.

## Implementation Requirements

Không sửa đổi lịch sử báo cáo cũ trái thực tế; chỉ cập nhật trạng thái `TC-*` trong `08-Test-Plan.md` khi có bằng chứng test chạy qua.

## Acceptance Criteria

- `.github/workflows/ci.yml`, `README.md` và `.env.example` nhất quán với hệ thống hiện tại.
- Toàn bộ `TC-*` trong `docs/08-Test-Plan.md` phản ánh đúng trạng thái thực tế.
- Các production guard được xác minh qua unit/integration test và build output.

## Testing Requirements

Chạy static checks, unit/integration, build và lint OpenAPI sau chỉnh sửa; lưu báo cáo tại `docs/reports/08-release/REL-04-prod-readiness-ci.md`.

## Definition of Done

Đạt Acceptance Criteria, cập nhật Sprint Backlog, Reports Index và commit cho `REL-04`.

## Development Report Reference

[Báo cáo REL-04](../../../reports/08-release/REL-04-prod-readiness-ci.md)
