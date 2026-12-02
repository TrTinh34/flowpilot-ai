# Initiative · FlowPilot AI Frontend Visual Redesign

**Status** · IN_PROGRESS · Project Owner approved 2026-12-03  
**Scope** · Toàn bộ web app hiện có, ưu tiên workspace đã đăng nhập. Các sprint bên dưới là đề xuất, chưa cấp số sprint chính thức. Baseline lịch sử và chức năng MVP được bảo toàn.

## Roadmap

| Thứ tự | Sprint đề xuất | Nội dung | Checkpoint |
|---|---|---|---|
| A | [Visual A](visual-a/README.md) | Foundation & Shell | Token, primitives và shell được nghiệm thu trên các màn thử. |
| B | [Visual B](visual-b/README.md) | Core Workspace | Dashboard, Projects, Board và Task flows đạt parity và visual review. |
| C | [Visual C](visual-c/README.md) | AI, Remaining Screens & Release QA | Toàn bộ màn được duyệt theo G1–G6 và release evidence. |

Visual A đi trước để các feature dùng chung primitives và layout. Visual B ưu tiên các flow làm việc hằng ngày. Visual C hoàn thiện AI, các màn hỗ trợ và validation toàn app. Xử lý lỗi accessibility/overflow khi phát hiện trong từng task và chạy lại cross-route ở VDR-09. Không tự mở lại task cũ. Sprint 11 đã hoàn tất theo [Sprint Index](../README.md). Project Owner duyệt hướng, scope và sự sẵn sàng của baseline trước kickoff.

## Traceability

| Nguồn | Đầu ra | Việc triển khai / evidence |
|---|---|---|
| [Product Backlog](../../07-Backlog-Roadmap.md), [Product Context](../../../.kiro/steering/product-context.md) và router | [Screen Specs](../../design/frontend/visual-redesign-screen-specifications.md) | VDR-03..08; checklist chức năng và ảnh route |
| [V2 Design System](../../design/frontend/design-system.md), [Component Inventory](../../design/frontend/component-inventory.md), [steering](../../../.kiro/steering/ui-design-system.md) | [Visual Direction và Design System Evolution](../../design/frontend/visual-redesign-proposal.md) | VDR-01..03; contrasts, primitive states và shell snapshots |
| [Sprint 06–08 Tasks](../sprint-06-frontend-redesign/tasks), [Frontend Redesign Reports Index](../../reports/README.md) | [Gap Analysis](gap-analysis.md) | Mỗi task cũ có disposition và mapping |
| [Test Plan](../../08-Test-Plan.md), [QE Planning](../quality-engineering/README.md) | [Quality Gates](../../design/frontend/visual-redesign-validation.md) | VDR-09..10; matrix G1–G6 và bằng chứng |
| [Baseline Audit](../../reports/frontend-redesign/visual-redesign-planning-report.md) | Findings, screenshots và trạng thái xác minh | Owner review và before/after per task |

## Risks và Mitigation

| Rủi ro | Giảm thiểu |
|---|---|
| Token thay đổi gây ripple hoặc contrast regression | Giới hạn theo semantic roles, verify ba màn đại diện và chốt approved SSOT trước rollout. |
| Data density hoặc focus suy giảm trên mobile | Test 360px, tên dài, zoom 200%, menu/drawer focus, board scroll nội vùng và phương án move thay thế. |
| Thay đổi presentation ảnh hưởng workflow/quyền | Reuse query/mutation/permission, kiểm Owner/Member và error thật, kiểm Socket.IO và AI confirm. |
| Baseline không bao phủ state hiếm | Mỗi task bổ sung fixture có định danh và ảnh/trace trước chỉnh sửa, dùng state matrix. |
| Taste gate báo lỗi do mô hình landing page | Dùng screen-specific gates và authenticated Playwright; ghi rõ phạm vi Taste checks. |
| QE standards còn chờ duyệt | G1–G6 dùng baseline hiện hành và ghi proposal; đối chiếu QE khi có Approved Standards. |
| Snapshot chứa dữ liệu nhạy cảm hoặc kết quả khó tái lập | Chỉ chụp test DB, không lưu token/credential, dùng cùng role/fixture/theme ở before/after. |

## Approval và execution boundary

Project Owner đã duyệt initiative, Design System evolution, 3 sprint và 10 task ngày 2026-12-03. Project Owner đã nghiệm thu Visual A và cấp quyền thực thi Visual B ngày 2026-12-03. Visual C chờ review Visual B. [Planning Report](../../reports/frontend-redesign/visual-redesign-planning-report.md) · [Visual A Report](../../reports/frontend-redesign/visual-a-sprint-report.md).

## Changelog

- 2026-12-03 · Project Owner nghiệm thu Visual A (VDR-01..03) sau đối chiếu mandatory G1–G6. Kanban và startup performance giữ traceability tới VDR-05 và VDR-10.
- 2026-12-03 · Visual B hoàn thành kỹ thuật VDR-04..06, READY_FOR_REVIEW. Board overflow đã có regression coverage. [Visual B Report](../../reports/frontend-redesign/visual-b-sprint-report.md).

- 2026-12-03 · Project Owner thay hướng prototype bằng Professional Project Management Workspace. [Implementation và gates](../../reports/frontend-redesign/professional-workspace-redesign.md). Visual C giữ trạng thái đến khi acceptance tương ứng được xác minh riêng.

- 2026-12-03 · Triển khai Jira-inspired workspace theo yêu cầu mới với Project Overview riêng và bảng task. Acceptance và khoảng trống browser coverage được theo dõi trong [Implementation Report](../../reports/frontend-redesign/jira-inspired-workspace-rebuild.md).
