# FlowPilot AI · Frontend Visual Redesign Planning Report

## 1. Thông tin initiative

- **ID** · VDR-PLANNING
- **Ngày** · 2026-12-03
- **Trạng thái** · APPROVED 2026-12-03 · [Execution Visual A](visual-a-sprint-report.md)
- **Bằng chứng** · Review source, historical reports, Chromium local với PostgreSQL test, screenshot 360/1440.
- **Deliverables** · [Visual Direction & Design System Evolution](../../design/frontend/visual-redesign-proposal.md), [Screen Specs](../../design/frontend/visual-redesign-screen-specifications.md), [Gap Analysis](../../sprints/frontend-visual-redesign/gap-analysis.md), [Roadmap, Sprint Plans, Tasks và Risks](../../sprints/frontend-visual-redesign/README.md), [Visual Acceptance và Quality Gates](../../design/frontend/visual-redesign-validation.md).

## 2. Tóm tắt audit

Baseline V2 có màu Indigo nhận diện, gutters ổn định, focus ring thấy được và labels/status đọc được. Visual hierarchy chưa phản ánh thứ tự công việc. Dashboard lặp hai hàng KPI có cùng treatment, project list dùng grid cards theo mặc định, Task Detail có nhiều bề mặt lồng nhau, AI Planner cho step rail, brief và draft editor cùng trọng lượng. Mẫu Member có action chuyển cột Kanban dễ nhận ra; phép đo đã phát hiện nguy cơ overflow document khi resize trang board đang mở.

Root causes chính nằm ở composition cấp feature. `PageHeader` và semantic tokens đã có, nhưng dashboard và project có nhiều bề mặt tự xác định theo chức năng; còn thiếu specification chung cho KPI strip, toolbar/row, trạng thái rỗng trong section và panel elevation. Mật độ ở desktop phụ thuộc cách mỗi feature compose. Trên mobile, cần xác nhận cùng thứ tự đọc, focus không bị header che và scroll chỉ thuộc vùng dữ liệu.

Đã kiểm kê source frontend và đối chiếu entry points, route guards, layouts, shared primitives, tokens và feature modules với Kiro, Screen Specs, Sprint 06–08 và báo cáo có liên quan. Regression anchors theo [Release E2E](../08-release/REL-02-playwright-e2e.md), [Dashboard/Audit](../06-notifications-dashboard/DASH-03-dashboard-audit-frontend.md) và [AI Planner Integration](../frontend/AI-05-ai-planner-integration.md).

## 3. Audit theo màn

Evidence trỏ tới ảnh baseline. Hai kích cỡ 360 và 1440 trong cùng thư mục. Đánh giá visual là nhận định thiết kế theo fixture test; kiểm chứng behavior ghi ở mục 5.

| Route / surface | Nhận định | Evidence |
|---|---|---|
| Shell / Dashboard chứa sidebar và top bar | Desktop có workspace switch, active marker, nav theo nhóm và breadcrumb. Context bị lặp giữa breadcrumb và page subtitle. Giữ grouping, làm rõ active route/deep project context và compact breakpoint. | [Shell Desktop](evidence/visual-baseline/dashboard-populated-1440.png) · [Shell Mobile](evidence/visual-baseline/dashboard-populated-360.png) |
| Login | Split Indigo có nhận diện và form có visible labels, focus ring. Khoảng trống giữa logo và form lớn ở desktop. Mobile ưu tiên form. | [Login 1440](evidence/visual-baseline/login-1440.png) · [Login 360](evidence/visual-baseline/login-360.png) |
| Register | Cùng auth system; form nhiều field cần spacing và vùng feedback ổn định. Registration success qua E2E. | [Register](evidence/visual-baseline/register-360.png) |
| Dashboard | Hai hàng KPI dùng cùng emphasis. Chart có số và status text; audit bắt đầu dưới các nhóm metrics. Empty và populated khác nhau rõ ràng. | [Populated](evidence/visual-baseline/dashboard-populated-1440.png) · [Empty](evidence/visual-baseline/dashboard-empty-1440.png) |
| Workspace Settings | Vai trò đọc rõ, phần switch/workspaces và workspace identity xuất hiện cạnh member actions. Các nút đổi quyền, transfer và remove có trọng lượng gần nhau. | [Workspace](evidence/visual-baseline/workspaces-1440.png) · [Create Dialog](evidence/visual-baseline/workspace-dialog-360.png) |
| Invite | Hợp lệ được accept trong E2E. Link thiếu token hiển thị error focus và đường quay lại rõ. | [Hợp lệ](evidence/visual-baseline/invite-360.png) · [Thiếu token](evidence/visual-baseline/invite-invalid-360.png) |
| Projects | Grid card cho project duy nhất có chrome nhiều so với metadata. Search/status cùng toolbar, row list sẽ thuận tiện so sánh nhiều dự án. | [Projects](evidence/visual-baseline/projects-populated-1440.png) |
| Project Settings | Mobile hiển thị members, form thêm member rồi details, đẩy edit xuống thấp. Controls và status rõ, cần phân cấp theo nhóm. | [Settings](evidence/visual-baseline/project-settings-360.png) |
| Project Tasks | Filters và command row hoạt động, nhiều điều hướng và thao tác dùng chung vùng header. | [Project Tasks](evidence/visual-baseline/project-tasks-1440.png) |
| My Tasks | Filter card và task card có mức chrome tương đương; mobile vẫn giữ đủ labels/status. | [My Tasks](evidence/visual-baseline/my-tasks-360.png) |
| Kanban | Lane count, status và move control đọc được. Mobile thấy một phần cột cạnh cột hiện tại; cần phân biệt scroll board và scroll document. | [Board 360](evidence/visual-baseline/board-360.png) · [Board 1440](evidence/visual-baseline/board-1440.png) |
| Task Detail / Collaboration | Title/status và side metadata đọc nhanh. Empty subtasks nằm trong panel có viền lồng; Comments và Attachments dùng tab riêng, nên chia đúng mức content. | [Detail](evidence/visual-baseline/task-detail-1440.png) · [Comments](evidence/visual-baseline/comments-1440.png) · [Attachments](evidence/visual-baseline/attachments-360.png) |
| AI Planner | Có step indicator và trạng thái active. Brief vẫn chiếm cột riêng khi đang review; task editor cần hierarchy theo task và thông tin sẽ commit. | [Loading](evidence/visual-baseline/planner-start-360.png) · [Review](evidence/visual-baseline/planner-review-1440.png) |
| Notifications | Bell cập nhật unread và hiện event thật trong E2E. Feed và popover nên dùng cùng row anatomy. | [Bell](evidence/visual-baseline/notification-popover-360.png) · [Feed](evidence/visual-baseline/notifications-1440.png) |
| Profile | Màn read-only. Danh tính và đích settings cần hai mức nhấn rõ; không thêm form edit. | [Profile](evidence/visual-baseline/profile-1440.png) |
| Redirect và recovery | Guest từ `/` đến login, wildcard render 404. Forbidden riêng được kiểm tra ở mức source. | [Redirect](evidence/visual-baseline/guest-redirect-360.png) · [404](evidence/visual-baseline/not-found-360.png) |

## 4. Phạm vi thay đổi tài liệu và quyết định

| Nhóm | Thay đổi |
|---|---|
| `docs/design/frontend/visual-redesign-*.md` | Tài liệu đề xuất direction, token delta, screen specs và gates. |
| `docs/sprints/frontend-visual-redesign/` | Initiative, gap analysis, 3 Sprint Backlog dự kiến và 10 task specs. |
| `docs/reports/frontend-redesign/` | Planning report và baseline evidence. |
| Product, Sprint và Reports indexes | Link initiative chờ duyệt. |

Đề xuất giữ Indigo, Inter/JetBrains Mono, semantic states và radius tokens. Thay card lồng bằng layout theo heading/divider, bổ sung dark contrast và component role. Định hình AI Planner thành chuỗi project context, brief, processing, review và confirm có số lượng. Cách làm này thêm quy tắc trình bày trong scope hiện hữu. Đề xuất ở trạng thái chờ duyệt, V2 vẫn là baseline thực thi.

## 5. Kiểm chứng

| Check | Kết quả | Evidence hoặc giới hạn |
|---|---|---|
| Skill identity và nghiên cứu | PASSED | `design-taste-frontend` v2.5.1, `ui-ux-pro-max`; chạy design-system, UX domain và React stack. Node v24.21.0. |
| Typecheck, lint và Vitest | PASSED | `npm --prefix frontend run typecheck`, `npm --prefix frontend run lint`, `npm --prefix frontend run test`: 108/108 tests trong 17 test files. |
| Production build | PASSED | `npm --prefix frontend run build`; 2610 modules, entry JS 473.00 kB / gzip 147.74 kB, CSS 47.48 kB / gzip 9.60 kB. Đây là build baseline. |
| Existing MVP E2E | PASSED | `frontend/tests/e2e/mvp-journey.spec.ts`; Owner/Member auth, invite, project, AI review/confirm, assign/move/mention, realtime/read, Dashboard metrics/audit; real HTTP và PostgreSQL test. AI provider test deterministic theo config; frontend mock API tắt. |
| Visual route capture | PASSED | 48 ảnh tại 360×960 và 1440×960 cho 24 view/state, bao phủ 16 route patterns trong router. Notification feed có session đăng nhập và mention thực, overflow matrix riêng đạt. Các state nâng cao được ghi ở các hàng dưới. |
| Responsive overflow baseline | FAILED | Matrix 360, 390, 768, 1024, 1280, 1440, 1920. Lượt đầu phát hiện Board +510/+480/+110/+94/+0/+0/+0 px; tái hiện lượt hai sau khi click heading để bỏ focus ở move control. 360px: document/body/board client = 870/360/328px, board scroll width 1088px. 1024px: document/body/board client = 1118/1024/736px. Chưa xác định DOM node làm tăng scrollWidth; thêm ca này vào VDR-05. |
| Keyboard / state | PARTIAL | Tab đầu Login focus input với focus ring; invite thiếu token focus error; thao tác chọn cột qua native select đã chạy. Full keyboard matrix, zoom 200%, dark contrast và reduced motion chưa xác minh. |
| Taste screenshot | FAILED | `shoot.mjs` trên URL Login loopback trả timeout, không có ảnh từ Taste. Ảnh đính kèm do Playwright chụp. |
| Taste full gate | GATE: ERROR | Target loopback `/dashboard` với fresh profile. Copy không có main/section/h1 để lint, consistency không duyệt được 1440/390 và layout checker timeout. Gate không chạy theo authenticated context. |
| Runtime performance và toàn bộ state matrix | NOT VERIFIED | Chưa có cold-run/CLS, loading/error đủ cho mọi feature, upload backend hoặc full role/permissions matrix. G5 và state gates là việc kiểm chứng per task. |

Record tái lập: chạy Playwright config của repo với PostgreSQL test local. Dùng journey Owner/Member để tạo fixture, chụp sau khi heading hoặc đối tượng cần review hiện đúng, resize 7 chiều rộng và đo root scroll width. Với Notifications mở feed từ link trong bell và chờ mention xuất hiện. Hai lỗi trong script capture thử nghiệm nằm sau các bước đã thu bằng chứng: một lượt chờ realtime bell không thấy event khi còn nhiều test server cùng dùng test DB; lượt feed đã chụp và đo xong nhưng locator Mark all read trùng giữa popover và feed. Kết quả hai script này chỉ dùng làm evidence từng bước. Regression MVP sử dụng test chuẩn riêng.

## 6. Acceptance cho planning

| Phạm vi | Trạng thái |
|---|---|
| Skill research, visual direction, token proposal | PASSED |
| Code, route và browser baseline | PASSED cho inventory và route capture; baseline có finding Kanban và giới hạn kiểm chứng theo mục 5. |
| Screen specs, gap analysis, 3 sprint plans, 10 task specs, acceptance/validation/traceability | PASSED |
| Project Owner phê duyệt delta và mở Visual A | APPROVED 2026-12-03 |

## 7. Blockers, risks và việc còn mở

Taste gate phụ thuộc bộ kiểm tra site marketing và fresh browser session. Dùng Playwright context cho protected routes, G1–G6 cho nghiệm thu, và theo dõi Board overflow trước khi nhận VDR-05. QE Framework vẫn chờ duyệt và thư mục `docs/quality/` chưa tồn tại. Review toàn bộ validation matrix trước rollout các thay đổi chung vì tokens/panels tác động nhiều màn.

## 8. Ghi chú cho Project Owner

Ưu tiên Visual A (tokens, shared UI, shell) → Visual B (Dashboard, Projects, Board, Tasks) → Visual C (AI và các màn còn lại, QA). So sánh baseline với tiêu chí trong screen specs và duyệt hướng, token delta, gates, scope đồng thời. Sprint lịch sử giữ nguyên trạng thái đã nghiệm thu.

## 9. Mốc tiếp theo

Baseline planning kết thúc trước khi sửa source. Project Owner đã duyệt Visual A ngày 2026-12-03. Visual B/C chờ review Visual A.
