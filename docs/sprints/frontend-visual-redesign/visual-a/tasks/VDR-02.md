# VDR-02 · Shared UI Components và States

| Field | Value |
|---|---|
| Task ID | VDR-02 |
| Sprint | Visual A |
| Status | COMPLETED |
| Dependencies | VDR-01 |
| Objective | Shared UI Components và States theo visual direction đã duyệt |

## Scope và affected modules

frontend/src/components/ui, frontend/src/components/common

Chuẩn hóa button/input/select/tabs/dialog, page header, state feedback và semantic badge qua variants hiện có.

## Implementation requirements

Tuân thủ [Design Proposal](../../../../design/frontend/visual-redesign-proposal.md) và [Screen Specs](../../../../design/frontend/visual-redesign-screen-specifications.md). Dùng shared primitives và semantic tokens. Giữ router, API, state, quyền và workflow tại entry points hiện hành. Các thay đổi ngoài scope cần quyết định của Project Owner.

## Acceptance criteria

- Dialog trap/Escape/return focus; state pending/error rõ; design fixtures mobile không overflow.
- Đạt G1–G4 phù hợp scope; đánh giá G5 nếu thay đổi file hoặc tương tác ảnh hưởng bundle/tải/CLS.

## Validation strategy và evidence

Áp dụng [G1–G6](../../../../design/frontend/visual-redesign-validation.md). Evidence riêng gồm state matrix, screenshots và RTL render/interaction/error theo component mới. Kèm before/after cùng fixture và CLI results theo phạm vi.

## Definition of Done

Acceptance có kết quả và evidence, frontend typecheck/lint/test/build đạt, báo cáo cập nhật; Project Owner yêu cầu bàn giao diff và evidence, không commit trong phiên này. Bàn giao cho Developer Review, điều kiện review ghi trong Sprint README.

## Evidence

[Development Report](../../../../reports/frontend-redesign/VDR-02-shared-ui.md).
