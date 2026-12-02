# VDR-05 · Project Workspace và Kanban

- Sprint · Visual B · COMPLETED · 2026-12-03.
- Task · [VDR-05](../../sprints/frontend-visual-redesign/visual-b/tasks/VDR-05.md).
- Modules · `features/project/components/`, `features/board/components/`, `pages/task/ProjectBoardPage.tsx`, `tests/e2e/mvp-journey.spec.ts`.

| Acceptance | Kết quả | Evidence |
|---|---|---|
| Project row, filter và Settings hierarchy | PASS | Create/add member với browser/API thật. RTL edit/permissions. Browser search no-match/clear. [Projects](evidence/visual-b/projects-populated-1440.png) · [Settings](evidence/visual-b/project-settings-360.png). |
| Xác định và sửa Kanban overflow | PASS | 360px probe 870 → 360 khi chứa absolute label cục bộ. Relative scroll region chứa nhãn, skeleton có vùng scroll, lane cuối truy cập được. Delta 0px ở 7 viewport sau move, resize và reload. |
| DnD, keyboard, focus, conflict | PASS | Chromium kéo task thật sang In review, End chuyển sang Done, kiểm focus và persistence. RTL gửi version mới sau HTTP 409. [Board](evidence/visual-b/board-1440.png). |

Root cause, số đo và test boundaries ở [Sprint Report](visual-b-sprint-report.md). API list không có manager, nên row giữ title/status/Tasks/Board. Không đổi request/permissions. Realtime reconnect riêng ngoài tác động sửa markup.
