# VDR-05 · Project Management và Kanban

| Field | Value |
|---|---|
| Task ID | VDR-05 |
| Sprint | Visual B |
| Status | COMPLETED |
| Dependencies | VDR-03 |
| Objective | Project Management và Kanban theo visual direction đã duyệt |

## Scope và affected modules

frontend/src/features/project, frontend/src/features/board, frontend/src/pages/project, frontend/src/pages/task/ProjectBoardPage.tsx

Đồng nhất project rows, settings groups, board lanes và chuyển cột có phương án keyboard/single pointer.

## Implementation requirements

Tuân thủ [Design Proposal](../../../../design/frontend/visual-redesign-proposal.md) và [Screen Specs](../../../../design/frontend/visual-redesign-screen-specifications.md). Dùng shared primitives và semantic tokens. Giữ router, API, state, quyền và workflow tại entry points hiện hành. Các thay đổi ngoài scope cần quyết định của Project Owner.

## Acceptance criteria

- Tái kiểm create/edit/members, DnD, single-pointer và keyboard, HTTP 409 recovery. Tại 360/390/768/1024px, resize sau khi chuyển task sang Done không làm `documentElement.scrollWidth` vượt viewport + 1px; board vẫn cuộn trong nội vùng.
- Đạt G1–G4 phù hợp scope; đánh giá G5 nếu thay đổi file hoặc tương tác ảnh hưởng bundle/tải/CLS.

## Validation strategy và evidence

Áp dụng [G1–G6](../../../../design/frontend/visual-redesign-validation.md). Evidence riêng gồm ảnh 360/1440, reconnect/conflict trace và role matrix. Kèm before/after cùng fixture và CLI results theo phạm vi.

## Definition of Done

Acceptance có kết quả và evidence, frontend typecheck/lint/test/build đạt, báo cáo cập nhật và working-tree diff bàn giao theo chỉ đạo Project Owner. Bàn giao cho Developer Review, điều kiện review ghi trong Sprint README.

## Evidence

[Development Report](../../../../reports/frontend-redesign/VDR-05-project-workspace-kanban.md).
