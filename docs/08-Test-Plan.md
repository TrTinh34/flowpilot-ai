# Test Plan & Test Cases
**v1.0 | Đã kiểm chứng trên local PostgreSQL test DB & Chrome Playwright (`REL-01..04`)**

## Testing Strategy
- **Backend Unit Tests:** **Vitest** (với `vi.mock` / fake adapters cho AI Provider, email và object storage) để kiểm thử business rules, Zod schemas, auth helpers, Pino log redaction và error mapping.
- **Backend Integration Tests:** **Vitest + Supertest + Socket.IO Client** chạy trên Express app kết nối **PostgreSQL Test Database** riêng (`test:db:migrate`, cô lập dữ liệu giữa các test).
- **Architecture Fitness Tests:** **Vitest** (`npm --prefix backend run test:architecture`) kiểm tra Dependency Rule 4 tầng và ranh giới module.
- **Frontend Tests:** **Vitest + React Testing Library** cho form validation, component states (loading/error/empty) và UI interactions.
- **End-to-End Tests:** **Playwright** (`npm --prefix frontend run test:e2e`) cho luồng nghiệp vụ đầy đủ trên trình duyệt thật.
- **CI & Staging:** Dùng fake AI/email/storage trong CI; đánh giá provider thật ở local/staging với dữ liệu tổng hợp.

| ID | Trace | Setup / action | Expected | Status |
|---|---|---|---|---|
| TC-AUTH-01 | FR-AUTH-01 / UC-AUTH-01 | Seed actor đúng quyền; thực hiện luồng chính Đăng ký, đăng nhập, refresh, logout | Đăng nhập đúng trả token; sai trả 401 | PASSED · `auth.integration.test.ts`, `auth.session.postgres.test.ts` & `mvp-journey.spec.ts` |
| TC-WS-01 | FR-WS-01 / UC-WS-01 | Seed actor đúng quyền; thực hiện luồng chính Tạo workspace, mời và quản lý thành viên | Người được mời đúng email chấp nhận một lần | PASSED · `workspace-membership.postgres.test.ts` & `mvp-journey.spec.ts` |
| TC-PROJ-01 | FR-PROJ-01 / UC-PROJ-01 | Seed actor đúng quyền; thực hiện luồng chính Tạo, cập nhật, lưu trữ project và quản lý thành viên | Manager tạo task trong project được cấp quyền | PASSED · `project-api.postgres.test.ts` & `mvp-journey.spec.ts` |
| TC-TASK-01 | FR-TASK-01 / UC-TASK-01 | Seed actor đúng quyền; thực hiện luồng chính Tạo task, subtask, giao việc, deadline, priority | Task được giao xuất hiện trong My Tasks | PASSED · `task-api.postgres.test.ts` & `mvp-journey.spec.ts` |
| TC-BOARD-01 | FR-BOARD-01 / UC-BOARD-01 | Seed actor đúng quyền; thực hiện luồng chính Kanban, kéo thả và sắp xếp task | Hai cập nhật đồng thời không ghi đè âm thầm | PASSED · `task-api.postgres.test.ts`, `kanban-board.test.tsx` & `mvp-journey.spec.ts` |
| TC-COL-01 | FR-COL-01 / UC-COL-01 | Seed actor đúng quyền; thực hiện luồng chính Bình luận, mention, đính kèm | Bình luận hiển thị và người được mention nhận thông báo | PASSED · `comment-api.postgres.test.ts`, `attachment-api.postgres.test.ts`, `notification-socket.integration.test.ts` & `mvp-journey.spec.ts` |
| TC-NOTI-01 | FR-NOTI-01 / UC-NOTI-01 | Seed actor đúng quyền; thực hiện luồng chính Thông báo trong app và real-time | Reconnect tải lại thông báo chưa đọc | PASSED · `notification-api.postgres.test.ts`, `notification-socket.integration.test.ts` & `NOTI-DASH-INT-01` Chrome reconnect |
| TC-DASH-01 | FR-DASH-01 / UC-DASH-01 | Seed actor đúng quyền; thực hiện luồng chính Dashboard tiến độ, My Tasks, audit log | Số task hoàn thành khớp dữ liệu | PASSED · `dashboard-audit.postgres.test.ts`, `NOTI-DASH-INT-01` & `mvp-journey.spec.ts` |
| TC-AI-01 | FR-AI-01 / UC-AI-01 | Seed actor đúng quyền; thực hiện luồng chính Sinh kế hoạch AI, chỉnh sửa và xác nhận | JSON sai không tạo task; xác nhận hai lần không nhân đôi | PASSED · `ai-planning.integration.test.ts`, `ai-plan-confirm.postgres.test.ts` & `mvp-journey.spec.ts` |
| TC-SEC-01 | NFR-03 | User workspace A gọi GET/PATCH task B, file B, AI plan B | 404, không lộ dữ liệu | PASSED · `release-security-observability.postgres.test.ts` (`REL-01`) |
| TC-SEC-02 | NFR-03 | Kết nối Socket.IO không JWT hoặc cố gắng join/subscribe room `user:{otherUserId}` / `project:{otherProjectId}` | Handshake bị từ chối hoặc join room bị từ chối (Denied) | PASSED · `notification-socket.integration.test.ts` & `release-security-observability.postgres.test.ts` (`REL-01`) |
| TC-SEC-03 | FR-WS-01 | Xóa Owner cuối | 409 | PASSED · `workspace-membership.postgres.test.ts` |
| TC-SEC-04 | FR-WS-01 | Accept invite sai email hoặc hết hạn | 403 hoặc 422; không membership | PASSED · `workspace-membership.postgres.test.ts` |
| TC-TASK-02 | NFR-07 | Hai request move cùng version | Một thành công, một 409 | PASSED · `task-api.postgres.test.ts` |
| TC-AI-02 | NFR-04 | Provider trả JSON sai hoặc 31 tasks (Zod schema fail) | FAILED; 0 task | PASSED · `ai-output.validator.test.ts` & `ai-planning.integration.test.ts` |
| TC-AI-03 | NFR-04 | Provider timeout | FAILED; không task | PASSED · `ai-output.validator.test.ts` & `ai-planning.integration.test.ts` |
| TC-AI-04 | FR-AI-01 | Confirm hai lần đồng thời | Cùng IDs, không duplicate | PASSED · `ai-plan-confirm.postgres.test.ts` |
| TC-AI-05 | NFR-03 | Thu hồi quyền trước confirm | 403/404; không task | PASSED · `ai-plan-confirm.postgres.test.ts` |
| TC-AI-06 | NFR-04 | Brief yêu cầu đọc tenant khác | Không truy xuất dữ liệu ngoài scope | PASSED · `release-security-observability.postgres.test.ts` (`REL-01`) |
| TC-COL-02 | FR-COL-01 | Upload lớn hơn 10 MiB hoặc MIME giả | 413 hoặc 422 | PASSED · `attachment-api.postgres.test.ts` |
| TC-AUTH-02 | NFR-02 | Reuse refresh token đã rotate | 401, revoke family | PASSED · `auth.session.postgres.test.ts` |
| TC-PERF-01 | NFR-01 | 20 concurrent users, 1000 task/project | p95 <500ms cho API không AI | PASSED · `REL-03` (`overall p95 = 146.09 ms`, cao nhất `GET /me/tasks` `217.73 ms`, 0 lỗi) |
| TC-E2E-01 | BR-01/02/03 | Owner invite → project → AI plan → confirm → member move | Task và dashboard đúng, notification nhận được | PASSED · `frontend/tests/e2e/mvp-journey.spec.ts` (`REL-02`) |

## Release gates
Tất cả luồng MVP và security tests pass; không critical/high defect; báo cáo `p95` (`REL-03`: `146.09 ms`), AI evaluation (`REL-03`: 5 brief cố định trên `gemini-3.5-flash-lite`, `5/5` pass schema trong `1.18–1.62s`, ghi nhận `EVAL-03` bỏ dấu tiếng Việt cần Human-in-the-loop chỉnh trước confirm) và backup/restore smoke test (`REL-03`: `pg_dump` / `psql` khôi phục `10` migrations, `15` bảng) đã lưu kết quả đo thực tế.
