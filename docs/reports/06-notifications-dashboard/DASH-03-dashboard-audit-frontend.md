# DASH-03 — Tích hợp Dashboard Metrics và Audit Timeline UI

## 1. Thông tin Task

- Sprint 09 · 2026-11-28 · `COMPLETED`
- FR-DASH-01 và US-DASH-01
- Bằng chứng từ frontend verification, Supertest phân quyền của DASH-02 và kiểm tra Edge với PostgreSQL test.

## 2. Tóm tắt triển khai

- Trên Dashboard, mục **Project overview** cho phép chọn project đang hoạt động trong workspace. UI hiển thị tổng task, tỷ lệ hoàn thành, hạn và phân bổ theo status/priority từ API.
- **Audit log** hiển thị actor, hành động, thời gian, liên kết đến task liên quan và phân trang nếu tài khoản có quyền.
- UI có loading, trạng thái project rỗng với chỉ số `0`, và thông báo lỗi API với Retry. Phản hồi `403` của Audit có thông báo quyền truy cập riêng.

## 3. File thay đổi

| File | Action | Description |
|---|---|---|
| `frontend/src/pages/dashboard/DashboardPage.tsx` | Cập nhật | Render feature Dashboard. |
| `frontend/src/features/dashboard/` | Cập nhật | Query, kiểu dữ liệu, bộ chọn project, metrics và audit timeline. |
| `frontend/src/components/common/ErrorState.tsx`, `frontend/src/components/common/Pagination.tsx` | Cập nhật | Hỗ trợ cấp heading và tên phân trang phù hợp ngữ cảnh. |
| `frontend/src/features/task/`, `frontend/src/features/project/components/ProjectSettings.tsx`, `frontend/src/pages/task/ProjectBoardPage.tsx` | Cập nhật | Invalidate query của project sau thay đổi task hoặc project. |
| `frontend/tests/integration/dashboard.test.tsx` | Cập nhật | Kiểm chứng UI qua Axios adapter và các lỗi API. |
| `docs/design/frontend/` | Cập nhật | Đồng bộ Screen Specs và API Readiness Matrix. |

## 4. Quyết định kỹ thuật

- Dùng Project overview trên `/dashboard` và mặc định chọn project đang hoạt động đầu tiên trên trang kết quả. Chuyển workspace hoặc project đặt lại trang Audit.
- Dùng `canManage` từ API project members để quyết định có gửi Audit query. Backend tiếp tục kiểm tra quyền của từng request. Query key chứa session revision và project ID.
- Project metrics dùng Design System V2. Demo hiện có chỉ xuất hiện khi cả DEV và mock flag được bật.

## 5. Kết quả kiểm chứng

| Check | Command or Evidence | Status |
|---|---|---|
| Typecheck, lint, format, build | `npm --prefix frontend run typecheck`, `lint`, `format`, `build` · không có build warning | PASSED |
| Vitest + RTL | `npm --prefix frontend run test` · 103/103 tests, 16/16 files | PASSED |
| Bundle và Demo | JS chunk lớn nhất 466.11 kB, gzip 145.55 kB. Quét production artifacts không thấy chuỗi Demo của Dashboard. | PASSED |
| Edge + API + PostgreSQL test | Đăng nhập Owner và Project Member. Kiểm tra chọn project bằng bàn phím, metrics, phân trang Audit và quyền, lỗi 503/Retry. Không tràn chiều ngang ở 360, 390, 768, 1024, 1440 và 1920 px. Không có JS exception trong smoke test. | PASSED |
| CI cloud và accessibility audit tự động | Chờ kiểm thử tích hợp Sprint. | NOT VERIFIED |

## 6. Acceptance Criteria

| Criterion | Status | Notes |
|---|---|---|
| Metrics thật cho project được chọn và cập nhật sau thay đổi task | PASSED | Edge xác minh task mới trong PostgreSQL và tỷ lệ 100% sau di chuyển task sang DONE rồi tải lại Dashboard. Source tích hợp invalidation tại các mutation tạo, sửa và di chuyển task. |
| Owner/Admin/Manager xem được audit phân trang, Member không gọi API | PASSED | Edge kiểm tra Owner và Member thường. RTL kiểm tra khi API xác nhận quyền quản lý, chuyển trang, đổi project và 403. DASH-02 có Supertest cho cả Admin và Manager. |
| Loading, Empty và Error/Retry trên mobile và desktop | PASSED | Edge render dữ liệu thật, project rỗng và lỗi 503 có Retry. RTL kiểm tra lỗi metrics, audit, quyền project và thao tác Retry. Kiểm tra layout từ 360 đến 1920 px. |

## 7. Vấn đề và blocker

- CI cloud và Developer Review đang chờ.
- Lần chạy Vitest đồng thời với browser và build có test timeout. Lần chạy riêng và lần chạy lại với 3 workers đều đạt 103/103 tests.

## 8. Ghi chú cho developer

- Mở `/dashboard`, chọn workspace và project ở **Project overview**. Sau khi xác nhận quyền, **Audit log** xuất hiện dưới số liệu.
- Dùng dữ liệu trả về từ API cho cả metrics và audit. Đổi project đặt lại trang Audit về đầu.

## 9. Task tiếp theo

- [NOTI-DASH-INT-01 — Kiểm thử tích hợp, Architecture Fitness và Sprint Review](../../sprints/sprint-09-notifications-dashboard-audit/tasks/NOTI-DASH-INT-01-integration-review.md)
