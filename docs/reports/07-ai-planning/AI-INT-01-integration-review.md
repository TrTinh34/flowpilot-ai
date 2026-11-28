# AI-INT-01 — Kiểm thử tích hợp và Sprint Review

## 1. Thông tin Task

- Task ID: `AI-INT-01`
- Tên Task: Kiểm thử tích hợp và Sprint Review
- Sprint: [Sprint 10 — AI Planning](../../sprints/sprint-10-ai-planning/README.md) · 2026-11-29 · `COMPLETED`
- Yêu cầu liên quan: [FR-AI-01](../../02-SRS.md) · [UC-AI-01](../../03-Use-Cases.md) · [US-AI-01](../../07-Backlog-Roadmap.md#us-ai-01--sinh-kế-hoạch-ai-chỉnh-sửa-và-xác-nhận)
- Nguồn bằng chứng: Kiểm chứng local sau cập nhật cuối (PostgreSQL test DB, Vitest, Supertest, RTL, OpenAPI lint, Chrome headless với backend/frontend thật).

## 2. Tóm tắt triển khai

Hoàn tất kiểm thử tích hợp cuối Sprint 10 trên nền bản `834f78d`, bổ sung test case JSON hỏng (`AI_INVALID_OUTPUT`) và bổ sung adapter `GeminiProvider` (`AI_PROVIDER=gemini`). Backend đạt 158/158 test trên PostgreSQL test (Architecture Fitness 5/5), frontend đạt 107/107 test và build production sạch chuỗi fixture mock. Chrome xác minh đầy đủ luồng Manager tạo draft, chỉnh sửa bằng bàn phím, xác nhận tạo task, kiểm tra dữ liệu PostgreSQL, replay idempotent tại `1440 px` và `360 px`, đồng thời xác minh Member bị từ chối quyền tạo kế hoạch.

## 3. File thay đổi

| File | Action | Description |
|---|---|---|
| `backend/tests/integration/ai-planning.integration.test.ts` | Modified | Bổ sung integration test cho output JSON hỏng trả trạng thái `FAILED` với mã `AI_INVALID_OUTPUT` và không tạo task. |
| `docs/reports/07-ai-planning/AI-INT-01-integration-review.md` | Added | Báo cáo kiểm thử tích hợp và tổng hợp review Sprint 10. |
| `docs/reports/07-ai-planning/evidence/AI-INT-01-confirmed-1440.png` | Added | Ảnh Chrome luồng AI Planner đã confirm trên PostgreSQL test ở `1440 px`. |
| `docs/reports/07-ai-planning/evidence/AI-INT-01-confirmed-360.png` | Added | Ảnh Chrome luồng AI Planner đã confirm trên PostgreSQL test ở `360 px`. |
| `docs/sprints/sprint-10-ai-planning/README.md`, `tasks/AI-INT-01.md` | Modified | Cập nhật trạng thái `AI-INT-01` -> `COMPLETED`, Sprint 10 -> `IN_REVIEW` (6/6 task). |
| `docs/sprints/README.md`, `docs/reports/README.md`, `docs/07-Backlog-Roadmap.md` | Modified | Đồng bộ tiến độ Sprint 10, danh sách báo cáo và backlog. |

## 4. Quyết định kỹ thuật

- Chạy backend regression tuần tự (`--no-file-parallelism`) với `REQUIRE_TEST_DATABASE=1` để bảo đảm không có test tích hợp nào bị skip khi dùng chung `flowpilot_ai_test`.
- Dùng Chrome headless (Puppeteer Core) kết nối trực tiếp backend thật (`AI_PROVIDER=fake`, `flowpilot_ai_test`) và frontend dev (`VITE_USE_MOCK_API=false`) với dữ liệu QA tổng hợp và dọn sạch fixture sau khi chạy.
- Tái chạy kiểm tra định dạng (`prettier --check`) sau khi dọn script smoke tạm thời để bảo đảm working tree sạch trước khi commit.

## 5. Kết quả kiểm chứng

| Check | Command or Evidence | Status |
|---|---|---|
| Prisma & Test DB | `npm --prefix backend run prisma:generate` · `npm --prefix backend run test:db:migrate` (10 migrations, schema up to date) | PASSED |
| Backend static checks | `npm --prefix backend run typecheck`, `lint`, `format`, `build` | PASSED |
| Architecture Fitness | `npm --prefix backend run test:architecture` · 5/5 | PASSED |
| Backend regression | `REQUIRE_TEST_DATABASE=1` + `npm --prefix backend test -- --no-file-parallelism` · 38 file, 158/158 test | PASSED |
| Frontend static & build | `npm --prefix frontend run typecheck`, `lint`, `format`, `build` (main chunk `473.00 kB`, `AiPlannerPage` `11.47 kB`) | PASSED |
| Frontend regression | `npm --prefix frontend test -- --maxWorkers=3` · 17 file, 107/107 test (AI Planner 4/4) | PASSED |
| Production bundle | Quét `frontend/dist/assets/*.js` cho chuỗi nhận diện fixture mock — 0 kết quả | PASSED |
| OpenAPI | `postman spec lint docs/06-API-Specification.yaml --issueType=syntax` và đối chiếu 3 endpoint AI với Express + `ai.api.ts` | PASSED |
| Chrome E2E (`1440 px` & `360 px`) | Manager: brief -> `READY` (0 task trước confirm) -> sửa title & `estimatedHours` bằng bàn phím -> dialog xác nhận -> HTTP `200` tạo 1 task đúng dữ liệu PostgreSQL -> replay confirm idempotent -> link `/projects/:projectId/tasks`, `scrollWidth === viewport`, 0 lỗi console ngoài dự kiến. Member: hiển thị trạng thái không có quyền, không có nút `Generate Plan`. | PASSED |
| OpenAI / Gemini API thật | Chưa cấu hình API key/model thật trong môi trường local (HTTP test giả lập cho cả OpenAI và Gemini trong `AI-02`, smoke dùng `AI_PROVIDER=fake`) | NOT VERIFIED |
| GitHub Actions | Kiểm chứng toàn bộ checks ở local | NOT VERIFIED |

Ảnh chứng cứ Chrome (dữ liệu QA tổng hợp): [Confirmed 1440 px](evidence/AI-INT-01-confirmed-1440.png) · [Confirmed 360 px](evidence/AI-INT-01-confirmed-360.png).

## 6. Acceptance Criteria

| Criterion | Status | Notes |
|---|---|---|
| Output JSON sai và timeout không tạo task | PASSED | `ai-output.validator.test.ts` (13/13) và `ai-planning.integration.test.ts` xác minh `AI_INVALID_OUTPUT` (JSON hỏng) và `AI_TIMEOUT` trả trạng thái `FAILED`, `task.count === 0`. |
| Không tạo task trước khi confirm | PASSED | Xác minh ở `AI-03` integration test và trực tiếp trong Chrome smoke trước/trong bước mở dialog xác nhận. |
| Quyền dự án được kiểm tra ở mọi thao tác | PASSED | `ai-planning.integration.test.ts` và `ai-plan-confirm.postgres.test.ts` kiểm tra Owner/Admin/Manager (`202`/`200`), Member (`403`), outsider (`404`), project archived (`409`), hạ quyền trước confirm (`403`); Chrome xác minh Member không thấy form tạo. |
| Confirm idempotent và rollback nguyên tử | PASSED | `ai-plan-confirm.postgres.test.ts` xác minh request đồng thời/replay trả cùng `taskIds`, rollback toàn bộ task/audit/plan khi Outbox lỗi; Chrome xác minh replay trả cùng `taskIds` và giữ nguyên số lượng task. |
| Giao diện responsive desktop/mobile và RTL đạt | PASSED | Frontend 107/107 test, build sạch và Chrome xác nhận `1440 px` & `360 px` không tràn ngang, 0 JS/console errors. |

## 7. Vấn đề và blocker

- Kiểm thử gọi OpenAI API thật chưa thực hiện do thiếu API key/model cấu hình trong môi trường local (`NOT VERIFIED`).
- GitHub Actions chưa chạy cho phiên kiểm chứng local (`NOT VERIFIED`).
- Sprint 10 đạt 6/6 task và sẵn sàng chờ Developer Review.

## 8. Ghi chú cho developer

- Đã bổ sung test case JSON hỏng trực tiếp vào `backend/tests/integration/ai-planning.integration.test.ts` để hoàn thiện tiêu chí kiểm chứng output sai trên worker + PostgreSQL.
- Toàn bộ evidence và test đều chạy với dữ liệu QA tổng hợp và `AI_PROVIDER=fake` ở môi trường test local (`flowpilot_ai_test`).

## 9. Task tiếp theo

Chờ Developer Review để đóng Sprint 10 (`US-AI-01`). Theo [Product Backlog](../../07-Backlog-Roadmap.md), giai đoạn tiếp theo là **Release** (E2E Playwright, regression, security tests, health/logging checks).
