# FlowPilot AI — Frontend V2 Stitch Design Snapshot & Governance

## 1. Quyết định của Project Owner

Google Stitch (`projects/2173119911819084062` — **FlowPilot AI Workspace**, `DESIGN_V2`) là **Official Visual Source of Truth** cho quá trình xây dựng lại Frontend V2 (`frontend-v2/`). Không sử dụng giao diện V1 cũ làm định hướng thiết kế.

---

## 2. Cấu trúc Local Design Snapshot (Immutable)

Thư mục `docs/design/frontend-v2/stitch/` lưu trữ bản snapshot nguyên bản từ Official Stitch MCP (`https://stitch.googleapis.com/mcp`):

| Đường dẫn | Mô tả |
|---|---|
| [project-metadata.json](stitch/project-metadata.json) | Metadata gốc của Stitch project, timestamp import, known limitations |
| [screen-inventory.json](stitch/screen-inventory.json) | Danh sách 18 screens đã đối chiếu với `list_screens` |
| [resource-mapping.json](stitch/resource-mapping.json) | Ánh xạ giữa Stitch resource names, local HTML và screenshots |
| [checksums.json](stitch/checksums.json) | SHA-256 checksums cho Design System và 18 file HTML gốc |
| [design-system.md](stitch/design-system.md) | `designMd` gốc từ `assets/canvas_node_node_13644822330102625119` |
| [manifest.json](stitch/manifest.json) | `manifestJson` gốc chứa HTML sticker sheets cho 5 core components |
| [render-verification.json](stitch/render-verification.json) | Kết quả kiểm chứng render Playwright Chromium (overflow, fonts, console/network errors) |
| `stitch/screens/*.html` | 18 file HTML/CSS nguyên bản tải qua `download_file` (không chỉnh sửa) |
| `stitch/screenshots/*.png` | 18 ảnh chụp **browser-rendered reference screenshots** tại `1280×1024` (16 desktop) và `390×884` (2 mobile) |

> **Phân biệt nguồn ảnh tham chiếu:** Các file trong `stitch/screenshots/` là **browser-rendered screenshots từ Stitch HTML** (do `list_screens`/`get_screen` trả về `screenshot: {}`), **không phải** original server-side Stitch screenshots và **không phải** production Frontend screenshots.

---

## 3. Design Authority Hierarchy

Khi triển khai Frontend V2, thứ tự ưu tiên bắt buộc:

1. **Approved Stitch Screens** (`stitch/screens/*.html` & `stitch/screenshots/*.png`)
2. **Official Stitch Design System** ([design-system.md](stitch/design-system.md) & [manifest.json](stitch/manifest.json))
3. **Original Stitch HTML/CSS** (layout structure, spacing, token roles)
4. **Approved Supplementary Visual References** (khi được Project Owner duyệt cho các state/route còn thiếu)
5. **Supporting Implementation Skills** (`stitch-react-components`, `shadcn-ui`, `design-md`, `stitch-manage-design-system`, `ui-ux-pro-max`, `design-taste-frontend`)

Các supporting skills **chỉ hỗ trợ implementation quality** (accessibility, keyboard focus, TypeScript structure, responsive behavior), **tuyệt đối không** dùng để đổi palette, đổi typography, đổi layout shell, thêm decorative elements, hoặc khôi phục visual identity V1.

---

## 4. Xung đột Governance / Steering Files cần xử lý (Đề xuất)

Qua kiểm tra tài liệu hiện có, các file sau chứa quy tắc thiết kế V1 xung đột với Stitch Design System:

| File | Quy tắc V1 xung đột | Quy tắc Stitch V2 chính thức | Đề xuất xử lý |
|---|---|---|---|
| `.kiro/steering/ui-design-system.md` | Tham chiếu `docs/design/frontend/design-system.md`, font `Inter` + `JetBrains Mono`, sidebar `224/64px`, radius `6/10/12px` | Tham chiếu `docs/design/frontend-v2/stitch/design-system.md`, font `Space Grotesk` + `Instrument Sans` + `Space Mono`, **Top Command Bar** shell, Deep Forest Teal `#00433D` + Warm Terracotta `#A73918` trên Alabaster `#FBF9F6`, radius `8/12/16px` | Đánh dấu phạm vi V1 (`frontend/`) và bổ sung trỏ sang `docs/design/frontend-v2/` cho `frontend-v2/` khi PO phê duyệt |
| `.kiro/steering/frontend-architecture.md` | Mục Design Tokens ghi `--primary: #6366F1`, `--secondary: #8B5CF6`, `--accent: #A78BFA` | Light primary `#00433D`, secondary `#A73918`, semantic status Emerald/Amber/Crimson | Cập nhật mục Design Tokens theo Stitch hoặc tách rõ V1 vs V2 |
| `AGENTS.md` | Mục Frontend bắt buộc đọc `docs/design/frontend/design-system.md`, `component-inventory.md`, `screen-specifications.md` | Với `frontend-v2/`, SSOT là `docs/design/frontend-v2/stitch/design-system.md` và `coverage-audit.md` | Giữ nguyên quy tắc cho `frontend/` V1; bổ sung section cho `frontend-v2/` khi khởi tạo `V2-S1` |
| `.kiro/steering/product-context.md` | Trạng thái sprint cũ (Sprint 04–08) | Sprint 01–11 đã `COMPLETED` theo [Sprint Index](../../sprints/README.md) | Đồng bộ trạng thái hiện tại sau khi PO duyệt |

---

## 5. Tài liệu liên quan

- [Functional & Design Coverage Audit](coverage-audit.md)
- [Frontend V2 Architecture Strategy](architecture-strategy.md)
- [Frontend V2 Initiative & Sprints](../../sprints/frontend-v2/README.md)
