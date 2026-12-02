# VDR-07 · AI Planner Workflow

| Field | Value |
|---|---|
| Task ID | VDR-07 |
| Sprint | Visual C |
| Status | PROPOSED |
| Dependencies | VDR-03, VDR-05 |
| Objective | AI Planner Workflow theo visual direction đã duyệt |

## Scope và affected modules

frontend/src/features/ai, frontend/src/pages/ai

Phân cấp project context, brief, processing, review rows và confirm feedback.

## Implementation requirements

Tuân thủ [Design Proposal](../../../../design/frontend/visual-redesign-proposal.md) và [Screen Specs](../../../../design/frontend/visual-redesign-screen-specifications.md). Dùng shared primitives và semantic tokens. Giữ router, API, state, quyền và workflow tại entry points hiện hành. Các thay đổi ngoài scope cần quyết định của Project Owner.

## Acceptance criteria

- Chạy generate/review/confirm/retry, xác minh số task và idempotency, keyboard form rõ.
- Đạt G1–G4 phù hợp scope; đánh giá G5 nếu thay đổi file hoặc tương tác ảnh hưởng bundle/tải/CLS.

## Validation strategy và evidence

Áp dụng [G1–G6](../../../../design/frontend/visual-redesign-validation.md). Evidence riêng gồm ảnh idle/processing/review/error/success và E2E validation. Kèm before/after cùng fixture và CLI results theo phạm vi.

## Definition of Done

Acceptance có kết quả và evidence, frontend typecheck/lint/test/build đạt, báo cáo cập nhật và commit được ghi theo AGENTS. Bàn giao cho Developer Review, điều kiện review ghi trong Sprint README.
