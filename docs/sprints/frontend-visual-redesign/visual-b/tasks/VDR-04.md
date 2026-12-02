# VDR-04 · Dashboard và Audit Timeline

| Field | Value |
|---|---|
| Task ID | VDR-04 |
| Sprint | Visual B |
| Status | COMPLETED |
| Dependencies | VDR-03 |
| Objective | Dashboard và Audit Timeline theo visual direction đã duyệt |

## Scope và affected modules

frontend/src/features/dashboard, frontend/src/pages/dashboard

Tổ chức KPI strip, My Tasks, project overview và audit timeline; chart có text summary.

## Implementation requirements

Tuân thủ [Design Proposal](../../../../design/frontend/visual-redesign-proposal.md) và [Screen Specs](../../../../design/frontend/visual-redesign-screen-specifications.md). Dùng shared primitives và semantic tokens. Giữ router, API, state, quyền và workflow tại entry points hiện hành. Các thay đổi ngoài scope cần quyết định của Project Owner.

## Acceptance criteria

- Metrics/permissions khớp API, layout stack theo thứ tự ở mobile và hỗ trợ empty/error.
- Đạt G1–G4 phù hợp scope; đánh giá G5 nếu thay đổi file hoặc tương tác ảnh hưởng bundle/tải/CLS.

## Validation strategy và evidence

Áp dụng [G1–G6](../../../../design/frontend/visual-redesign-validation.md). Evidence riêng gồm ảnh populated/empty, API parity và chart reading evidence. Kèm before/after cùng fixture và CLI results theo phạm vi.

## Definition of Done

Acceptance có kết quả và evidence, frontend typecheck/lint/test/build đạt, báo cáo cập nhật và working-tree diff bàn giao theo chỉ đạo Project Owner. Bàn giao cho Developer Review, điều kiện review ghi trong Sprint README.

## Evidence

[Development Report](../../../../reports/frontend-redesign/VDR-04-dashboard-audit.md).
