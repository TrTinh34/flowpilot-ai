# Quality Engineering Program — Web Quality Standards & QE Framework V2

## 1. Program Information

- **Program ID:** `QE-FRAMEWORK-V2`
- **Tên chương trình:** Establish Web Quality Standards & Quality Engineering Framework V2
- **Trạng thái hiện tại:** `AWAITING_APPROVAL` (Đã hoàn thành Phase 0 — Chờ Project Owner phê duyệt trước khi mở Phase 1)
- **Phiên bản Framework mục tiêu:** `v0.1-draft` (chỉ chuyển sang `v1.0` sau khi hoàn tất Phase 5 và được Project Owner phê duyệt)
- **Liên kết hệ thống hiện có:** [AGENTS.md](../../../AGENTS.md) · [Product Backlog & Roadmap](../../07-Backlog-Roadmap.md) · [Sprint Index](../README.md) · [Test Plan](../../08-Test-Plan.md)

## 2. Mục tiêu chương trình

Xây dựng và tích hợp bộ **Web Quality Standards & Quality Engineering Framework** tinh gọn, có khả năng đo lường, kiểm chứng, quản trị và mở rộng lâu dài cho **FlowPilot AI**, đóng vai trò Single Source of Truth về tiêu chuẩn chất lượng cho Developer và mọi AI Agent (không phụ thuộc IDE hay model):

1. Chuẩn hóa yêu cầu chất lượng phần mềm trên 17 miền chất lượng phù hợp thực tế dự án.
2. Định nghĩa Acceptance Criteria, Verification Method và Required Evidence có thể tái lập.
3. Thiết lập Quality Governance, Applicability Matrix, Waiver Policy, Quality Gates và Definition of Done.
4. Tích hợp định tuyến chất lượng vào vòng đời Sprint/Task và cấu hình Agent (`AGENTS.md`, `.agents/`, `.kiro/`).
5. Chuẩn bị Audit Framework, Traceability Matrix, Quality Engineering Roadmap và kế hoạch tích hợp CI/CD cho các giai đoạn sau.

> **Ranh giới phạm vi (Non-goals):** Chương trình này **chỉ** xây dựng hệ thống tiêu chuẩn, quản trị, tích hợp tài liệu và khung kiểm toán. Không thực hiện Baseline Quality Audit đầy đủ, không sửa source code nghiệp vụ, không refactor kiến trúc, không đổi schema/API/CI workflow và không cài đặt thêm dependency trong phạm vi hiện tại.

## 3. Tài liệu quản lý ngữ cảnh liên phiên (Persistent Context)

| Tài liệu | Vai trò | Trạng thái |
|---|---|---|
| [Repository-Discovery-Report.md](Repository-Discovery-Report.md) | Báo cáo khảo sát thực trạng repository, gaps, rủi ro, đánh giá khả năng áp dụng và đề xuất kiến trúc framework (Phase 0) | `COMPLETED` |
| [Implementation-Plan.md](Implementation-Plan.md) | Kế hoạch triển khai chi tiết theo Phase (0–5) và Batch (A–E) kèm đầy đủ điều kiện đầu vào, đầu ra, kiểm chứng và checkpoint | `AWAITING_APPROVAL` |
| [Progress.md](Progress.md) | Theo dõi tiến độ thời gian thực, danh sách deliverables, kết quả kiểm chứng, blockers và bước tiếp theo | `AWAITING_APPROVAL` |
| [Decision-Log.md](Decision-Log.md) | Nhật ký các quyết định kiến trúc/quản trị của framework và trạng thái phê duyệt của Project Owner | `AWAITING_APPROVAL` |

## 4. Quy trình bắt buộc khi tiếp tục ở phiên làm việc mới (Session Resume Protocol)

Trước khi thực hiện bất kỳ công việc nào trong phiên mới, Developer hoặc AI Agent **bắt buộc** đọc theo thứ tự:

1. [AGENTS.md](../../../AGENTS.md)
2. [Implementation-Plan.md](Implementation-Plan.md)
3. [Progress.md](Progress.md)
4. [Decision-Log.md](Decision-Log.md)
5. Các tài liệu đầu vào và deliverables liên quan trực tiếp đến Phase/Batch hiện tại.

Không dựa vào lịch sử hội thoại (conversation history) làm nơi lưu trữ quyết định duy nhất. Không chuyển sang Phase hoặc Batch kế tiếp khi chưa có phê duyệt của Project Owner.

## 5. Tổng quan lộ trình triển khai (Execution Phases)

| Phase / Batch | Tên giai đoạn | Trạng thái | Checkpoint |
|---|---|---|---|
| **Phase 0** | Repository Discovery & Planning | `AWAITING_APPROVAL` | Duyệt Discovery Report, Implementation Plan & `DEC-QE-001..008` |
| **Phase 1** | Quality Foundation & Governance | `NOT_STARTED` | Duyệt Governance, Schema, Applicability Matrix & khung Gates/DoD |
| **Phase 2 · Batch A** | Security, Privacy & Supply Chain Standards | `NOT_STARTED` | Duyệt `03-Security`, `17-Privacy`, `18-Supply-Chain` |
| **Phase 2 · Batch B** | Performance, UI/UX & Accessibility Standards | `NOT_STARTED` | Duyệt `01-Performance`, `02-UI-UX`, `04-Accessibility` |
| **Phase 2 · Batch C** | Code Quality, Architecture & Database Standards | `NOT_STARTED` | Duyệt `05-Code-Quality`, `06-Architecture`, `07-Database` |
| **Phase 2 · Batch D** | Reliability, Scalability & Observability Standards | `NOT_STARTED` | Duyệt `08-Reliability`, `09-Scalability`, `12-Observability` |
| **Phase 2 · Batch E** | AI, Testing, Compatibility & SEO Standards + Gates Sync | `NOT_STARTED` | Duyệt `13-AI`, `14-Testing`, `10-Compatibility`, `11-SEO` & hoàn thiện `15-Quality-Gates`, `16-DoD` |
| **Phase 3** | Repository & Agent Integration | `NOT_STARTED` | Duyệt cập nhật có chọn lọc `AGENTS.md`, `.kiro/`, `docs/` |
| **Phase 4** | Audit Framework & Automation Planning | `NOT_STARTED` | Duyệt Audit Templates, Traceability Matrix, QE Roadmap & CI/CD Plan |
| **Phase 5** | Consistency Validation & Final Approval | `NOT_STARTED` | Kiểm chứng toàn diện, đạt `READY_FOR_APPROVAL` trình Project Owner |
