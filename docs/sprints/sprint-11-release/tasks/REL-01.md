# REL-01 — Security, Isolation & Observability Verification

## Thông tin Task

- Task ID: `REL-01`
- Tên Task: Security, Isolation & Observability Verification
- Sprint: [Sprint 11 — Release](../README.md) (`COMPLETED`)
- Nguồn: [Release Roadmap](../../../07-Backlog-Roadmap.md) · [Test Plan](../../../08-Test-Plan.md)

## Objective

Kiểm chứng toàn diện bảo mật đa tenant (`TC-SEC-01`, `TC-SEC-02`, `TC-AUTH-02`, `TC-AI-05/06`), Express `/health`, Pino structured logging (không rò rỉ bí mật/PII), rate limiting, Helmet và CORS trên hệ thống MVP hoàn chỉnh.

## Related Requirements

[NFR-02 / NFR-03 / NFR-04](../../../02-SRS.md) · [System Design](../../../04-System-Design.md) · [Test Plan](../../../08-Test-Plan.md)

## Dependencies

Sprint 10 DoD (`AUTH`, `WS`, `PROJ`, `TASK`, `BOARD`, `COL`, `NOTI`, `DASH`, `AI`).

## Scope

- Kiểm chứng & bổ sung automated integration tests (nếu còn thiếu coverage) cho:
  - `TC-SEC-01`: Cross-tenant isolation (`404`) trên Task, Attachment, Comment, Dashboard/Audit, AI Plan.
  - `TC-SEC-02`: Socket.IO handshake từ chối missing/invalid/expired JWT và từ chối join room `user:{other}` / `project:{other}`.
  - `TC-AUTH-02`: Refresh token reuse detection -> `401` & thu hồi toàn bộ family.
  - `TC-AI-05/06`: Thu hồi quyền trước confirm (`403/404`), brief có prompt injection/cross-tenant vẫn bị cô lập theo project được cấp quyền.
  - Observability & HTTP hardening: `GET /health` (`200` khi DB up, `503` khi DB lỗi, có `x-request-id`), Pino JSON log không chứa `password`, `token`, `cookie`, `AI_API_KEY`, `DATABASE_URL`; kiểm tra Helmet headers, CORS rejection (`403`) và rate-limit headers.

## Out of Scope

Playwright E2E toàn trình duyệt (`REL-02`), Performance `p95` & AI Evaluation (`REL-03`), chỉnh sửa CI/release docs (`REL-04`).

## Implementation Requirements

Tuân thủ [AGENTS.md](../../../../AGENTS.md), Clean Architecture và giữ nguyên API contracts hiện có; chỉ sửa source code nếu phát hiện lỗ hổng thật khi kiểm thử.

## Acceptance Criteria

- Mọi test case `TC-SEC-01`, `TC-SEC-02`, `TC-AUTH-02`, `TC-AI-05/06` chạy và `PASSED` trên PostgreSQL test DB.
- `/health`, `x-request-id`, Helmet/CORS, rate limit và Pino log redaction được kiểm chứng trực tiếp bằng test tự động.
- Backend `typecheck`, `lint`, `format`, `build`, `test:architecture` và full regression đều xanh.

## Testing Requirements

- `npm --prefix backend run test:architecture`
- `REQUIRE_TEST_DATABASE=1` + `npm --prefix backend test -- --no-file-parallelism`
- Lưu báo cáo tại `docs/reports/08-release/REL-01-security-observability.md`.

## Definition of Done

Đạt toàn bộ Acceptance Criteria, cập nhật báo cáo `REL-01`, cập nhật trạng thái trong Sprint Backlog & Reports Index và tạo commit riêng cho `REL-01`.

## Development Report Reference

[Báo cáo REL-01](../../../reports/08-release/REL-01-security-observability.md)
