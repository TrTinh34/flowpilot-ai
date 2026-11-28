# DASH-02 — Dashboard Metrics và Audit Query API

## 1. Thông tin Task

- Sprint 09 · 2026-11-28 · `COMPLETED`
- Yêu cầu FR-DASH-01 và UC-DASH-01
- Báo cáo triển khai dựa trên source code và kết quả verification local.

## 2. Tóm tắt triển khai

- `GET /api/v1/projects/:projectId/dashboard` tổng hợp số task theo trạng thái, priority và ngày đến hạn, kèm tổng số task và tỷ lệ hoàn thành.
- `GET /api/v1/projects/:projectId/audit` trả sự kiện mới nhất trước cùng tên hiển thị actor và metadata phân trang.

## 3. File thay đổi

| File | Action | Description |
|---|---|---|
| `backend/src/modules/dashboard/` | Thay thế scaffolding | Module 4 tầng, triển khai query và HTTP route. |
| `backend/src/modules/audit/` | Cập nhật | Use case đọc, phân trang và HTTP route. |
| `backend/src/modules/task/task.module.ts`, `backend/src/routes/index.ts` | Cập nhật | Tái sử dụng quyền đọc project từ Task module và mount routes. |
| `backend/tests/` | Cập nhật | Unit, PostgreSQL integration và Architecture Fitness. |
| `docs/06-API-Specification.yaml` | Cập nhật | Schema response và giới hạn phân trang. |

## 4. Quyết định kỹ thuật

- Dashboard dùng một truy vấn tổng hợp PostgreSQL theo status và priority. Tỷ lệ hoàn thành làm tròn đến phần trăm nguyên.
- Ngày đến hạn tính theo UTC. `overdue` là task chưa DONE có hạn trước hôm nay. `dueSoon` tính từ hôm nay đến hết sáu ngày tiếp theo, chỉ tính task chưa DONE. Task thiếu hạn nằm ngoài hai nhóm này.
- Audit lấy thêm một hàng để tính `hasNext`, với thứ tự `createdAt DESC, id DESC`. Page bắt đầu từ 0, size mặc định 20, giới hạn 100. Truy vấn lọc theo workspace và project đã xác thực.

## 5. Kết quả kiểm chứng

| Check | Command or Evidence | Status |
|---|---|---|
| Backend lint, typecheck, build | `npm --prefix backend run lint`, `typecheck`, `build` | PASSED |
| Unit | `npm --prefix backend run test:unit` · 83/83 | PASSED |
| Architecture Fitness | `npm --prefix backend run test:architecture` · 5/5 | PASSED |
| PostgreSQL migrations | `npm --prefix backend run test:db:migrate` · schema đã cập nhật | PASSED |
| PostgreSQL integration | `npm --prefix backend run test:integration` · 46/46 | PASSED |
| OpenAPI | `postman spec lint docs/06-API-Specification.yaml --issueType=syntax` và đối chiếu các field, tham số, HTTP status với route, use case và Supertest | PASSED |
| GitHub Actions và Postman Governance | Chưa có CI cloud cho commit này. Governance lint yêu cầu đăng nhập. | NOT VERIFIED |

## 6. Acceptance Criteria

| Criterion | Status | Notes |
|---|---|---|
| Dashboard khớp task trong PostgreSQL, project rỗng trả 0 | PASSED | Fixture kiểm tra bốn trạng thái, bốn priority, tỷ lệ hoàn thành và ranh giới ngày đến hạn. |
| Audit trả đúng 200, 403 hoặc 404 theo quyền | PASSED | Supertest kiểm tra OWNER, ADMIN, MANAGER, project MEMBER, workspace MEMBER và người ngoài workspace. |
| Audit phân trang và hiển thị actor | PASSED | Supertest kiểm tra thứ tự mới nhất trước, page 0 và 1, tên actor, `hasNext` và size không hợp lệ. |

## 7. Vấn đề và blocker

- CI cloud và Developer Review đang chờ.

## 8. Ghi chú cho developer

- Hai API dùng `authenticate`. Dashboard tái sử dụng quyền đọc project của Task module. Audit giới hạn quyền đọc ở workspace OWNER/ADMIN và project MANAGER.

## 9. Task tiếp theo

- [DASH-03 — Tích hợp Dashboard Metrics và Audit Timeline UI](../../sprints/sprint-09-notifications-dashboard-audit/tasks/DASH-03-dashboard-audit-frontend.md)
