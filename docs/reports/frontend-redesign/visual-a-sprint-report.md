# Visual A · Foundation & Shell

**Sprint status** · READY_FOR_REVIEW · 3/3 tasks COMPLETED.

## 1. Executive Summary

Project Owner duyệt Visual A ngày 2026-12-03. Phạm vi gồm VDR-01, VDR-02, VDR-03. Nền Indigo và workflow hiện có được giữ. Shell phân biệt vùng navigation với canvas, dùng một active marker, tăng hit area trên mobile. PageHeader có trục chung cho heading và actions. Compact empty state bỏ viền lồng; dialog có ranh giới heading/form và trả focus cho opener ở controlled mode.

## 2. Tasks và acceptance

| Task | Phạm vi và acceptance | Báo cáo |
|---|---|---|
| VDR-01 | CSS token SSOT, cặp contrast light/dark, Dashboard/Board/Planner sample, typography và motion. | [VDR-01](VDR-01-visual-foundation.md) |
| VDR-02 | Shared primitives, PageHeader, empty/error feedback, responsive wrapping, dialog focus/Escape. | [VDR-02](VDR-02-shared-ui.md) |
| VDR-03 | Shell expanded/collapsed/drawer, workspace switch, active navigation, skip link và focus restoration. | [VDR-03](VDR-03-application-shell.md) |

## 3. Design System và SSOT

[Design System](../../design/frontend/design-system.md) ghi Visual A là delta đã duyệt. [Component Inventory](../../design/frontend/component-inventory.md), [Screen Specs](../../design/frontend/screen-specifications.md) và [Kiro steering](../../../.kiro/steering/ui-design-system.md) dẫn tới cùng contract. Bảng REFINE-04 ghi baseline lịch sử. Dark action chuyển sang Indigo sáng với ink tối; visual cues và surface roles ở CSS có biến riêng cho selected nav. Radius và Indigo brand tiếp tục dùng token hiện có.

## 4. Shared Component Improvements

Button dùng feedback hover/pressed rõ và bề mặt phẳng. Input/Select/Textarea dùng focus/invalid/disabled semantic states. Tabs có state border thay light shadow. Card và compact EmptyState giảm elevation và border lồng. Shared PageHeader dùng divider và title wrap. Dialog giữ accessible name, trap keyboard, cuộn nội vùng và restore focus về opener khi không có Radix trigger. Visual A đồng bộ contract toolbar/data row; bố cục riêng từng feature nằm trong Visual B/C.

## 5. Application Shell

Sidebar dùng surface riêng, label nhóm rõ, selected row vẫn nhận biết khi hover. Khi project shortcut là current, Projects vẫn mang semantics context và shortcut có active marker riêng. Mobile tăng hit area ở nav, workspace trigger và topbar. Breadcrumb giữ title đầy đủ ở DOM. Skip link đưa focus tới main. Shell giữ route, API, authorization, socket và workspace selection.

## 6. Before/after

Ảnh cùng viewport và state tương đương với fixture E2E local. Ảnh cũ được giữ tại `evidence/visual-baseline/`.

| View | Before | After | Khác biệt |
|---|---|---|---|
| Dashboard 1440 | [Before](evidence/visual-baseline/dashboard-populated-1440.png) | [After](evidence/visual-a/dashboard-populated-1440.png) | Sidebar inset, heading/action có divider riêng và trục/khoảng cách rõ hơn. |
| Empty dashboard 1440 | [Before](evidence/visual-baseline/dashboard-empty-1440.png) | [After](evidence/visual-a/dashboard-empty-1440.png) | Empty panels phẳng thay viền lồng, trạng thái không có workspace đọc nhanh. |
| Workspace dialog 360 | [Before](evidence/visual-baseline/workspace-dialog-360.png) | [After](evidence/visual-a/workspace-dialog-360.png) | Header/dismiss rõ hơn, field có focus ring, scroll trong dialog khi cần. |
| Kanban 360 | [Before](evidence/visual-baseline/board-360.png) | [After](evidence/visual-a/board-360.png) | Topbar và page header nhất quán. Ca overflow đo lại ở mục 9. |
| AI draft 1440 | [Before](evidence/visual-baseline/planner-review-1440.png) | [After](evidence/visual-a/planner-review-1440.png) | Page Header tách context khỏi draft; action phẳng và fields dùng states chung. |
| Shell mobile/desktop | [Drawer baseline Sprint 06](evidence/redesign-04/after-drawer-390.png) | [Drawer 360](evidence/visual-a/shell-drawer-360.png) · [Collapsed 1440](evidence/visual-a/shell-collapsed-1440.png) | Hit areas và context navigation. Drawer baseline khác chiều rộng. |

## 7. Files và modules

- `frontend/src/styles/index.css`, shared controls trong `frontend/src/components/ui/`.
- `frontend/src/components/common/{PageHeader,EmptyState,FormErrorBanner}.tsx`.
- `frontend/src/layouts/AppShellLayout.tsx`, workspace switcher, notification trigger.
- Design và sprint docs, reports/indexes và `evidence/visual-a/`.

## 8. Functional regression

- `npm --prefix frontend run typecheck`, `lint`, `test`, `build` theo kết quả cuối ở mục 11.
- Playwright `mvp-journey.spec.ts` chạy trên API thật, PostgreSQL test và AI provider test tích hợp sẵn. Kiểm auth, invite, project/members, AI generate/confirm, move/mention, notification read và dashboard audit.
- Lượt audit mở rộng chạy mỗi route/state để thu evidence. Lần chạy chung hai test trong một worker thu xong UI checks nhưng báo lỗi cleanup `Called end on pool more than once`. Lượt audit riêng sau đó chạy thành công và trả đầy đủ screenshot, viewport metrics và keyboard checks.

## 9. Responsive và accessibility

- Desktop/mobile matrix 360, 390, 768, 1024, 1280, 1440, 1920. Board sau chuyển task sang Done giữ cùng kết quả baseline, độ lệch document +510/+480/+110/+94/0/0/0 px. Các view khác đã đo có 0 px.
- Browser checks gồm keyboard workspace select, current route, skip link, drawer và dialog trap/Escape/restore, reduced motion và mẫu zoom.
- [Contrast matrix](VDR-01-visual-foundation.md) đo 16 cặp token mỗi theme. [Dark sample](evidence/visual-a/dashboard-dark-1440.png) dùng class theme được áp bằng browser test.

## 10. Taste Skill Gate Investigation

| Check | State | Evidence / applicability |
|---|---|---|
| `shoot.mjs` baseline | FAIL | Chạy URL Login loopback bị timeout. Probe có cùng Chrome args trên blank fixture nhận `DevToolsActivePort`, HTTP discovery, WebSocket, `Target.createTarget` và `Target.attachToTarget`, rồi timeout tại `Page.enable`. Lỗi xuất hiện trước app navigation. |
| Chrome setup contrast probe | PASS | Chrome 158 và cùng CDP sequence với launch flag `--no-sandbox` đã dùng trong Playwright config hiện có vượt `Page.enable`, `Runtime.enable`, điều hướng Login và trả screenshot. Chỉ dùng để cô lập nguyên nhân ở môi trường launch renderer/CDP, chưa xác định cơ chế OS thấp hơn. |
| Full Taste gate trên protected FlowPilot | BLOCKED | Lượt baseline trả `GATE: ERROR`, consistency và layout không đi hết, copy thiếu DOM để lint. Probe xác định một lỗi trước navigation. Sau khi browser hoạt động, fresh profile vẫn cần auth và site checks yêu cầu home/hero sections riêng. |
| Full Taste gate và perf.mjs sau implementation | NOT RUN | Skill runtime còn BLOCKED theo probe. Dữ liệu performance lấy từ production build và Playwright ở mục 11. |
| Hero, storytelling, shader, palette dealer | NOT APPLICABLE | Target là workspace dựa trên data. Adapt equal edges, semantic type/state, reduced motion, responsive overflow và visual inspection. |
| Playwright alternative | PASS | Browser profile từ config repo, login thật trên test DB, cùng route và fixture before/after; kiểm responsive, focus, states như G1–G4. |

Taste kit không chỉnh sửa. Full gate không được báo PASS. Dùng UI/UX Pro Max ở design-system/domain UX/stack React và Taste layout/motion references để kiểm alignment, density, focus và interaction.

## 11. Quality Gates

| Gate | Kết quả | Evidence và giới hạn |
|---|---|---|
| G1 · Visual | PASS | 57 ảnh after, gồm ảnh tương ứng với cả 48 baseline và các mẫu bổ sung. Review trực tiếp Dashboard, Board, Planner, Projects, Dialog, Auth, Shell expanded/collapsed/drawer và dark sample. |
| G2 · Responsive | PASS trong phạm vi Visual A | 7 viewport 360–1920, 0px overflow ngoài finding Kanban đã biết và không tăng. Chrome native zoom 200% cho Dashboard dùng browser setting, DPR 2, innerWidth/root width 720/720. Coarse pointer Login 360 có Input/Password/Submit 44px. [Native zoom](evidence/visual-a/dashboard-chrome-zoom-200.png). |
| G3 · Accessibility | PASS trong phạm vi Visual A | Panel CTA/nav/focus/semantic color pairs × hai theme. Dialog và drawer keyboard trap, Escape, focus restore. Workspace switch keyboard, skip-to-main, selected route và reduced motion đã kiểm. Dark visual sample dùng CSS theme hiện có. |
| G4 · State và regression | PASS | Typecheck, ESLint, build, 17 Vitest files / 108 tests và Playwright MVP. Browser capture có empty, populated, client form error, invalid invite, overlay, notifications và draft; Vitest có pending sign-in/disabled và shared loading/error/retry. |
| G5 · Performance | PASS cho việc đo và disposition | Production before/after cùng test DB, Chrome, 1440×960, cold cache và fixture workflow. Bảng bên dưới. Sprint không chứng nhận production field CWV. |
| G6 · Evidence | PASS | Per-task report, sprint report, screenshots, route/fixture evidence, thiết kế SSOT và index. Project Owner yêu cầu bàn giao không commit. |

### Production runtime

Fixture Owner có một workspace và một project chưa có task. Playwright disable cache bằng CDP, tải trực tiếp Dashboard ba lần mỗi bản, chờ dữ liệu project và đo collapse keyboard tới khi xuất hiện trạng thái Expand. CLS dùng max session window từ các layout-shift entries đến 450ms sau project ready. Các số mô tả local cold load.

| Chỉ số | Before 3 lượt | After 3 lượt | Median before → after |
|---|---|---|---|
| Project ready (ms) | 966 / 946 / 929 | 963 / 972 / 961 | 946 → 963 |
| DOMContentLoaded (ms) | 105 / 91 / 90 | 106 / 108 / 96 | 91 → 106 |
| CLS sampled | 0.127 / 0.263 / 0.279 | 0.179 / 0.266 / 0.070 | 0.263 → 0.179 |
| Collapse state visible (ms) | 17 / 13 / 34 | 16 / 16 / 16 | 17 → 16 |
| Entry JS gzip (kB) | 147.73 | 147.86 | +0.13 |
| Entry CSS gzip (kB) | 9.59 | 10.07 | +0.48 |

Production build chuẩn sau khi dọn sandbox test cho JS 147.86 kB gzip và CSS 9.95 kB gzip. So với build ở planning, route gzip Dashboard 4.15 → 4.14 kB, Board 3.63 → 3.62 kB, Planner 4.26 → 4.25 kB. Bảng trên ghi bundle của hai build dùng cho thử nghiệm runtime. Ready và DOMContentLoaded median tăng 17ms và 15ms trong ba mẫu. Chưa đủ bằng chứng gán chênh lệch nhỏ này cho một thay đổi cụ thể. CLS median giảm nhưng vài lần tải vẫn dịch chuyển đáng kể. Giữ theo dõi startup layout shift và repeat production performance review ở VDR-10 trước release. Lượt rehearsal chạy toàn bộ MVP rồi reload liên tục gặp một response 429. Hai lượt đo cuối dùng fixture hẹp hơn, đều đạt độc lập và không thay rate limiter.

## 12. Remaining Issues, Technical Debt và DoD

- Board overflow được giữ trong [VDR-05](../../sprints/frontend-visual-redesign/visual-b/tasks/VDR-05.md). CSS của feature Kanban chưa sửa.
- Full marketing gate ngoài tiêu chí nghiệm thu workspace. QE Framework đang chờ duyệt theo Sprint Quality Engineering. Runtime/scope exclusions ghi ở mục 11.
- Project Owner yêu cầu không commit. Thực hiện theo phê duyệt phiên này và bàn giao diff/report thay cho commit.
- Visual B/C chờ Project Owner review sprint này.

## 13. Readiness cho Visual B

Ba task đạt acceptance trong phạm vi đã duyệt. Sprint ở trạng thái `READY_FOR_REVIEW`, 3/3 task hoàn thành kỹ thuật. Project Owner cần nghiệm thu trước khi đóng Sprint Visual A hoặc cho phép Visual B. VDR-05 giữ finding Board và VDR-10 giữ runtime follow-up.

## Project Owner Acceptance · 2026-12-03

Project Owner nghiệm thu VDR-01..03 sau đối chiếu G1–G6 và chấp nhận đóng Visual A. Visual B được mở theo phê duyệt riêng. Board overflow và startup performance giữ traceability. [Visual B Report](visual-b-sprint-report.md).
