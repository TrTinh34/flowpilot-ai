# Frontend Visual Redesign · Visual Direction & Design System Evolution

**Trạng thái** · APPROVED · 2026-12-03  
**Phạm vi** · Ứng dụng hiện có, ưu tiên authenticated workspace.  
**Baseline** · [Design System V2](design-system.md), [Component Inventory](component-inventory.md), [Screen Specs](screen-specifications.md).

## Visual Direction · Modern Premium SaaS + AI Productivity Workspace

FlowPilot có giọng điệu điềm tĩnh, chính xác và hướng đến hành động. Dùng Indigo cho thao tác chính và active navigation, chữ đậm để chỉ thứ tự đọc, semantic colors để đọc nhanh trạng thái. Brand hiện diện qua logo, workspace switcher và điểm nhấn có chủ đích trên luồng AI. Dùng tính nhất quán list/board, navigation theo ngữ cảnh và grouping sidebar làm nguyên tắc tham chiếu. Compose theo workflow và primitives của FlowPilot. [Linear Board](https://linear.app/docs/board-layout) · [Vercel Dashboard](https://vercel.com/changelog/dashboard-navigation-redesign-rollout) · [Notion Sidebar](https://www.notion.com/help/navigate-with-the-sidebar)

**UI/UX Pro Max.** Đã chạy `--design-system` với density 7/10, motion 2/10, `--domain ux` cho focus/drag alternative và `--stack react` cho focus restoration và semantic HTML. Dùng density desktop, contrast, focus management và drag alternative từ kết quả. Các gợi ý hero conversion, glassmorphism, palette blue/orange, Plus Jakarta Sans và scroll reveal thuộc output tham khảo, ngoài hướng workspace đề xuất.

**Taste Skill.** Vận dụng cùng mép nội dung, một hệ spacing/type, copy mô tả đúng hành động, UI thật, hover/press nhẹ, kiểm tra overflow và reduced motion. Workspace có bố cục theo công việc, chiều cao theo nội dung và nav bền vững. Hero, full-screen storytelling, shaders, loops và palette dealer nằm ngoài scope.

## Token và component proposal

| Quyết định | Quy tắc đề xuất | Lý do và tác động |
|---|---|---|
| Preserve | Inter cho UI, JetBrains Mono cho mã/ID, tabular numerals cho KPI, ngày, số. Lucide 16px inline, 20px cho navigation, accessible name cho icon-only buttons. | Giữ nhận diện và tránh dependency/font request mới. |
| Preserve | Indigo brand; action Indigo V2 light `#4F46E5`; Violet AI text light `#6D28D9` dùng riêng khu vực AI. Semantic status/priority giữ text + icon. | Màu thương hiệu, trạng thái và AI có vai trò tách biệt. |
| Improve | Light canvas `#F8FAFC`, surface `#FFFFFF`, inset `#F1F5F9`. Dark canvas `#09090B`, surface `#18181B`, inset `#111113`. Thử dark primary fill `#A5B4FC` với ink `#111827`, dark muted text `#A1A1AA`. | Tăng khả năng đọc ở metadata/CTA. Đo tất cả cặp text/surface theo state trước khi chuyển thành token chính thức. |
| Improve | Page 28/36 semibold, section 18/26 semibold, row 14/20 medium, body 14/20, long-form editor 15/24, metadata 12/16. Chỉ KPI chính dùng 28/32 với tabular numbers. | Phân cấp dựa trên công việc, giữ tên task và dữ liệu quét nhanh. |
| Extend | Grid 4px với 4/8/12/16/24/32/48, gutter 16/24/32 theo V2; header/toolbar/body dùng cùng grid. Workspace-wide cho board/list, constrained cho form/reading. Control 32/36/40 desktop, mục tiêu touch 44px. | Tránh từng feature tự chọn edges và mật độ. |
| Replace | Mặc định nhóm bằng heading và divider; panel có viền 1px khi có đối tượng độc lập; elevation dành cho popover/drawer/dialog. Giữ radius 6/8/12 theo vai trò và trạng thái focus 2px. | Giảm lồng card, làm rõ nhóm thao tác và thứ tự đọc. |
| Extend | Chuẩn hóa page header, toolbar/filter row, data row, empty/error/loading và overlay specs. Tách pending/success/error từ cùng placement để tránh layout shift. | Render bằng shared UI hiện có và contract của từng feature. |
| Extend | Chart bắt đầu bằng KPI có đơn vị, label trực tiếp, axis nhẹ, legend có text. Status mapping dùng token. Có summary đọc được bằng text, tooltip hỗ trợ keyboard nếu interactive. | Dữ liệu dự án dễ đọc khi màu hoặc pointer không khả dụng. |
| Extend | AI nhận biết project context trước generate; processing có status text; review dùng thứ bậc task/subtask; confirm chỉ rõ số task sẽ tạo; retry giữ input theo workflow hiện tại. | Giúp người dùng hiểu tác động trước bước xác nhận. |
| Deprecate | Bỏ dần nested general-purpose cards, local radius/color overrides, decorative motion trong data views và trạng thái chỉ có màu. | Tập trung attention vào row, action và feedback. |

Motion feedback 120–150ms cho hover/press/focus, tối đa 200ms cho overlay có chuyển cảnh. Reduced motion đưa UI về trạng thái cuối ngay. Light/dark dùng cùng semantic roles và cùng cấu trúc. Giữ hành vi chọn theme hiện hành nếu có, theme toggle mới ngoài phạm vi.

## Approval và Single Source of Truth

Project Owner đã duyệt ngày 2026-12-03. VDR-01 đồng bộ bản approved tại `docs/design/frontend/design-system.md`, dùng `frontend/src/styles/index.css` làm nguồn thực thi với Tailwind v4, cập nhật inventory, screen specs và Kiro steering có liên quan. Cặp màu/state và layout mẫu được đo trên Dashboard, Board và AI Planner trước khi mở rộng qua các màn. Giữ API thật, auth guard, layering và business behavior theo [Frontend Architecture](../../../.kiro/steering/frontend-architecture.md).
