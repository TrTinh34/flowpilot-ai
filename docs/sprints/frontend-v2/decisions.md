# Decision Log · Frontend V2 (Stitch-Driven Rebuild)

| Decision ID | Tên quyết định | Trạng thái | Ngày | Tóm tắt |
|---|---|---|---|---|
| `DEC-V2-001` | Preparation Phase Approval | `APPROVED` | 2026-12-03 | Phê duyệt `V2-S0` (`COMPLETED`); cho phép bắt đầu `V2-S1 — Foundation & Application Shell`. |
| `DEC-V2-002` | Visual Reference Approval | `APPROVED` | 2026-12-03 | Chấp nhận 18 browser-rendered screenshots từ Stitch HTML làm implementation visual references (phân biệt rõ với original server-side Stitch screenshots). |
| `DEC-V2-003` | Backend Scope Freeze | `APPROVED` | 2026-12-03 | Không mở rộng Backend/DB cho unsupported Stitch features (`Enterprise SSO SAML`, `Delete Project`, `Save Workspace Changes`, `Save Profile`, `Change Password`); ẩn hoặc hiển thị read-only, không fake API/success. |
| `DEC-V2-004` | Command Palette | `APPROVED` | 2026-12-03 | Triển khai Search / Command Bar dưới dạng client-side Command Palette (`Ctrl+K` / `⌘K`, `Esc` đóng, keyboard nav) cho routes, accessible projects và supported actions; không tạo Global Search Backend API. |
| `DEC-V2-005` | Steering & Design Governance | `APPROVED` | 2026-12-03 | Cập nhật `AGENTS.md`, `.kiro/steering/ui-design-system.md`, `.kiro/steering/frontend-architecture.md` tách rõ phạm vi V1 (`frontend/`) và V2 (`frontend-v2/`); giữ nguyên engineering, security và QE gates. |
| `DEC-V2-006` | Parallel Greenfield Rebuild | `APPROVED` | 2026-12-03 | Duyệt chiến lược `frontend/` (V1 giữ nguyên), `frontend-v2/` (V2 React + TypeScript theo Stitch), `backend/` (giữ nguyên). Không xóa/thay thế V1 trong giai đoạn hiện tại. |
