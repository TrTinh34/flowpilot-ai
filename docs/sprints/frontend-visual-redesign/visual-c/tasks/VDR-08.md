# VDR-08 · Workspace, Notifications, Profile, Auth và Recovery

| Field | Value |
|---|---|
| Task ID | VDR-08 |
| Sprint | Visual C |
| Status | PROPOSED |
| Dependencies | VDR-02, VDR-03 |
| Objective | Workspace, Notifications, Profile, Auth và Recovery theo visual direction đã duyệt |

## Scope và affected modules

frontend/src/features/workspace, frontend/src/features/notification, frontend/src/features/auth, frontend/src/pages/{workspace,notification,settings,auth,errors}

Chuẩn hóa members/invite, notification row, profile, auth forms và recovery views.

## Implementation requirements

Tuân thủ [Design Proposal](../../../../design/frontend/visual-redesign-proposal.md) và [Screen Specs](../../../../design/frontend/visual-redesign-screen-specifications.md). Dùng shared primitives và semantic tokens. Giữ router, API, state, quyền và workflow tại entry points hiện hành. Các thay đổi ngoài scope cần quyết định của Project Owner.

## Acceptance criteria

- Invite hợp lệ/hết hạn, Owner/Member, realtime read, profile read-only, login/register/404 giữ behavior; focus và field feedback đúng.
- Đạt G1–G4 phù hợp scope; đánh giá G5 nếu thay đổi file hoặc tương tác ảnh hưởng bundle/tải/CLS.

## Validation strategy và evidence

Áp dụng [G1–G6](../../../../design/frontend/visual-redesign-validation.md). Evidence riêng gồm ảnh từng route, role/route matrix và state evidence. Kèm before/after cùng fixture và CLI results theo phạm vi.

## Definition of Done

Acceptance có kết quả và evidence, frontend typecheck/lint/test/build đạt, báo cáo cập nhật và commit được ghi theo AGENTS. Bàn giao cho Developer Review, điều kiện review ghi trong Sprint README.
