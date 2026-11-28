# NOTI-DASH-INT-01 — Kiểm thử tích hợp, Architecture Fitness và Sprint Review

## 1. Thông tin Task

- Sprint 09 · 2026-11-28 đến 2026-11-29 · `COMPLETED`
- Phạm vi `US-NOTI-01` và `US-DASH-01`. [Đặc tả task](../../sprints/sprint-09-notifications-dashboard-audit/tasks/NOTI-DASH-INT-01-integration-review.md)
- Regression ban đầu trên `5aa9518`. Kiểm chứng lại backend, frontend, Chrome và Lighthouse trên `910dc4d` ngày 2026-11-29.

## 2. Tóm tắt triển khai

Backend đạt 134/134 test và frontend đạt 103/103 test. Chrome xác minh người được mention nhận thông báo real-time, khôi phục hai thông báo chưa đọc khi reconnect và cập nhật badge khi đọc từng mục hoặc đọc tất cả. Tạo task rồi chuyển sang Done từ Kanban làm Dashboard đổi từ 0 sang 1 task hoàn thành, khớp PostgreSQL và Audit Log.

## 3. File thay đổi

| File | Action | Description |
|---|---|---|
| `docs/reports/06-notifications-dashboard/NOTI-DASH-INT-01-integration-review.md` | Added | Kết quả hồi quy và đối chiếu tiêu chí nghiệm thu. |
| `docs/reports/06-notifications-dashboard/evidence/NOTI-DASH-INT-01-*.png` | Added | Ảnh Chrome với dữ liệu QA tổng hợp. |
| `docs/sprints/sprint-09-notifications-dashboard-audit/README.md` và task spec `NOTI-DASH-INT-01` | Modified | Ghi kết quả review, trạng thái và chênh lệch schema. |
| `docs/sprints/README.md`, `docs/reports/README.md`, `docs/07-Backlog-Roadmap.md` | Modified | Đồng bộ tiến độ và liên kết chứng cứ. |

## 4. Quyết định kỹ thuật

- Chạy backend regression tuần tự với `REQUIRE_TEST_DATABASE=1` để các test dùng chung PostgreSQL schema và lỗi cấu hình không dẫn đến skip.
- Dùng Chrome headless với DevTools Protocol, backend thật và frontend tắt Demo. Chrome dùng profile tạm và dữ liệu tổng hợp trên PostgreSQL test.
- Lần kiểm thử ban đầu ngắt Socket.IO để xác minh khôi phục thông báo chưa đọc. Bản cuối xác minh frame real-time sau mention, handshake mới và badge giữ đúng số chưa đọc khi tải lại. Seed riêng một bản ghi TASK_UPDATED để kiểm tra nhãn.

## 5. Kết quả kiểm chứng

| Check | Command or Evidence | Status |
|---|---|---|
| Prisma | `npm --prefix backend run test:db:migrate`, `prisma migrate status` trên dev và `prisma generate`. Test DB xác nhận đủ 9 migrations trên bản cuối. Migration thứ 9 đã áp dụng trên dev và test trong bản bổ sung NOTI-01. | PASSED |
| Backend static checks | `npm --prefix backend run typecheck`, `lint`, `build`. | PASSED |
| Architecture Fitness | `npm --prefix backend run test:architecture`, 5/5. | PASSED |
| Backend regression | `npm --prefix backend test -- --no-file-parallelism` với `REQUIRE_TEST_DATABASE=1`, 32 file và 134/134 test. | PASSED |
| Frontend regression | `npm --prefix frontend run typecheck`, `lint`, `format`, `test`, `build`. Vitest đạt 16 file và 103/103 test. | PASSED |
| Production bundle | Quét chuỗi nhận diện từ bốn nhóm fixture AI, Notification, Dashboard và Collaboration trong `frontend/dist/`. Không tìm thấy chuỗi. | PASSED |
| OpenAPI | Đối chiếu `PATCH /notifications/read-all` giữa OpenAPI, Express và frontend. Các endpoint Dashboard và Audit có trong OpenAPI. Kiểm tra cú pháp Postman đạt. | PASSED |
| Chrome E2E | Luồng mention, reconnect, read/read-all, nhãn Task update, tạo và chuyển task sang Done qua API, metrics và Audit theo vai trò. Dashboard không tràn ngang ở 360 và 1440 px. | PASSED |
| Chrome Dashboard states | Giữ request metrics để xác nhận Loading, trả 503 để xác nhận Error, sau đó bấm Retry. Dữ liệu từ project rỗng trở lại với tổng 0 ở cả 360 và 1440 px. | PASSED |
| Lighthouse | Accessibility 100/100 trên Dashboard đăng nhập, Lighthouse 13.6.0. | PASSED |
| Console Chrome | Không có lỗi JavaScript hoặc lỗi console ngoài dự kiến trong luồng chính. Mỗi profile mới ghi một HTTP 401 từ `POST /api/v1/auth/refresh` trước khi đăng nhập. | PASSED |
| GitHub Actions | Phiên kiểm chứng dùng CI checks local. | NOT VERIFIED |

Ảnh Chrome trên bản cuối dùng tài khoản và dữ liệu QA tổng hợp. [Notifications sau reconnect](evidence/NOTI-DASH-INT-01-final-notifications.png) · [Dashboard 360 px](evidence/NOTI-DASH-INT-01-final-dashboard-360.png) · [Dashboard và Audit Log 1440 px](evidence/NOTI-DASH-INT-01-final-dashboard-1440.png)

## 6. Acceptance Criteria

| Criterion | Status | Notes |
|---|---|---|
| NOTI-01 · Migration, trạng thái đọc, khóa ngoại và chống trùng | PASSED | Prisma status và generate đạt. `notifications-schema.postgres.test.ts` xác minh schema và constraints. |
| NOTI-01 · Các giá trị `NotificationType` theo task spec | PASSED | Migration bổ sung `TASK_UPDATED`. PostgreSQL test xác minh ghi bản ghi và REST API trả đúng type. |
| NOTI-02 · Quyền sở hữu inbox và outbox idempotency | PASSED | `notification-api.postgres.test.ts` kiểm tra API theo người nhận, chuyển mention thành thông báo và xử lý lặp. |
| NOTI-03 · JWT handshake, room isolation và reconnect | PASSED | Socket.IO integration test kiểm tra từ chối handshake sai và quyền join room. Kiểm tra trực tiếp JWT đã ký nhưng hết hạn bị từ chối. Chrome xác nhận live event, reconnect và hai thao tác đánh dấu đã đọc. |
| DASH-01 · Migration và audit trong cùng transaction | PASSED | Prisma status và `audit-schema-tx.postgres.test.ts` xác minh constraints và ghi audit nguyên tử. |
| DASH-02 · Metrics đúng dữ liệu và quyền Audit API | PASSED | PostgreSQL test đối chiếu metrics, project rỗng, phân trang và quyền OWNER, ADMIN, MANAGER, MEMBER, người ngoài workspace. |
| DASH-03 · Dashboard và Audit UI | PASSED | Chrome xác nhận số liệu PostgreSQL, OWNER và MANAGER xem timeline, MEMBER không thấy Audit và API trả 403. RTL xác minh phân trang. Chrome kiểm tra Loading, Empty và Error/Retry ở 360 và 1440 px. |
| Kiểm chứng kỹ thuật Sprint 09 | PASSED | Regression, Chrome smoke và Lighthouse trên bản cuối đạt. Sprint chuyển sang Developer Review. |

## 7. Vấn đề và blocker

- Đã xử lý chênh lệch `TASK_UPDATED` ở migration, kiểu dữ liệu và Notification Center. [Báo cáo NOTI-01](NOTI-01-notifications-schema.md)
- GitHub Actions chưa chạy cho lần kiểm chứng này.

## 8. Ghi chú cho developer

Migration `20261128000200_notification_task_updated` bổ sung enum. Bản ghi QA dùng để kiểm tra việc lưu và hiển thị loại mới.

## 9. Task tiếp theo

Developer duyệt đóng Sprint 09 ngày 2026-11-29. Sprint 10 tiếp tục với US-AI-01.
