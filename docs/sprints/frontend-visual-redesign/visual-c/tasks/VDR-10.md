# VDR-10 · Visual QA và Final Validation

| Field | Value |
|---|---|
| Task ID | VDR-10 |
| Sprint | Visual C |
| Status | PROPOSED |
| Dependencies | VDR-09 |
| Objective | Visual QA và Final Validation theo visual direction đã duyệt |

## Scope và affected modules

frontend/tests, docs/reports/frontend-redesign, docs/08-Test-Plan.md

Chạy G1–G6, review screenshot cùng fixture/theme và đối chiếu CI. Ghi ngưỡng/gap và release decision.

## Implementation requirements

Tuân thủ [Design Proposal](../../../../design/frontend/visual-redesign-proposal.md) và [Screen Specs](../../../../design/frontend/visual-redesign-screen-specifications.md). Dùng shared primitives và semantic tokens. Giữ router, API, state, quyền và workflow tại entry points hiện hành. Các thay đổi ngoài scope cần quyết định của Project Owner.

## Acceptance criteria

- Tất cả acceptance có evidence hoặc disposition của Project Owner. Không có regression chưa xử lý trong workflow đã duyệt.
- Đạt G1–G4 phù hợp scope; đánh giá G5 nếu thay đổi file hoặc tương tác ảnh hưởng bundle/tải/CLS.

## Validation strategy và evidence

Áp dụng [G1–G6](../../../../design/frontend/visual-redesign-validation.md). Evidence riêng gồm ảnh before/after, test/build outputs, performance comparison, linked reports. Kèm before/after cùng fixture và CLI results theo phạm vi.

## Definition of Done

Acceptance có kết quả và evidence, frontend typecheck/lint/test/build đạt, báo cáo cập nhật và commit được ghi theo AGENTS. Bàn giao cho Developer Review, điều kiện review ghi trong Sprint README.
