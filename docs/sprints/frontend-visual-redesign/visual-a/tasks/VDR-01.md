# VDR-01 · Visual Foundation và Design Tokens

| Field | Value |
|---|---|
| Task ID | VDR-01 |
| Sprint | Visual A |
| Status | COMPLETED |
| Dependencies | Project Owner duyệt proposal |
| Objective | Visual Foundation và Design Tokens theo visual direction đã duyệt |

## Scope và affected modules

frontend/src/styles/index.css, frontend/index.html; design docs và Kiro steering

Áp dụng semantic color/state, typography, density, surface và motion tokens. Đồng bộ approved SSOT.

## Implementation requirements

Tuân thủ [Design Proposal](../../../../design/frontend/visual-redesign-proposal.md) và [Screen Specs](../../../../design/frontend/visual-redesign-screen-specifications.md). Dùng shared primitives và semantic tokens. Giữ router, API, state, quyền và workflow tại entry points hiện hành. Các thay đổi ngoài scope cần quyết định của Project Owner.

## Acceptance criteria

- Đo contrast cặp light/dark và review mẫu Dashboard/Board/Planner; token mới được tra cứu từ SSOT.
- Đạt G1–G4 phù hợp scope; đánh giá G5 nếu thay đổi file hoặc tương tác ảnh hưởng bundle/tải/CLS.

## Validation strategy và evidence

Áp dụng [G1–G6](../../../../design/frontend/visual-redesign-validation.md). Evidence riêng gồm contrast matrix, token diff và ba ảnh mẫu. Kèm before/after cùng fixture và CLI results theo phạm vi.

## Definition of Done

Acceptance có kết quả và evidence, frontend typecheck/lint/test/build đạt, báo cáo cập nhật; Project Owner yêu cầu bàn giao diff và evidence, không commit trong phiên này. Bàn giao cho Developer Review, điều kiện review ghi trong Sprint README.

## Evidence

[Development Report](../../../../reports/frontend-redesign/VDR-01-visual-foundation.md).
