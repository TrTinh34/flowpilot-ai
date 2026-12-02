# Visual B · Core Workspace

**Sprint status** · READY_FOR_REVIEW · 3/3 tasks COMPLETED.

## 1. Executive Summary

Project Owner đã nghiệm thu Visual A và cấp quyền thực thi Visual B ngày 2026-12-03. VDR-04, VDR-05 và VDR-06 cải thiện hierarchy cho Dashboard, Projects, Kanban và Task Management. Kiến trúc, API contracts, auth, roles, database và các workflow MVP được bảo toàn. Kết quả gate và trạng thái sprint ở mục 15–20.

## 2. Tasks

| Task | Phạm vi | Development Report |
|---|---|---|
| VDR-04 | Dashboard, project progress và Audit Timeline | [VDR-04](VDR-04-dashboard-audit.md) |
| VDR-05 | Project Workspace, Kanban và sửa root overflow | [VDR-05](VDR-05-project-workspace-kanban.md) |
| VDR-06 | My Tasks, Project Tasks, Task Detail và collaboration | [VDR-06](VDR-06-task-management.md) |

## 3. Core Workspace

Dựa trên Design System Visual A và các công cụ Taste/UI/UX Pro Max, dùng một trục gutter, phân tầng bằng divider và inset, ưu tiên action có sẵn và giữ các semantic state. Voice và density phù hợp authenticated workspace. Skills được áp dụng ở bố cục, chart có text, keyboard alternatives và reduced motion. Output kiểu landing page nằm ngoài phạm vi. Tái sử dụng PageHeader, controls, badges, states và Pagination.

## 4. Dashboard

Workspace KPIs tạo một strip có metric typography. Project metrics dùng summary compact trong cùng Project Overview, tiếp theo là completion text, status và priority breakdown với label/count đọc được. Audit Timeline dùng hàng có action, actor và timestamp; quyền xem lấy từ contract hiện tại. Open board dẫn tới project đang chọn. My Tasks và Workspace projects dùng nhóm nội dung phẳng. API, pagination và demo guard giữ hành vi.

## 5. Project Workspace

Project list chuyển từ card grid sang rows. Tên, trạng thái và thao tác Tasks/Board có vị trí nhất quán. Toolbar có search và status filter, mobile stack và giữ trường hợp empty/empty search/error riêng. Project Settings dùng member list phẳng và edit panel riêng, giữ add/member/role và archive controls. API danh sách chưa có manager field, manager vẫn đọc ở Settings theo data hiện có.

## 6. Kanban Board

Lane có heading/count, drop target có viền focus và task đang kéo có trạng thái riêng. Card ưu tiên title dài, priority, assignee và metadata. Move select và reorder buttons giữ thao tác single-pointer hoặc keyboard. Board có vùng cuộn ngang keyboard-focusable và aria-busy khi lưu. Skeleton cuộn trong vùng riêng.

## 7. VDR-05 · Root Cause và Resolution

Root audit ở 360px sau move rồi resize ghi `documentElement.scrollWidth=870`, board client/scroll width `328/1088`. Nhãn `sr-only` cho move select là absolute, có `BODY` làm offset parent, x=869. Đặt containing block cục bộ tạm thời qua browser probe đưa root scroll width về 360; bỏ override đưa về 870. Grid rộng thuộc nội vùng board, còn nhãn absolute hoát khỏi clipping context vì containing block nằm ngoài vùng cuộn.

Đặt vị trí tương đối trên chính scroll region, giữ nhãn và semantics, giảm lane min-width để phù hợp mật độ mới. Không đổi global overflow và không cắt cột hay controls. Playwright đo theo `scrollWidth <= clientWidth + 1` với title có chuỗi dài liền ký tự. Sau reload, root delta bằng 0 ở tất cả 360, 390, 768, 1024, 1280, 1440, 1920. Ở 360 còn cuộn được nội vùng và đến được lane cuối. Events kéo‑thả native và bàn phím move đều chạy với quyền Member. Test giữ version conflict 409 recovery của UI.

## 8. Task Detail và Collaboration

Description dùng editor typography, tabs cùng trục với nội dung. Edit/subtasks dùng divider và khoảng cách thay card lồng. Properties nằm ở cạnh phải trên màn rộng và sau nội dung chính trên màn hẹp. Filters và rows dùng lại cho My Tasks và Project Tasks, title/assignee wrap. Comment composer và attachment list dùng grouping phẳng. Save, conflicts, mentions, file upload API và read-only guards giữ contract.

## 9. Ba giai đoạn visual

| View | Baseline | Visual A | Visual B |
|---|---|---|---|
| Dashboard 1440 | [Baseline](evidence/visual-baseline/dashboard-populated-1440.png) | [A](evidence/visual-a/dashboard-populated-1440.png) | [B](evidence/visual-b/dashboard-populated-1440.png) |
| Dashboard 360 | [Baseline](evidence/visual-baseline/dashboard-populated-360.png) | [A](evidence/visual-a/dashboard-populated-360.png) | [B](evidence/visual-b/dashboard-populated-360.png) |
| Projects 1440 | [Baseline](evidence/visual-baseline/projects-populated-1440.png) | [A](evidence/visual-a/projects-populated-1440.png) | [B](evidence/visual-b/projects-populated-1440.png) |
| Project Settings 360 | [Baseline](evidence/visual-baseline/project-settings-360.png) | [A](evidence/visual-a/project-settings-360.png) | [B](evidence/visual-b/project-settings-360.png) |
| Board 1440 | [Baseline](evidence/visual-baseline/board-1440.png) | [A](evidence/visual-a/board-1440.png) | [B](evidence/visual-b/board-1440.png) |
| Board 360 | [Baseline](evidence/visual-baseline/board-360.png) | [A](evidence/visual-a/board-360.png) | [B · Done lane](evidence/visual-b/board-done-360.png) |
| My Tasks 360 | [Baseline](evidence/visual-baseline/my-tasks-360.png) | [A](evidence/visual-a/my-tasks-360.png) | [B](evidence/visual-b/my-tasks-360.png) |
| Project Tasks 1440 | [Baseline](evidence/visual-baseline/project-tasks-1440.png) | [A](evidence/visual-a/project-tasks-1440.png) | [B](evidence/visual-b/project-tasks-1440.png) |
| Task Detail 1440 | [Baseline](evidence/visual-baseline/task-detail-1440.png) | [A](evidence/visual-a/task-detail-1440.png) | [B](evidence/visual-b/task-detail-1440.png) |
| Comments 1440 | [Baseline](evidence/visual-baseline/comments-1440.png) | [A](evidence/visual-a/comments-1440.png) | [B](evidence/visual-b/comments-1440.png) |
| Attachments 360 | [Baseline](evidence/visual-baseline/attachments-360.png) | [A](evidence/visual-a/attachments-360.png) | [B](evidence/visual-b/attachments-360.png) |

Visual B dùng fixture Playwright tương đương và thêm title dài để kiểm reflow. Board B có ảnh ở đầu lane sau reload và ảnh Done sau khi cuộn nội vùng. Tổng cộng 28 ảnh; ảnh edit form của Owner ở [Task Edit](evidence/visual-b/task-edit-1440.png). Tất cả ảnh được lưu ở `evidence/visual-b/`. 48 ảnh baseline và 57 ảnh Visual A được bảo toàn.

## 10. Modules

- `frontend/src/features/dashboard/components/`
- `frontend/src/features/project/components/`, `frontend/src/features/board/components/` và `frontend/src/pages/task/ProjectBoardPage.tsx`
- `frontend/src/features/task/components/` và `frontend/src/features/collaboration/components/`
- `frontend/tests/e2e/mvp-journey.spec.ts` giữ regression overflow, long title, DnD, keyboard, focus, resize và reload.

## 11. Functional Regression

| Check | Kết quả | Evidence |
|---|---|---|
| TypeScript, ESLint, production build | PASS | `npm --prefix frontend run typecheck`, `lint`, `build` exit 0. |
| Frontend Vitest | PASS | 17 files, 108 tests. Lượt chạy song song đầu timeout 3 test. Lượt chạy riêng với `--maxWorkers=2` đạt đầy đủ, giữ nguyên assertions và test timeout. |
| Playwright MVP và browser evidence flow | PASS | Chromium Owner/Member + PostgreSQL test. Create project và add member, generate-confirm AI, edit/assign task, DnD + keyboard move, reload, mention và realtime read, API metrics/audit. |
| Backend integration chọn lọc | PASS | 4 files, 5 tests PostgreSQL: project, task/board, dashboard/audit và attachment. Task API có concurrent board move trả 200/409. Attachment sử dụng test storage adapter và kiểm validation, isolation, signed download. |

## 12. Responsive và Accessibility

Playwright matrix với 11 view/state, mỗi view đo 7 viewport từ 360 tới 1920. Tất cả 77 phép đo có delta 0px. Keyboard kiểm move select, focus restore, tabs ArrowRight và clear filters. Reduced motion kiểm computed transition. Dark sample: [Dashboard](evidence/visual-b/dashboard-dark-1440.png) và [Board](evidence/visual-b/board-dark-1440.png). Contrast scope và zoom ghi ở G3.

## 13. Runtime Performance

Production preview với cùng local Chrome, backend/config, test DB workflow, 1440×960 và cache disabled. Owner có một workspace và project không có task. Mỗi variant có ba lượt cold Dashboard. CLS dùng max session window từ samples đến 450ms sau khi project ready.

| Chỉ số | Visual A · 3 lượt | Visual B · 3 lượt | Median A → B |
|---|---|---|---|
| Project ready (ms) | 948 / 956 / 948 | 957 / 977 / 937 | 948 → 957 |
| DOMContentLoaded (ms) | 91 / 97 / 105 | 105 / 113 / 86 | 97 → 105 |
| CLS sample | 0.252 / 0.157 / 0.252 | 0.257 / 0.241 / 0.276 | 0.252 → 0.257 |
| Collapse state visible (ms) | 15 / 22 / 14 | 17 / 12 / 17 | 15 → 17 |

Gzip kB trong build đo: entry JS 147.86 → 147.86, entry CSS 9.95 → 10.29, Dashboard 4.14 → 4.18, Projects 2.60 → 2.64, Board 3.62 → 3.69, Task Detail 6.00 → 5.99. Production build chuẩn Visual B CSS 10.14 kB gzip. Sample nhỏ không đủ kết luận regression hay cải thiện; cần repeat và trace CLS trước release theo [VDR-10](../../sprints/frontend-visual-redesign/visual-c/tasks/VDR-10.md).

## 14. Taste Skill

| Kiểm tra | Trạng thái | Giới hạn và phương pháp thay thế |
|---|---|---|
| Full gate, consistency/layout | BLOCKED | Visual A tái hiện Chrome CDP `Page.enable` timeout trước navigation. Chrome Playwright context đã có launch flags phù hợp cho local QA. Không lặp probe vì môi trường chưa đổi và không cần thay cấu hình hệ thống. Playwright cung cấp before/after, reflow, keyboard, drag và state evidence. |
| Baseline `shoot.mjs` runtime | FAIL | Probe trước đây trả timeout ở Chrome setup. Giữ nguyên lịch sử Visual A. |
| `shoot.mjs` / `perf.mjs` sau Visual B | NOT RUN | Cùng Chrome launch blocker. Screenshot và runtime dựa vào Playwright. Không có Taste-native screenshots hoặc reports. |
| Hero/section rhythm/marketing copy | NOT APPLICABLE | Workspace có density và workflows khác landing page. |
| Playwright alternative | PASS | Fixture Owner/Member, API thật và PostgreSQL test. |

## 15. Gates

| Gate | Trạng thái | Evidence |
|---|---|---|
| G1 Visual | PASS | Ảnh ba giai đoạn ở mục 9, 360/1440 và mẫu dark. |
| G2 Responsive | PASS | 77 phép đo browser 0px và regression Board trước/trong/sau move, resize, reload. Chrome native zoom 200% Dashboard và Board: DPR 2, root/client tương ứng 720/720. [Dashboard](evidence/visual-b/dashboard-chrome-zoom-200.png) · [Board](evidence/visual-b/board-chrome-zoom-200.png). |
| G3 Accessibility | PASS trong phạm vi Visual B | Keyboard move, focus restore, tab arrows, reduced motion. 10 cặp token mỗi theme: text tối thiểu 4.52:1 light và 7.36:1 dark, focus/control tối thiểu 4.53:1. Contrast ratio tính từ sRGB CSS token pairs. |
| G4 State/regression | PASS | CLI, Playwright và PostgreSQL integration ở mục 11. Browser upload với object store thật NOT RUN; API/storage behavior được kiểm bằng fixture test và browser render kiểm được tab Attachments. |
| G5 Runtime | PASS cho phép đo và disposition | Ba cold run mỗi variant. Startup CLS vẫn thuộc VDR-10. Không tuyên bố performance improvement. |
| G6 Evidence | PASS | Reports, acceptance, staged visual comparisons và working-tree diff. Project Owner yêu cầu bàn giao không commit. |

## 16. Acceptance

Xem checklist theo task ở mục 2. Board root overflow, long title và responsive persistence có test regression vĩnh viễn.

## 17. Remaining Issues

Taste gate BLOCKED. Native Chrome audit chạy qua Playwright. Project manager chỉ có trong payload liên quan settings. Browser upload với object store thật và forced Socket.IO reconnect NOT RUN; Visual B giữ storage và socket behavior. Regression API, RTL và live delivery đã được kiểm qua các ca tương ứng.

## 18. Technical Debt

Startup CLS và runtime tracing dài hơn vẫn thuộc VDR-10. Project manager không có trong payload list hiện tại nên không thêm request hoặc thay API chỉ để tạo cột thông tin.

## 19. DoD

VDR-04..06 có source changes, test evidence, visual comparisons, task reports và backlog traceability. Mandatory Visual B gates đạt theo phạm vi đã duyệt. Sprint ở trạng thái `READY_FOR_REVIEW` với 3/3 task hoàn thành kỹ thuật.

## 20. Readiness cho Visual C

Visual C chờ Project Owner review và phê duyệt riêng.
