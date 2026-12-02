# Design System · FlowPilot AI

**Hướng hiện hành** · Professional Project Management Workspace.

**Nguồn token thực thi** · `frontend/src/styles/index.css`. Component primitives ở `frontend/src/components/ui` và `frontend/src/components/common`. [Screen Specifications](screen-specifications.md) · [Bằng chứng triển khai](../../reports/frontend-redesign/jira-inspired-workspace-rebuild.md).

## Color và surfaces

| Vai trò | Token | Light | Dark |
|---|---|---|---|
| Canvas | `--background` | #F7F8FC | #131524 |
| Panel / card | `--surface` | #FFFFFF | #1B1E31 |
| Secondary surface | `--surface-secondary` | #EFF1F8 | #171A2C |
| Sidebar, cả desktop và drawer | `--sidebar-bg` | #F1F3FA | #171A2C |
| Border | `--border` | #DCE1ED | #363C55 |
| Text | `--foreground` | #171C33 | #EEF0FF |
| Secondary text | `--foreground-secondary` | #414A65 | #BCC3DF |
| Primary action | `--action-primary` | #4338CA | #A8ADFF |
| Primary action label | `--action-foreground` | #FFFFFF | #111827 |
| Active navigation | `--nav-selected` | #E2E3FB | #2C305C |
| Active navigation label | `--nav-selected-foreground` | #312E81 | #CED0FF |

Dùng token semantic cho success, warning, error, info, task status và priority. Giữ icon và label text cùng màu. Avatar và brand mark lấy action token; theme được kế thừa toàn ứng dụng và cả overlay portal.

## Layout và typography

- **App Shell** · topbar 56px, sidebar 208px, rail 64px. Dưới 1024px dùng drawer. Giữ tertiary context qua breadcrumbs và workspace switcher. Main scroll độc lập. Board có vùng cuộn ngang riêng.
- **Page** · `workspace-page` đặt gutter 16/24/32px và giới hạn 105rem. Dùng `--workspace-page-max` cho các form/reading routes hẹp. `workspace-page-header` chia heading và actions khỏi nội dung bằng divider.
- **Data workspaces** · `workspace-panel` cho vùng nội dung độc lập, `workspace-toolbar` cho controls hoặc summary, `record-list` cho hàng dữ liệu, `workspace-column-labels` cho nhãn cột. Nhóm bằng divider và spacing. Bảng task dùng native table với heading cột và vùng cuộn ngang có thể focus. Project workspace dùng shared identity header và navigation bằng route links.
- **Type** · Inter 14/20 UI, title 28/36, section 18/26, metadata 12/16, editor 15/24, metric 28/32. JetBrains Mono cho mã/ID. Tabular numerals cho count và thời gian.
- **Radius** · 6px controls, 10px panels/cards/lanes và 12px overlays. Surface thường dùng viền 1px. Shadow dùng khi cần phân biệt overlay với content.

## States, motion và accessibility

- Controls default 36px, compact 32px, comfortable 40px. Touch hit area tối thiểu 44px theo target của dự án. Người dùng phải nhận biết focus, disabled, invalid, busy và active.
- Dùng shared primitives cho Button/Input/Select/Textarea/Tabs/Dialog, badges, status feedback và pagination. Icon-only actions cần accessible name. Empty state có nội dung/next step theo trạng thái thật.
- Hover/press và dialog/drawer entrance dùng motion ngắn 160ms. Không phát animation liên tục. Tôn trọng `prefers-reduced-motion`, Enter/Escape, focus trap và restore.
- Giữ thứ tự DOM hợp lý ở mobile và 200% zoom. Text contrast tối thiểu 4,5:1 và controls/focus 3:1. Chart luôn có label và giá trị dạng text. Kiểm document overflow 360–1920px và Kanban cuộn nội vùng.

Lịch sử Indigo/Visual A và layout Visual B giữ trong [Visual A](../../reports/frontend-redesign/visual-a-sprint-report.md) và [Visual B](../../reports/frontend-redesign/visual-b-sprint-report.md).

### Tùy chọn giao diện

Nút Dark mode nằm ở topbar của workspace và cạnh logo trên màn hình đăng nhập, đăng ký. Ứng dụng tự theo giao diện hệ điều hành đến lần đầu người dùng chọn chế độ. Lựa chọn được lưu theo trình duyệt và đồng bộ giữa các tab. Class dark trên html áp dụng token cho cả nội dung trang và overlay portal.
