# REL-03 — Performance Benchmark, AI Evaluation & DB Backup Smoke

## Thông tin Task

- Task ID: `REL-03`
- Tên Task: Performance Benchmark, AI Evaluation & DB Backup Smoke
- Sprint: [Sprint 11 — Release](../README.md) (`COMPLETED`)
- Nguồn: [Test Plan & Release Gates](../../../08-Test-Plan.md)

## Objective

Đo đạc các chỉ số Release Gate bắt buộc: benchmark `p95 < 500ms` (`TC-PERF-01`), đánh giá chất lượng AI trên 5 brief cố định và kiểm thử sao lưu/khôi phục PostgreSQL (`pg_dump` / restore smoke).

## Related Requirements

[NFR-01](../../../02-SRS.md) · [Release Gates](../../../08-Test-Plan.md#release-gates)

## Dependencies

REL-01

## Scope

- `TC-PERF-01`: Seed 1.000 tasks trong 1 project trên PostgreSQL test DB, mô phỏng 20 concurrent users gọi các API chính không AI (My Tasks, Project Tasks, Board, Dashboard, Notifications) và ghi nhận `p50`/`p95`/`p99` + error rate.
- **AI Evaluation**: Chạy 5 brief cố định (đa dạng quy mô, có/không deadline, tiếng Việt & tiếng Anh) qua adapter AI thực tế nếu có key/model khả dụng (hoặc ghi rõ `NOT VERIFIED` phần provider thật nếu bị giới hạn quota/mạng, đồng thời đo schema validity & latency), chấm task relevance, completeness, feasible estimates, thời gian và số chỉnh sửa cần thiết.
- **DB Backup & Restore Smoke**: Thực hiện `pg_dump` từ schema test đã seed và restore sang database/schema tạm, kiểm chứng toàn vẹn số lượng bảng, migrations và bản ghi.

## Out of Scope

Thay đổi kiến trúc production hosting hoặc thêm feature mới.

## Implementation Requirements

Ghi trung thực số liệu đo được; nếu `p95` hoặc provider bên thứ ba có hạn chế, ghi rõ hạn chế và khuyến nghị theo Release Gates của `08-Test-Plan.md`.

## Acceptance Criteria

- Có số liệu benchmark `TC-PERF-01` đo thực tế và dọn sạch dữ liệu seed sau khi đo.
- Có bảng đánh giá 5 brief AI Evaluation lưu trong báo cáo.
- Có bằng chứng backup/restore PostgreSQL thành công.

## Testing Requirements

Lưu script đo tạm vào scratch hoặc repo (nếu tái sử dụng) và ghi đầy đủ kết quả vào `docs/reports/08-release/REL-03-perf-ai-eval-backup.md`.

## Definition of Done

Đạt Acceptance Criteria, cập nhật Sprint Backlog, Reports Index và commit cho `REL-03`.

## Development Report Reference

[Báo cáo REL-03](../../../reports/08-release/REL-03-perf-ai-eval-backup.md)
