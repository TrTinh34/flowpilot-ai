# REL-03 — Performance Benchmark, AI Evaluation & DB Backup Smoke

## 1. Thông tin Task

- Task ID: `REL-03`
- Tên Task: Performance Benchmark, AI Evaluation & DB Backup Smoke
- Sprint: [Sprint 11 — Release](../../sprints/sprint-11-release/README.md) · 2026-11-29 · `COMPLETED`
- Yêu cầu liên quan: [NFR-01](../../02-SRS.md) · [TC-PERF-01 & Release Gates](../../08-Test-Plan.md)
- Nguồn bằng chứng: Đo trực tiếp trên `backend/dist/server.js` + PostgreSQL 17 (`flowpilot_ai_test`), Gemini API (`gemini-3.5-flash-lite`) và công cụ `pg_dump` / `psql` 17.

## 2. Tóm tắt triển khai

Thực hiện đầy đủ 3 hạng mục đo kiểm Release Gates:
1. **`TC-PERF-01`**: Seed 1.000 tasks trong 1 project + 20 users trên `flowpilot_ai_test`; chạy 20 concurrent requests cho mỗi API chính không AI (tổng 100 requests dưới giới hạn `120 req/min` của `apiRateLimiter`), thu được overall **`p95 = 146.09 ms`** (`< 500 ms`), `0` lỗi HTTP.
2. **AI Evaluation (5 brief cố định)**: Chạy qua `GeminiProvider` (`gemini-3.5-flash-lite`) — `5/5` đạt `100%` schema validity (`parseAiPlanOutput`), latency `1.18s – 1.62s`, trung bình `1.35s`. Ghi nhận trung thực trường hợp `EVAL-03` sinh text tiếng Việt không dấu (cần người dùng chỉnh dấu nếu giữ văn phong có dấu).
3. **PostgreSQL Backup & Restore Smoke**: `pg_dump` từ `flowpilot_ai_test` (kèm bản ghi seed kiểm chứng) -> restore vào database tạm -> xác minh đủ `10` migrations, `15` bảng và `1/1` bản ghi seed khôi phục nguyên vẹn, sau đó xóa sạch DB tạm và dump file.

## 3. File thay đổi

| File | Action | Description |
|---|---|---|
| `docs/reports/08-release/REL-03-perf-ai-eval-backup.md` | Added | Số liệu đo `TC-PERF-01`, bảng AI Evaluation 5 brief và kết quả backup/restore smoke. |
| `docs/sprints/sprint-11-release/README.md`, `tasks/REL-03.md` | Modified | Cập nhật `REL-03` -> `COMPLETED` (`3/5` task). |
| `docs/sprints/README.md`, `docs/reports/README.md` | Modified | Đồng bộ tiến độ Sprint 11 và danh sách báo cáo. |

## 4. Quyết định kỹ thuật

- Chạy benchmark 20 concurrent users × 5 endpoints (100 requests trong 1 cửa sổ) để giữ nguyên `apiRateLimiter` (`120 req/min`) mà không phải tắt rate limiting của production server.
- AI Evaluation đo trực tiếp với `gemini-3.5-flash-lite` (adapter mới thêm ở Sprint 10) thay vì fake provider để phản ánh chất lượng và độ trễ thật; giữ bảng đánh giá minh bạch theo quy tắc không suy diễn của `08-Test-Plan.md`.
- Backup/restore smoke chạy trên database tạm riêng biệt và dọn sạch ngay trong `finally`.

## 5. Kết quả kiểm chứng

### 5.1 Performance Benchmark (`TC-PERF-01` — 1.000 tasks, 20 concurrent users)

| Endpoint | Requests | Errors | Min (ms) | p50 (ms) | p95 (ms) | Max (ms) | Status |
|---|---|---|---|---|---|---|---|
| `GET /api/v1/me/tasks?page=0&size=20` | 20 | 0 | 38.98 | 60.16 | 217.73 | 244.29 | PASSED (`< 500ms`) |
| `GET /api/v1/projects/:id/tasks?page=0&size=20` | 20 | 0 | 41.93 | 54.12 | 65.20 | 67.29 | PASSED (`< 500ms`) |
| `GET /api/v1/projects/:id/tasks?page=0&size=100` (Board) | 20 | 0 | 53.90 | 71.85 | 92.42 | 94.75 | PASSED (`< 500ms`) |
| `GET /api/v1/projects/:id/dashboard` | 20 | 0 | 46.99 | 49.45 | 52.54 | 52.66 | PASSED (`< 500ms`) |
| `GET /api/v1/notifications?page=0&size=20` | 20 | 0 | 22.87 | 29.50 | 32.72 | 32.90 | PASSED (`< 500ms`) |
| **Tổng hợp toàn bộ (100 requests)** | **100** | **0** | **22.87** | — | **146.09** | **244.29** | **PASSED** |

### 5.2 AI Evaluation (`gemini-3.5-flash-lite` — 5 brief cố định)

| ID | Brief & Ngữ cảnh | Tasks | Latency (ms) | Schema | Relevance & Completeness | Feasible Estimates | Edits Needed |
|---|---|---|---|---|---|---|---|
| `EVAL-01` | VN Sprint & Burn-down (có 4 deadline & priority) | 4 | 1278 | PASSED | Khớp 4 hạng mục, đúng tiếng Việt có dấu và 4 `dueDate` (`12-03`..`12-13`), `HIGH`/`MEDIUM`/`URGENT` | 12–24h (hợp lý) | 0 bắt buộc |
| `EVAL-02` | EN Production Release Checklist (deadline `2026-12-05`) | 4 | 1175 | PASSED | Đủ 4 bước migrations/E2E/audit/notes, đúng hạn `2026-12-05` | 2–8h (hợp lý) | 0 bắt buộc |
| `EVAL-03` | VN Profile Settings (không deadline) | 6 | 1495 | PASSED | Đủ UI/API profile/password/notification/tích hợp/test, `dueDate: null` đúng quy tắc | 4–10h (hợp lý) | 6 title (sinh tiếng Việt không dấu) |
| `EVAL-04` | EN Kanban & Dashboard Stabilization (không deadline) | 4 | 1187 | PASSED | Đủ 409/index/regression/mobile, `dueDate: null` | 4–8h (hợp lý) | 0 bắt buộc |
| `EVAL-05` | VN Short / Ambiguous Demo Brief | 5 | 1616 | PASSED | Tách đủ kịch bản/bugfix/môi trường/tổng duyệt/demo, tiếng Việt có dấu, `dueDate: null` | 2–6h (hợp lý) | 0–1 (thêm ngày cụ thể nếu cần) |

### 5.3 PostgreSQL Backup & Restore Smoke Test

| Check | Command or Evidence | Status |
|---|---|---|
| `pg_dump` -> `psql` restore sang DB tạm | `migrationsRestored: 10`, `tablesRestored: 15`, `seededTaskRestored: 1` | PASSED |
| Dọn DB tạm, dump file và fixture test | Xác nhận xóa sạch sau kiểm chứng | PASSED |

## 6. Acceptance Criteria

| Criterion | Status | Notes |
|---|---|---|
| Đo thực tế `TC-PERF-01` (`p95 < 500ms`) và dọn sạch seed | PASSED | Overall `p95 = 146.09 ms`, cao nhất `GET /me/tasks` `217.73 ms`, 0 lỗi. |
| Có bảng đánh giá AI Evaluation 5 brief cố định | PASSED | `5/5` pass schema trong `1.18–1.62s`; ghi nhận nhược điểm bỏ dấu ở `EVAL-03`. |
| Backup & restore PostgreSQL smoke thành công | PASSED | Khôi phục đủ 10 migrations, 15 bảng và dữ liệu seed. |

## 7. Vấn đề và blocker

- Với model nhẹ `gemini-3.5-flash-lite`, một số prompt tiếng Việt đôi khi sinh text không dấu (`EVAL-03`), phù hợp với thiết kế **Human-in-the-loop** (cho phép Manager review và sửa trước khi Confirm).
- Chờ Developer Review hoặc tiếp tục sang `REL-04` (Production Readiness, CI Workflow & Test Plan Sync).

## 8. Ghi chú cho developer

Toàn bộ script benchmark/eval/backup đã chạy trên `flowpilot_ai_test` và dọn sạch dữ liệu seed sau khi đo.

## 9. Task tiếp theo

[REL-04 — Production Readiness, CI Workflow & Test Plan Sync](../../sprints/sprint-11-release/tasks/REL-04.md)
