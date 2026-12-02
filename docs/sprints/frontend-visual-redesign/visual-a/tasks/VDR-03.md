# VDR-03 · Application Shell và Navigation

| Field | Value |
|---|---|
| Task ID | VDR-03 |
| Sprint | Visual A |
| Status | COMPLETED |
| Dependencies | VDR-01, VDR-02 |
| Objective | Application Shell và Navigation theo visual direction đã duyệt |

## Scope và affected modules

frontend/src/layouts/AppShellLayout.tsx, frontend/src/app/router/AppShellRoute.tsx, frontend/src/features/workspace/components/WorkspaceSwitcher.tsx

Căn chỉnh nav, active state, workspace context, topbar và mobile drawer.

## Implementation requirements

Tuân thủ [Design Proposal](../../../../design/frontend/visual-redesign-proposal.md) và [Screen Specs](../../../../design/frontend/visual-redesign-screen-specifications.md). Dùng shared primitives và semantic tokens. Giữ router, API, state, quyền và workflow tại entry points hiện hành. Các thay đổi ngoài scope cần quyết định của Project Owner.

## Acceptance criteria

- Chuyển workspace và active route chính xác; skip link và drawer hoàn thành keyboard flow ở desktop/mobile.
- Đạt G1–G4 phù hợp scope; đánh giá G5 nếu thay đổi file hoặc tương tác ảnh hưởng bundle/tải/CLS.

## Validation strategy và evidence

Áp dụng [G1–G6](../../../../design/frontend/visual-redesign-validation.md). Evidence riêng gồm ảnh shell expanded/collapsed/drawer và keyboard log. Kèm before/after cùng fixture và CLI results theo phạm vi.

## Definition of Done

Acceptance có kết quả và evidence, frontend typecheck/lint/test/build đạt, báo cáo cập nhật; Project Owner yêu cầu bàn giao diff và evidence, không commit trong phiên này. Bàn giao cho Developer Review, điều kiện review ghi trong Sprint README.

## Evidence

[Development Report](../../../../reports/frontend-redesign/VDR-03-application-shell.md).
