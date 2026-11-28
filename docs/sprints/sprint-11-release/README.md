# Sprint 11 — Release

## Sprint Information

- Ngày mở — 2026-11-29
- Trạng thái — COMPLETED
- Tiến độ — 5/5 task
- Nguồn — [Release Roadmap](../../07-Backlog-Roadmap.md#product-backlog--roadmap) · [Test Plan & Release Gates](../../08-Test-Plan.md)

## Sprint Goal

Hoàn thiện kiểm chứng phát hành toàn hệ thống (Security, Playwright E2E, Observability, Performance, AI Evaluation, DB Backup/Restore, CI và Production Readiness) để đạt Release Gate cho MVP FlowPilot AI.

## Scope

Kiểm thử bảo mật/cô lập tenant, `/health` & Pino logging, Playwright E2E toàn luồng MVP, benchmark `p95`, AI evaluation 5 brief cố định, backup/restore smoke test PostgreSQL, đồng bộ CI/tài liệu phát hành và nghiệm thu cuối Release.

## Sprint Backlog

| Task ID | Task | Trạng thái | Dependencies |
|---|---|---|---|
| REL-01 | [Security, Isolation & Observability Verification](tasks/REL-01.md) | COMPLETED | Sprint 10 DoD |
| REL-02 | [Playwright E2E Suite cho luồng MVP](tasks/REL-02.md) | COMPLETED | REL-01 |
| REL-03 | [Performance Benchmark, AI Evaluation & DB Backup Smoke](tasks/REL-03.md) | COMPLETED | REL-01 |
| REL-04 | [Production Readiness, CI Workflow & Test Plan Sync](tasks/REL-04.md) | COMPLETED | REL-01..03 |
| REL-INT-01 | [Final Release Regression & Go/No-Go Review](tasks/REL-INT-01.md) | COMPLETED | REL-01..04 |

## Dependencies

Sprint 10 đã hoàn thành `6/6` task và được Developer duyệt đóng ngày 2026-11-29. Sử dụng PostgreSQL dev/test local (`localhost:5434`), backend Express/Socket.IO và frontend Vite production build.

## Acceptance Criteria

Đạt toàn bộ Exit Criteria của mốc Release trong [Product Backlog](../../07-Backlog-Roadmap.md) và Release Gates trong [Test Plan](../../08-Test-Plan.md): không còn defect critical/high mở; security & isolation tests pass; Playwright E2E pass; `/health` & Pino logging đạt; AI evaluation, `p95` benchmark và backup/restore smoke có kết quả đo thực tế.

## Definition of Done

Theo [Product Backlog](../../07-Backlog-Roadmap.md#definition-of-done) và [Release Gates](../../08-Test-Plan.md#release-gates): đầy đủ Development Report cho từng Task trong `docs/reports/08-release/`, bảng Test Cases trong `08-Test-Plan.md` được cập nhật theo bằng chứng thực tế, CI/local regression xanh và chờ Developer Review.

## Risks and Blockers

- AI Evaluation với provider thật phụ thuộc quota/độ ổn định của model bên thứ ba; chạy benchmark với dữ liệu thật cần ghi rõ provider/model đã đo và tách biệt với suite deterministic dùng fake provider trong CI.
- Playwright E2E và staging/production deploy phụ thuộc cấu hình môi trường thực tế (các bước thiếu môi trường ngoài sẽ ghi rõ `NOT VERIFIED`).

## Sprint Review

Hoàn tất kiểm thử hồi quy cuối cho toàn bộ MVP: Backend đạt `40/40` file / `162/162` test trên PostgreSQL test (`test:architecture` `5/5`), Frontend đạt `17/17` file / `107/107` test và build sạch fixture mock, Playwright E2E (`TC-E2E-01`) đạt `1/1`, OpenAPI lint đạt, `TC-PERF-01` đạt `overall p95 = 146.09 ms`, AI Evaluation 5 brief đạt `5/5` schema valid trên `gemini-3.5-flash-lite`, và `pg_dump`/`psql` restore smoke test đạt. Sprint đạt `5/5` task. Developer duyệt đóng Sprint ngày 2026-11-29. [Báo cáo Go/No-Go Release](../../reports/08-release/REL-INT-01-release-review.md)

## Sprint Retrospective

Việc kiểm chứng sớm các gate bảo mật, Playwright E2E, benchmark `p95`, AI evaluation thật và backup/restore smoke giúp phát hiện kịp thời các chi tiết thực tế (redaction top-level trong Pino, `projects` redirect sau tạo, và hiện tượng bỏ dấu tiếng Việt ở model AI nhẹ) trước khi đẩy CI.
