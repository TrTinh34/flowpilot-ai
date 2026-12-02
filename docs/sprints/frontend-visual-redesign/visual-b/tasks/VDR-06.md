# VDR-06 · Task Management và Collaboration

| Field | Value |
|---|---|
| Task ID | VDR-06 |
| Sprint | Visual B |
| Status | COMPLETED |
| Dependencies | VDR-03, VDR-05 |
| Objective | Task Management và Collaboration theo visual direction đã duyệt |

## Scope và affected modules

frontend/src/features/task, frontend/src/features/collaboration, frontend/src/pages/task

Chuẩn hóa task filters/rows, detail hierarchy, subtasks, comments, attachments và action placement.

## Implementation requirements

Tuân thủ [Design Proposal](../../../../design/frontend/visual-redesign-proposal.md) và [Screen Specs](../../../../design/frontend/visual-redesign-screen-specifications.md). Dùng shared primitives và semantic tokens. Giữ router, API, state, quyền và workflow tại entry points hiện hành. Các thay đổi ngoài scope cần quyết định của Project Owner.

## Acceptance criteria

- CRUD/filter/pagination, edit, mention/upload và permissions giữ hành vi; long names không overflow.
- Đạt G1–G4 phù hợp scope; đánh giá G5 nếu thay đổi file hoặc tương tác ảnh hưởng bundle/tải/CLS.

## Validation strategy và evidence

Áp dụng [G1–G6](../../../../design/frontend/visual-redesign-validation.md). Evidence riêng gồm ảnh list/detail/tabs, keyboard/action/error tests và real API regression. Kèm before/after cùng fixture và CLI results theo phạm vi.

## Definition of Done

Acceptance có kết quả và evidence, frontend typecheck/lint/test/build đạt, báo cáo cập nhật và working-tree diff bàn giao theo chỉ đạo Project Owner. Bàn giao cho Developer Review, điều kiện review ghi trong Sprint README.

## Evidence

[Development Report](../../../../reports/frontend-redesign/VDR-06-task-management.md).
