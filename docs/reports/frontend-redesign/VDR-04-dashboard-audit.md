# VDR-04 · Dashboard và Audit Timeline

- Sprint · Visual B · COMPLETED · 2026-12-03.
- Task · [VDR-04](../../sprints/frontend-visual-redesign/visual-b/tasks/VDR-04.md).
- Modules · `features/dashboard/components/` (DashboardView, StatCard, ProjectOverview, ProjectMetricsChart, AuditLogTable).

| Acceptance | Kết quả | Evidence |
|---|---|---|
| Một KPI strip và project overview secondary | PASS | [A](evidence/visual-a/dashboard-populated-1440.png) · [B](evidence/visual-b/dashboard-populated-1440.png). |
| Metrics, permission, empty/error và chart text | PASS | Dashboard Vitest API adapter có project selection, audit paging, 403/role và retry. Playwright PostgreSQL kiểm 100% completed và audit events qua API thật. [Empty](evidence/visual-b/dashboard-empty-360.png). |
| Mobile order, dark và runtime | Xem sprint gate | 7 viewport overflow 0 px, dark visual sample, production before/after. [Sprint Report](visual-b-sprint-report.md). |

Dùng workspace KPI set có sẵn. Project metrics có summary nhỏ với completed rate và breakdown semantic. Audit rows giữ actor, timestamp, action và task link. Open board trỏ đến route hiện hành. Demo guard giữ hành vi.
