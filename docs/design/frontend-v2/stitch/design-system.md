---
name: "FlowPilot AI — Design System"
description: "Warm, editorial, precision-crafted design system for FlowPilot AI's AI-powered project management and team collaboration workspace."
---

## Overview

FlowPilot AI is an AI-powered project management and team collaboration web application built for clarity, momentum, and low-friction planning. Rather than mimicking dark, dense developer dashboards, FlowPilot AI pairs a warm alabaster paper canvas with deep forest teal authority and terracotta energy. The visual language feels like an architectural studio desk: calm tonal layering, crisp geometric typography, and generous breathing room around high-leverage decisions—especially when turning natural-language briefs into structured project plans.

## Colors

The palette anchors on **Deep Forest Teal** (`#00433D` / `#0F5C54`) for primary actions, active workspace context, and AI planning confidence, paired with **Warm Terracotta** (`#A73918` / `#FE7952`) for high-priority alerts, overdue indicators, and focal highlights. Surfaces step cleanly across warm alabaster tones (`#FBF9F6` to `#E4E2DF`) so hierarchy emerges from surface warmth rather than heavy borders.

- **Primary:** Deep Forest Teal (`#00433D` in light mode) communicates focus, reliability, and intelligent structure.
- **Secondary:** Warm Terracotta (`#A73918` in light mode) draws immediate attention to urgent priorities and key moments without harsh neon saturation.
- **Semantic Status:** Emerald (`#1B6B46`) for completed/on-track states, Amber (`#9A5B00`) for in-review/attention states, and Crimson (`#BA1A1A`) for overdue/error states.

```yaml
colors:
  success: "#1B6B46"
  on-success: "#FFFFFF"
  success-container: "#D3F4E2"
  on-success-container: "#0B3B24"
  warning: "#9A5B00"
  on-warning: "#FFFFFF"
  warning-container: "#FFE8C2"
  on-warning-container: "#4D2C00"
  light:
    primary: "#00433D"
    on-primary: "#FFFFFF"
    primary-container: "#0F5C54"
    on-primary-container: "#8FD2C7"
    secondary: "#A73918"
    on-secondary: "#FFFFFF"
    secondary-container: "#FE7952"
    on-secondary-container: "#6C1900"
    tertiary: "#5E2D1A"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#7A432E"
    on-tertiary-container: "#FFB398"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FBF9F6"
    on-background: "#1B1C1A"
    surface: "#FBF9F6"
    surface-dim: "#DBDAD7"
    surface-bright: "#FBF9F6"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F5F3F0"
    surface-container: "#EFEEEB"
    surface-container-high: "#EAE8E5"
    surface-container-highest: "#E4E2DF"
    on-surface: "#1B1C1A"
    surface-variant: "#DBE5E2"
    on-surface-variant: "#3F4947"
    outline: "#6F7977"
    outline-variant: "#BEC9C6"
    inverse-surface: "#30312F"
    inverse-on-surface: "#F2F0ED"
    inverse-primary: "#90D3C8"
  dark:
    primary: "#90D3C8"
    on-primary: "#003732"
    primary-container: "#0F5C54"
    on-primary-container: "#8FD2C7"
    secondary: "#FFB5A0"
    on-secondary: "#601500"
    secondary-container: "#8A2403"
    on-secondary-container: "#FFA085"
    tertiary: "#FFB59A"
    on-tertiary: "#512310"
    tertiary-container: "#7A432E"
    on-tertiary-container: "#FFB398"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#131412"
    on-background: "#E4E2DF"
    surface: "#131412"
    surface-dim: "#131412"
    surface-bright: "#393938"
    surface-container-lowest: "#0E0E0D"
    surface-container-low: "#1B1C1A"
    surface-container: "#1F201E"
    surface-container-high: "#2A2A28"
    surface-container-highest: "#343533"
    on-surface: "#E4E2DF"
    surface-variant: "#3F4947"
    on-surface-variant: "#BEC9C6"
    outline: "#899390"
    outline-variant: "#3F4947"
    inverse-surface: "#E4E2DF"
    inverse-on-surface: "#30312F"
    inverse-primary: "#226960"
```

## Typography

FlowPilot AI pairs **Space Grotesk** for display and section headlines with **Instrument Sans** for crisp, legible UI and body copy, and **Space Mono** for task IDs, timestamps, and tabular metrics. All numeric figures, progress percentages, and dates use `tabular-nums`.

```yaml
typography:
  display-lg:
    fontFamily: "Space Grotesk"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 46px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Space Grotesk"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Space Grotesk"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.4px
  headline-md:
    fontFamily: "Space Grotesk"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.25px
  headline-sm:
    fontFamily: "Space Grotesk"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.15px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 23px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-sm:
    fontFamily: "Space Mono"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop screens (`1280px`+) use a **Top Command Bar** shell (workspace switcher, primary navigation destinations, global search, AI Planner CTA, notifications, and profile) paired with a contextual project sub-bar when inside a project. Content sits in a fluid `max-w-[1440px]` workspace grid with `24px` page margins and `16px`–`24px` gutters. A strict `4px` base unit (`8px` primary rhythm) governs all spacing. On tablet (`768px`) and mobile (`390px`), multi-column bento grids collapse to single-column stacks, Kanban columns become horizontally scrollable or tabbed by status, and primary navigation moves to a compact top bar + bottom sheet drawer.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 40px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy relies on **tonal surface layering** (`surface` → `surface-container-low` → `surface-container-lowest`) and **whisper-quiet hairline borders** (`outline-variant` at low visual weight) rather than heavy drop shadows. Interactive overlays—such as the Task Inspector drawer, dropdown menus, and confirmation dialogs—use subtle ambient shadows (`0 8px 24px -4px rgba(27, 28, 26, 0.08)`) to float cleanly above the alabaster workspace.

## Shapes

Soft tactile rounds create an approachable yet precise feel: `8px` default for buttons and inputs, `16px` for primary cards and bento modules, `12px` for Kanban task cards and nested containers, and `9999px` pill geometry for status chips, priority badges, and user avatars.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, purposeful, and understated. Hover and focus transitions resolve in `100ms` so controls feel immediate; drawers and modal surfaces decelerate smoothly over `220ms`; nothing loops purely for decoration. Respect `prefers-reduced-motion` and animate only `transform`, `opacity`, and color properties.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Direct, clear, and collaborative—like a sharp senior product lead. Avoid marketing buzzwords ("Reimagine", "Seamlessly", "Elevate").
- **Capitalisation:** Sentence case for all headings, labels, buttons, and navigation items; title case only for proper nouns (workspace names, project names, and "AI Planner").
- **Terminology:** Use consistent domain terms: *Workspace*, *Project*, *Task*, *Subtask*, *Status* (`To Do`, `In Progress`, `In Review`, `Done`), *Priority* (`Urgent`, `High`, `Medium`, `Low`), and *AI Planner*.
- **Button & action labels:** Verb-first outcomes (`Generate Plan`, `Confirm 12 Tasks`, `Create Task`, `Move to In Review`).
- **Numbers & dates:** Use `tabular-nums` everywhere. Dates use `Dec 4` or `Dec 4, 2026`; relative times use `2h ago`, `Just now`.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
