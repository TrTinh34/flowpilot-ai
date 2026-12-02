# VDR-01 · Visual Foundation và Design Tokens

- Ngày triển khai · 2026-12-03
- Sprint · Visual A
- COMPLETED · acceptance evidence · [Visual A Sprint Report](visual-a-sprint-report.md)
- Task Spec · [VDR-01](../../sprints/frontend-visual-redesign/visual-a/tasks/VDR-01.md)

## Thay đổi và bằng chứng

- CSS SSOT bổ sung light sidebar/selected tones và dark primary/ink/hover/active. Text hierarchy 28/36, 18/26, 14/20. Gutter 16/24/32 giữ theo V2.
- [Dashboard](evidence/visual-a/dashboard-populated-1440.png), [Board](evidence/visual-a/board-1440.png), [AI Planner](evidence/visual-a/planner-review-1440.png) và [Dark sample](evidence/visual-a/dashboard-dark-1440.png).
- Nguồn token và quyết định đồng bộ trong [Design System](../../design/frontend/design-system.md). Thay quy tắc default shadows và V2 token values trong active spec.

## Contrast matrix

CSS literal/alias resolve theo sRGB từ stylesheet. Hàng control/focus dùng ngưỡng 3:1; các cặp text dùng 4.5:1.

| Token pair | Min | Light | Dark |
|---|---:|---:|---:|
| foreground / surface | 4.5:1 | 17.85 | 16.97 |
| foreground-secondary / background | 4.5:1 | 7.24 | 7.76 |
| foreground-muted / surface-secondary | 4.5:1 | 5.76 | 7.36 |
| action-foreground / action-primary | 4.5:1 | 6.29 | 8.90 |
| action-foreground / action-primary-hover | 4.5:1 | 7.90 | 11.89 |
| action-foreground / action-primary-active | 4.5:1 | 9.93 | 5.95 |
| nav-selected-foreground / nav-selected | 4.5:1 | 8.32 | 9.76 |
| ai-text / ai-bg | 4.5:1 | 6.48 | 8.66 |
| control-border / surface | 3:1 | 4.76 | 4.53 |
| focus-ring / background | 3:1 | 6.01 | 9.98 |
| success-text / color-success-bg | 4.5:1 | 6.49 | 10.62 |
| warning-text / color-warning-bg | 4.5:1 | 6.37 | 12.64 |
| color-error-text / color-error-bg | 4.5:1 | 5.30 | 10.08 |
| info-text / color-info-bg | 4.5:1 | 5.49 | 9.68 |
| priority-high-text / priority-high-bg | 4.5:1 | 4.52 | 10.59 |
| destructive-foreground / destructive | 4.5:1 | 6.47 | 5.84 |

## Acceptance criteria

| Tiêu chí | Kết quả | Evidence |
|---|---|---|
| Token source, light/dark và superseded rules | PASS | Design System, CSS tokens và 32 contrast results ở trên. |
| Dashboard/Board/Planner và responsive | PASS | Ảnh 360/1440 và 7 viewport. Kanban overflow giữ baseline. |
| Runtime và bundle delta | PASS | So production build và ba cold runs mỗi bản trong Sprint Report. |

## Regression và handoff

Kết quả CLI, runtime, visual gates và giới hạn ghi trong [Sprint Report](visual-a-sprint-report.md). Project Owner review tại ranh giới Visual A.
