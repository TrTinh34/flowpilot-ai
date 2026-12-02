# Frontend Visual Redesign · Visual Acceptance và Quality Gates

**Trạng thái** · APPROVED · 2026-12-03. Kết quả chạy baseline được ghi riêng tại [Planning Report](../../reports/frontend-redesign/visual-redesign-planning-report.md).

| Gate | Tiêu chí nghiệm thu | Evidence |
|---|---|---|
| G1 · Visual | Before/after cùng route, fixture, viewport, theme. Header/toolbar/content cùng gutter. Một primary action mỗi vùng thao tác, heading scale theo role, group bằng whitespace/divider, shadow theo elevation. | Screenshot 360 và 1440 cho mỗi route bị tác động. Thêm ảnh breakpoint hoặc state khi có layout riêng. Reviewer kiểm trực tiếp. |
| G2 · Responsive | 360, 390, 768, 1024, 1280, 1440, 1920, zoom 200%. `documentElement.scrollWidth <= innerWidth + 1`. Kanban chỉ scroll trong board, dialog có nội vùng scroll, chuỗi dài wrap, controls mobile đủ hit area theo Design System. | Browser metric cùng screenshot các ca reflow, ghi width, theme, retry và giới hạn. |
| G3 · Accessibility | Keyboard-only toàn flow. Tab order và focus visible, focus không bị che, trap/Escape/restore, text 4.5:1 và UI/focus 3:1 theo contract dự án, accessible name và state cho icon/semantic controls, reduced motion và text thay thế cho chart. | Log contrast pairs light/dark, keyboard steps, trạng thái zoom/motion, ảnh hoặc trace cho finding. |
| G4 · State/Regression | Loading, populated, empty, error và success theo tính năng, permission Owner/Member, mutation pending, stale/conflict, socket và AI confirm. Dùng API thật với test DB local. | Test matrix kèm fixture, Playwright journey và targeted RTL. `npm --prefix frontend run typecheck`, `lint`, `test`, `build`. Chạy backend regression nếu kỳ vọng behavior bị ảnh hưởng. |
| G5 · Performance | So production build gzip entry/CSS và route chunks. Đo browser cùng dữ liệu và cấu hình ở 3 cold runs, báo cáo median, CLS và thao tác chính. Mọi regression đo được có giải thích và disposition trước release. | Build output, browser trace/số liệu before/after. Baseline build không đại diện Core Web Vitals. |
| G6 · Release evidence | Mỗi task có screenshot hoặc trace, CLI kết quả, acceptance per criterion, blockers, report link và diff. Commit theo chỉ đạo Project Owner cho từng lần bàn giao. | Đối chiếu [Test Plan](../../08-Test-Plan.md), [AGENTS](../../../AGENTS.md), [Visual QA lịch sử](../../reports/frontend-redesign/REFINE-07-regression-visual-qa.md) và CI hiện có. |

## Taste Skill applicability

`shoot.mjs` có thể dùng cho URL public/local khi cần ảnh. Authenticated screens cần Playwright browser context với đăng nhập thật và fixture được dọn sau test. Taste scripts tạo profile riêng và workflows hiện có mượn session qua cookie/refresh. Sử dụng các nguyên tắc có thể đo độc lập như overflow, alignment, reduced motion, tải tài nguyên và keyboard. Full gate giả định hero, section rhythm, copy và metadata đặc trưng website. Ghi lại kết quả thử, disposition và phạm vi kiểm chứng. G1–G6 quyết định nghiệm thu của initiative.

## Quality Engineering và quy tắc evidence

`docs/quality/` chưa có tại thời điểm discovery. [Quality Engineering](../../sprints/quality-engineering/README.md) là kế hoạch đang chờ duyệt. G1–G6 dựa trên quy ước đang áp dụng và chờ Project Owner quyết định tiêu chí bổ sung. Báo cáo dùng `PASSED` cho check thực chạy thành công, `FAILED` cho lỗi quan sát, `NOT VERIFIED` cho trạng thái/chỉ tiêu chưa chạy. Ghi Chrome/runtime, role, viewport, fixture và lý do giới hạn. Screenshot chỉ chứa dữ liệu test và cần kiểm tra không lộ token/link mời trước khi lưu.

## Visual B · Gate evidence

[VDR-04..06](../../reports/frontend-redesign/visual-b-sprint-report.md) có kiểm chứng core routes, native drag, focus và local board scroll sau reload. So runtime production theo cùng fixture Visual A/B. Taste gate BLOCKED; Playwright là evidence phương án thay thế theo phạm vi.
