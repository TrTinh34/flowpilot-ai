# VDR-02 · Shared UI Components và States

- Ngày triển khai · 2026-12-03
- Sprint · Visual A
- COMPLETED · acceptance evidence · [Visual A Sprint Report](visual-a-sprint-report.md)
- Task Spec · [VDR-02](../../sprints/frontend-visual-redesign/visual-a/tasks/VDR-02.md)

## Thay đổi và bằng chứng

- Shared Button, Input, Select, Textarea, Tabs, Badge và Card làm rõ semantic states. PageHeader có divider và wrap; compact EmptyState dùng inset.
- Controlled Dialog capture opener và trả focus sau Escape. Chromium xác minh autofocus, trap, Escape, focus restore trên Create Workspace. [Before](evidence/visual-baseline/workspace-dialog-360.png) · [After](evidence/visual-a/workspace-dialog-360.png).
- Loading giữ role/status; error dùng semantic token hiện có. [Invite error](evidence/visual-a/invite-invalid-360.png) · [Form validation](evidence/visual-a/login-validation-360.png).

## Acceptance criteria

| Tiêu chí | Kết quả | Evidence |
|---|---|---|
| Dialog autofocus, trap, Escape và return focus | PASS | Browser Create Workspace Dialog. |
| Pending/error/empty và style UX | PASS | 108 Vitest có auth pending và shared loading/error/retry, thêm browser ảnh lỗi form/invite. |
| Responsive shared primitives | PASS | 360–1920, native zoom sample, touch Login fields + submit 44px. |

## Regression và handoff

Kết quả CLI, runtime, visual gates và giới hạn ghi trong [Sprint Report](visual-a-sprint-report.md). Project Owner review tại ranh giới Visual A.
