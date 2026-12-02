# FlowPilot AI · Premium Dashboard Prototype

**Trạng thái** · SUPERSEDED theo phản hồi Project Owner · 2026-12-03  
**Phạm vi** · Dashboard và App Shell trên route Dashboard. Local `http://localhost:5173/dashboard` sau đăng nhập.

## Visual và implementation

Cân nhắc hướng studio sáng, accent gradient trên canvas hiện tại và hướng ink với một signature object. Chọn ink/lavender vì tạo bản sắc rõ ở lần mở Dashboard mà vẫn giữ canvas dữ liệu light/dark. Taste Skill định hướng một pointer effect, typography có thứ bậc, nội dung thật và frame tĩnh. UI/UX Pro Max hỗ trợ contrast, semantic text và interaction density.

Dashboard đưa AI Planner vào primary action, giữ My Tasks, Projects, KPI, project selector, metric breakdown và audit. Bento layout dùng Project Overview làm vùng rộng, task/project queues ở vùng phụ. Completion ring lấy tỷ lệ và số task từ API, hiển thị text song song với hình. KPI strip và project panel giữ chỗ trong lúc workspaces hoặc metrics tải. Giá trị chưa có dùng dấu gạch và status cho ô cần thiết. App Shell dùng ink sidebar và active state trên Dashboard. Drawer giữ navigation và focus. Official Design System và Visual C tiếp tục theo phê duyệt hiện có.

Planning Orb dùng CSS perspective, sphere lighting và ba orbit planes. Chuột desktop đặt hai rotation variables. Touch/reduced motion dùng frame tĩnh, không cần WebGL. Entrance 520ms chạy một lần, pointer settling 380ms. Không có render loop, WebGL context, dependency hoặc asset mạng mới. Vite tải CSS và orb cùng Dashboard route chunk.

## Source delta

Snapshot đầu phiên có 34 file frontend sửa từ Visual A/B và 0 file frontend untracked. Prototype chạm năm file từ tập đó, sửa một test trước đó sạch và thêm hai file. SHA-256 của các file source đã có khác baseline đúng năm nơi. Các file khác ngoài phạm vi được đối chiếu với snapshot ban đầu.

| Hành động | File |
|---|---|
| Add | `frontend/src/features/dashboard/components/PlanningOrb.tsx` |
| Add | `frontend/src/features/dashboard/components/dashboard-experience.css` |
| Modify | `frontend/src/features/dashboard/components/DashboardView.tsx`, `ProjectOverview.tsx`, `ProjectMetricsChart.tsx`, `StatCard.tsx` |
| Modify | `frontend/src/layouts/AppShellLayout.tsx` |
| Modify | `frontend/tests/integration/dashboard.test.tsx` |

## Evidence

| View | Visual B | Prototype |
|---|---|---|
| Desktop 1440 · light | [Before](evidence/visual-b/dashboard-populated-1440.png) | [After](evidence/premium-prototype/dashboard-light-1440.png) |
| Mobile 360 · light | [Before](evidence/visual-b/dashboard-populated-360.png) | [After](evidence/premium-prototype/dashboard-light-360.png) |
| Desktop 1440 · dark | [Before](evidence/visual-b/dashboard-dark-1440.png) | [After](evidence/premium-prototype/dashboard-dark-1440.png) |
| Mobile 360 · dark | — | [After](evidence/premium-prototype/dashboard-dark-360.png) |
| Pointer / Drawer | — | [Orb](evidence/premium-prototype/orb-pointer-1440.png) · [Drawer](evidence/premium-prototype/dashboard-drawer-360.png) |

Cùng Playwright fixture pattern của Visual B. Ảnh Orb ghi frame sau hover; browser assertion xác nhận transform thay đổi và prefers-reduced-motion giữ frame tĩnh. Chrome thực tải dữ liệu Owner/Member qua API + test DB. Local frontend 5173 trả module prototype HTTP 200, backend health 3000 trả HTTP 200.

## Validation và budget

- Chrome/Playwright · 360, 390, 768, 1024, 1280, 1440 và 1920 px. Kiểm document overflow, workspace drawer, Escape và focus return, skip link, Planner link, orb pointer transform và reduced motion.
- Native Chrome 200% · DPR 2, viewport/document client width 720/720 px. [Ảnh zoom](evidence/premium-prototype/dashboard-chrome-zoom-200.png).
- Contrast sRGB trên các nền đại diện · hero body 7,37:1, workspace 6,42:1, CTA 13,55:1, nav 9,99:1, active nav 10,17:1, focus 9,03:1.
- Gói gzip · entry JS 147,86 → 147,92 kB, entry CSS 10,14 → 10,19 kB. Dashboard JS 4,18 → 4,83 kB và CSS theo route thêm 1,76 kB. Nằm trong budget prototype là thêm tối đa 1 kB cho entry JS và 6 kB cho JS/CSS của route Dashboard.

Production preview đo Visual B và prototype với cùng Chrome, 1440×960, local test DB và cache disabled. Mỗi variant tải trực tiếp Dashboard ba lần với một workspace và một project. Project ready chờ Project Overview và project từ API. CLS là max session window lấy tới 450ms sau ready.

| Chỉ số | Visual B · 3 lượt | Prototype · 3 lượt | Median |
|---|---|---|---|
| Project ready (ms) | 962 / 975 / 958 | 972 / 989 / 956 | 962 → 972 |
| DOMContentLoaded (ms) | 97 / 104 / 113 | 101 / 111 / 99 | 104 → 101 |
| CLS sample | 0,285 / 0,120 / 0,250 | 0,009 / 0,009 / 0,009 | 0,250 → 0,009 |

Lượt prototype đầu có CLS 0,366 median. Sau khi giữ kích thước dòng workspace/KPI và giữ project column trong lúc tải, đã đo lại. Đây là sample local, chưa đại diện field performance.

CLI prototype không được dùng làm nghiệm thu cho hướng mới. Xem [Professional Workspace Redesign](professional-workspace-redesign.md).

Taste standalone gate **BLOCKED** do Chrome CDP `Page.enable` timeout đã tái hiện ở Visual A trước khi điều hướng. Visual prototype dùng Playwright thay thế. Low-end hardware thực và field Core Web Vitals **NOT RUN**. CLS tiếp tục được theo dõi tại [VDR-10](../../sprints/frontend-visual-redesign/visual-c/tasks/VDR-10.md). Chờ Project Owner review prototype trước khi mở rộng sang AI Planner hoặc các màn hình khác.
