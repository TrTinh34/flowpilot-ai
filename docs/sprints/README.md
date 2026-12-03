# Sprint FlowPilot AI

[Product Backlog & Roadmap](../07-Backlog-Roadmap.md) quản lý ưu tiên và kế hoạch toàn dự án. Index liệt kê các Sprint đã mở và lưu lịch sử nghiệm thu.

| Sprint ID | Tên | Mục tiêu | Trạng thái | Tiến độ | Dependencies | Tài liệu |
|---|---|---|---|---|---|---|
| Sprint 01 | Foundation + AUTH | Hoàn thành nền tảng monorepo, CI và luồng Authentication | COMPLETED | 13/13 Task hoàn thành. GitHub Actions đạt. | Hoàn tất | [Sprint 01](sprint-01-authentication/README.md) |
| Sprint 02 | Workspace & Project | Tạo workspace, mời thành viên và quản lý project theo quyền | COMPLETED | 8/8 Task hoàn thành. GitHub Actions đạt. | Hoàn tất | [Sprint 02](sprint-02-workspace-project/README.md) |
| Sprint 03 | Task & Board | Quản lý task, My Tasks và Kanban có kiểm soát concurrency | COMPLETED | 7/7 Task hoàn thành. GitHub Actions đạt. | Hoàn tất | [Sprint 03](sprint-03-task-board/README.md) |
| Sprint 04 | Frontend Foundation & MVP Interactive Prototype | Application Shell, Dashboard, Notifications, Collaboration, AI Planner và Settings UI | COMPLETED | 9/9 Task | Sprint 03 DoD | [Sprint 04](sprint-04-frontend-foundation/README.md) |
| Sprint 05 | Collaboration | Bình luận, mention và tệp đính kèm trên Task Detail | COMPLETED | 5/5 task. GitHub Actions đạt. | Hoàn tất | [Sprint 05](sprint-05-collaboration/README.md) |
| Sprint 06 | Frontend Redesign & UI/UX Enhancement | Design System, shared UI, shell và baseline cho redesign MVP | COMPLETED | Timebox A đạt 5/5 task | Hoàn tất | [Sprint 06](sprint-06-frontend-redesign/README.md) |
| Sprint 07 | Frontend Redesign · Core flows | Redesign Auth, Dashboard, Workspace, Projects, Task Lists và Kanban | COMPLETED | Timebox B · 6/6 task hoàn thành, đã nghiệm thu đóng Sprint | Sprint 06 | [Sprint 07](sprint-07-frontend-core-flows/README.md) |
| Sprint 08 | Frontend Redesign · Collaboration & Quality | Collaboration, Notifications, AI, Settings, responsive accessibility và Visual QA (kèm Timebox R · Refinement) | COMPLETED | Timebox C · 6/6 task (`REDESIGN-11..16`) · Timebox R · 8/8 task (`REFINE-01..07`) hoàn thành, đã nghiệm thu đóng Sprint | Sprint 07 | [Sprint 08](sprint-08-frontend-collaboration-quality/README.md) |
| Sprint 09 | Notifications, Dashboard & Audit Log | Thông báo real-time (Socket.IO + Outbox), Dashboard aggregation & Audit Log (`US-NOTI-01`, `US-DASH-01`) | COMPLETED | 7/7 task. Developer duyệt đóng ngày 2026-11-29. | Sprint 08 | [Sprint 09](sprint-09-notifications-dashboard-audit/README.md) |
| Sprint 10 | AI Planning | Sinh draft AI, chỉnh sửa và xác nhận tạo task đúng quyền | COMPLETED | 6/6 task. Developer duyệt đóng ngày 2026-11-29. | Sprint 09 | [Sprint 10](sprint-10-ai-planning/README.md) |
| Sprint 11 | Release | Regression, security, Playwright E2E, observability, performance, AI evaluation và sẵn sàng phát hành | COMPLETED | 5/5 task. Developer duyệt đóng ngày 2026-11-29. | Sprint 10 | [Sprint 11](sprint-11-release/README.md) |

## Nguồn quản lý

- **Sprint Backlog trong Sprint README** là nơi cập nhật trạng thái chính thức của từng Task và tổng hợp tiến độ Sprint.
- **Task File** mô tả yêu cầu, phạm vi, dependencies và tiêu chí nghiệm thu.
- **Development Report** ghi kết quả và bằng chứng theo phiên. [Reports Index](../reports/README.md) dùng để tra cứu báo cáo.
- **Product Backlog** giữ thứ tự ưu tiên và các mốc dự án. Liên kết đến Sprint để xem trạng thái từng Task.

## Trạng thái

| Trạng thái | Ý nghĩa |
|---|---|
| PENDING | Chưa bắt đầu |
| IN_PROGRESS | Đang triển khai hoặc kiểm chứng |
| IN_REVIEW | Chờ review |
| COMPLETED | Mọi tiêu chí bắt buộc đã được kiểm chứng |
| PARTIAL | Đã hoàn thành một phần, còn thiếu phạm vi hoặc bằng chứng |
| BLOCKED | Có trở ngại đang ngăn Task tiếp tục |

Dùng [Sprint Template](SPRINT-TEMPLATE.md) và [Task Template](TASK-TEMPLATE.md) khi tạo tài liệu mới.


## Initiative đang triển khai

- [Frontend Visual Redesign](frontend-visual-redesign/README.md) · Visual A COMPLETED sau nghiệm thu. Visual B 3/3 task READY_FOR_REVIEW. Visual C chờ phê duyệt. [Visual A](frontend-visual-redesign/visual-a/README.md) · [Visual B](frontend-visual-redesign/visual-b/README.md).
- [Stitch-Driven Frontend V2 Rebuild](frontend-v2/README.md) (`FRONTEND-V2-STITCH`) · `V2-S0` & `V2-S1` `COMPLETED`. `V2-S2` (`V2-S2-01..04`) `IN_REVIEW`. `V2-S3..V2-S7` `PENDING`.
