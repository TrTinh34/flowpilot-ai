# VDR-09 · Responsive và Accessibility Refinement

| Field | Value |
|---|---|
| Task ID | VDR-09 |
| Sprint | Visual C |
| Status | PROPOSED |
| Dependencies | VDR-04 đến VDR-08 |
| Objective | Responsive và Accessibility Refinement theo visual direction đã duyệt |

## Scope và affected modules

frontend/src/layouts, frontend/src/components, các feature có finding

Xử lý issue mới phát hiện ở viewport matrix, zoom, keyboard, contrast và reduced motion.

## Implementation requirements

Tuân thủ [Design Proposal](../../../../design/frontend/visual-redesign-proposal.md) và [Screen Specs](../../../../design/frontend/visual-redesign-screen-specifications.md). Dùng shared primitives và semantic tokens. Giữ router, API, state, quyền và workflow tại entry points hiện hành. Các thay đổi ngoài scope cần quyết định của Project Owner.

## Acceptance criteria

- Đạt G2–G3 trên toàn route matrix ở theme được hỗ trợ; backlog ghi mọi finding còn lại.
- Đạt G1–G4 phù hợp scope; đánh giá G5 nếu thay đổi file hoặc tương tác ảnh hưởng bundle/tải/CLS.

## Validation strategy và evidence

Áp dụng [G1–G6](../../../../design/frontend/visual-redesign-validation.md). Evidence riêng gồm overflow matrix, contrast log, keyboard/zoom/reduced-motion evidence. Kèm before/after cùng fixture và CLI results theo phạm vi.

## Definition of Done

Acceptance có kết quả và evidence, frontend typecheck/lint/test/build đạt, báo cáo cập nhật và commit được ghi theo AGENTS. Bàn giao cho Developer Review, điều kiện review ghi trong Sprint README.
