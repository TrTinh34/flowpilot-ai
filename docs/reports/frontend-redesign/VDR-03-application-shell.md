# VDR-03 · Application Shell và Navigation

- Ngày triển khai · 2026-12-03
- Sprint · Visual A
- COMPLETED · acceptance evidence · [Visual A Sprint Report](visual-a-sprint-report.md)
- Task Spec · [VDR-03](../../sprints/frontend-visual-redesign/visual-a/tasks/VDR-03.md)

## Thay đổi và bằng chứng

- Sidebar mới dùng surface inset và semantic selected tone. Project context và active shortcut có treatment riêng. Topbar/drawer dùng hit areas và breadcrumb giữ label trong DOM.
- Chromium xác minh keyboard switch workspace, nav aria-current, skip, drawer Tab trap/Escape/restore và reduced motion.
- [Expanded](evidence/visual-a/dashboard-populated-1440.png) · [Collapsed](evidence/visual-a/shell-collapsed-1440.png) · [Drawer](evidence/visual-a/shell-drawer-360.png).

## Acceptance criteria

| Tiêu chí | Kết quả | Evidence |
|---|---|---|
| Workspace, current route và skip | PASS | Chromium keyboard switch → Projects, aria-current Dashboard và focus main. |
| Desktop rail/mobile drawer keyboard | PASS | Ảnh expanded/collapsed/drawer, keyboard trap/Escape/restore, reduced motion. |
| 360–1920px và behavior parity | PASS | Visual matrix + MVP regression; Board finding không tăng. |

## Regression và handoff

Kết quả CLI, runtime, visual gates và giới hạn ghi trong [Sprint Report](visual-a-sprint-report.md). Project Owner review tại ranh giới Visual A.
