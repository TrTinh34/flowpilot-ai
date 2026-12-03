---
inclusion: auto
name: ui-design-system
description: FlowPilot AI professional workspace tokens, component conventions and accessibility
---

# UI Design System · FlowPilot AI

## 1. Frontend V1 (`frontend/` — Legacy)
Nguồn chuẩn cho `frontend/` là [Design System](../../docs/design/frontend/design-system.md), [Screen Specifications](../../docs/design/frontend/screen-specifications.md), và `frontend/src/styles/index.css`.

- Dùng teal action, neutral canvas và semantic tokens cho status/priority. Theme của App Shell và drawer phải nhất quán giữa routes.
- Dùng shared page header, toolbar, panels và record rows cho data workspaces. Giữ `border-border` / `border-input`, controls radius 6px, surfaces 10px, overlays 12px.
- Inter cho UI, JetBrains Mono cho code/ID, tabular numerals cho count/time. Gutter 16/24/32px, sidebar 224/64px, topbar 56px.

## 2. Frontend V2 (`frontend-v2/` — Stitch Official Visual Source of Truth, `DEC-V2-005`)
Nguồn chuẩn cho `frontend-v2/` là [Stitch Design System](../../docs/design/frontend-v2/stitch/design-system.md), [Manifest](../../docs/design/frontend-v2/stitch/manifest.json), và [Visual References](../../docs/design/frontend-v2/README.md).

- **Colors:** Deep Forest Teal (`#00433D` / `#0F5C54`) primary, Warm Terracotta (`#A73918` / `#FE7952`) secondary, Warm Alabaster surfaces (`#FBF9F6`..`#E4E2DF`), semantic Emerald/Amber/Crimson.
- **Typography:** `Space Grotesk` (display/headlines), `Instrument Sans` (UI/body), `Space Mono` (task IDs/timestamps/metrics), `tabular-nums`.
- **Layout:** Top Command Bar shell + contextual project sub-bar (`max-w-[1440px]`), radius `8px` default / `12px` Kanban cards / `16px` bento cards.
- **Shared Standards:** Giữ chức năng auth guard, keyboard focus, form validation, state thực, kiểm `360–1920px`, contrast WCAG AA và `prefers-reduced-motion`.
- **Skills:** Chỉ dùng `stitch-react-components`, `shadcn-ui`, `ui-ux-pro-max`, `design-taste-frontend` cho implementation quality; không tự ý đổi palette/typography/layout của Stitch.
