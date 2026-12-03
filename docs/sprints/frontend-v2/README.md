# Initiative · FLOWPILOT AI — STITCH-DRIVEN FRONTEND V2 REBUILD

- **Initiative ID:** `FRONTEND-V2-STITCH`
- **Trạng thái:** `IN_PROGRESS` (`V2-S0..V2-S5` `COMPLETED`; `V2-S6` `IN_REVIEW`; `V2-S7` `PENDING`)
- **Decision Log:** [decisions.md](decisions.md) (`DEC-V2-001`..`DEC-V2-006` APPROVED 2026-12-03)
- **Official Visual Source of Truth:** Google Stitch Project `projects/2173119911819084062` (**FlowPilot AI Workspace**, `DESIGN_V2`)
- **Snapshot & Audit:** [Design Snapshot](../../design/frontend-v2/README.md) · [Coverage Audit](../../design/frontend-v2/coverage-audit.md) · [Architecture Strategy](../../design/frontend-v2/architecture-strategy.md)
- **Quality Engineering Integration:** Áp dụng [QE Framework V2](../quality-engineering/README.md) và [Test Plan](../../08-Test-Plan.md) (không tạo framework trùng lặp).

---

## 1. Sprint Inventory

| Sprint ID | Tên Sprint | Mục tiêu | Trạng thái | Task Count | Tài liệu |
|---|---|---|---|---|---|
| `V2-S0` | Design Import & Discovery | Import Stitch Design System, 18 HTML screens, render visual references, coverage audit, architecture & planning | `COMPLETED` (`DEC-V2-001` ngày 2026-12-03) | 3 (`V2-S0-01..03`) | [V2-S0](sprints/V2-S0.md) |
| `V2-S1` | Foundation & Application Shell | Khởi tạo `frontend-v2/`, Stitch design tokens, typography, core primitives, Top Command Bar shell & responsive foundation | `COMPLETED` (Conditional checks verified in `V2-S2`) | 4 (`V2-S1-01..04`) | [V2-S1](sprints/V2-S1.md) |
| `V2-S2` | Authentication & Workspace | Login, Register, Accept Invitation, Workspace Switcher, Dashboard & Mobile Dashboard, My Tasks, Projects Directory | `COMPLETED` (Approved + StrictMode & Input width verified) | 4 (`V2-S2-01..04`) | [V2-S2](sprints/V2-S2.md) |
| `V2-S3` | Project & Task Management | Project Overview, Project Kanban Board & Mobile Kanban, Project Task List, Task Creation/Editing, Task Inspector (Subtasks, Comments, Attachments) | `COMPLETED` (Cross-workspace auth verified; live S3 deferred to `V2-S6`/`V2-S7`) | 5 (`V2-S3-01..05`) | [V2-S3](sprints/V2-S3.md) |
| `V2-S4` | AI Planner | AI Planner Studio (Initial/Generating/Error), Draft Review & Inline Task Edit, Plan Confirmation & Result states + Phase A Workspace Isolation Remediation | `COMPLETED` (Owner accepted 2026-12-04) | 3 (`V2-S4-01..03`) | [V2-S4](sprints/V2-S4.md) |
| `V2-S5` | Notifications, Settings & Profile | Notifications + Socket.IO, Workspace Settings & Members, Project Settings & Members, User Profile & Application States | `COMPLETED` (Owner accepted 2026-12-04) | 4 (`V2-S5-01..04`) | [V2-S5](sprints/V2-S5.md) |
| `V2-S6` | Responsive & Quality Engineering | Desktop `1280×1024` & Mobile `390×884` (`360–1920px`) fidelity, Accessibility (WCAG AA), Performance, Security, Visual & Functional Regression | `IN_REVIEW` (3/3 tasks verified; Live S3 `DEFERRED`) | 3 (`V2-S6-01..03`) | [V2-S6](sprints/V2-S6.md) |
| `V2-S7` | Functional Parity & Migration | Full parity verification trên PostgreSQL test DB + Backend thật, Deployment readiness, Cutover `frontend-v2/` → `frontend/` & Rollback Plan | `PENDING` | 3 (`V2-S7-01..03`) | [V2-S7](sprints/V2-S7.md) |

**Tổng cộng:** 8 Sprints (`V2-S0..V2-S7`), **29 Tasks**.

---

## 2. Quality Gates (Áp dụng cho mọi Sprint triển khai)

1. **QG-1 Visual Fidelity:** Đối chiếu DOM/computed tokens & browser screenshots với `docs/design/frontend-v2/stitch/screenshots/*.png` và `stitch/design-system.md` (Deep Forest Teal `#00433D`, Warm Terracotta `#A73918`, Space Grotesk / Instrument Sans / Space Mono).
2. **QG-2 Functional Parity:** 100% API contracts & error states thật từ `backend/` hoạt động đúng (không mock trong production).
3. **QG-3 Architecture Compliance:** Feature-based Architecture, Pages không chứa business logic/API calls, no circular imports.
4. **QG-4 TypeScript & Lint:** `npm --prefix frontend-v2 run typecheck`, `lint`, `build` pass 0 errors.
5. **QG-5 Automated & Regression Testing:** Vitest + RTL (render + interaction + error states cho mọi component mới) và Playwright E2E pass.
6. **QG-6 Accessibility & Responsive:** Keyboard navigation, focus rings, ARIA labels, contrast WCAG AA, 0 horizontal overflow từ `360px` đến `1920px`.
7. **QG-7 Security:** Access token in-memory (Zustand), Refresh token HttpOnly cookie, không lộ secrets/API keys.

---

## 3. Risks, Blockers & Decisions Requiring Project Owner Approval

### Risks & Blockers
- **Screen-level Stitch screenshots rỗng (`{}`):** Đã khắc phục bằng browser-rendered screenshots từ Stitch HTML; cần PO xác nhận sử dụng bộ ảnh này làm visual reference chính thức.
- **Steering files cũ (`.kiro/steering/ui-design-system.md`, `frontend-architecture.md`, `AGENTS.md`):** Chứa tokens/shell V1 xung đột với Stitch.

### Decisions Requiring Project Owner Approval
1. **Phê duyệt Initiative `FRONTEND-V2-STITCH` & Sprint `V2-S1..V2-S7`** để bắt đầu triển khai `frontend-v2/`.
2. **Enterprise SSO (SAML) trên Login (`node_6792622823571510256`):** Ẩn nút SAML trong V2 MVP hay giữ dạng disabled "Coming soon"?
3. **Global Search `⌘K` trên Top Command Bar:** Làm client-side quick-jump (projects/routes) hay ẩn?
4. **Unsupported Settings Actions (`Delete Project`, `Save Workspace Changes`, `Save Profile`, `Change Password`):** Ẩn/disabled với tooltip "Not yet supported" hay mở rộng Backend scope ở sprint riêng?
5. **Missing Stitch Screens (`/invitations/accept`, `404`, `Project Members`):** Dùng pattern từ Stitch screens hiện có hay phê duyệt gọi `generate_screen_from_text` trên Stitch?
6. **Cập nhật Steering Files (`.kiro/steering/*`)** để tách rõ rule V1 (`frontend/`) và V2 (`frontend-v2/`).
