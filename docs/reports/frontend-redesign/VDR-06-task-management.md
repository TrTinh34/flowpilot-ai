# VDR-06 · Task Management và Collaboration

- Sprint · Visual B · COMPLETED · 2026-12-03.
- Task · [VDR-06](../../sprints/frontend-visual-redesign/visual-b/tasks/VDR-06.md).
- Modules · `features/task/components/`, `features/collaboration/components/`.

| Acceptance | Kết quả | Evidence |
|---|---|---|
| My Tasks và Project Tasks cùng toolbar/rows | PASS | [My Tasks 360](evidence/visual-b/my-tasks-360.png) · [Project Tasks 1440](evidence/visual-b/project-tasks-1440.png). |
| Detail hierarchy, long titles, keyboard | PASS | 0px delta trong viewport matrix, native tab ArrowRight, Edit và property group giữ semantics. [Detail 360](evidence/visual-b/task-detail-360.png) · [Detail 1440](evidence/visual-b/task-detail-1440.png). |
| CRUD/edit, mention và attachment contract | Xem sprint gate | Playwright gán và lưu task, bình luận mention và notification. Vitest có task create/conflict, upload success/error, retry và download. [Comments](evidence/visual-b/comments-1440.png) · [Attachments](evidence/visual-b/attachments-360.png). |

Gates, scenario chưa chạy và runtime đọc tại [Sprint Report](visual-b-sprint-report.md).
