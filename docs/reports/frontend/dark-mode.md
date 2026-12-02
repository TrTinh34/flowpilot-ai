# Dark mode · FlowPilot AI

- Triển khai ngày 2026-12-03 theo yêu cầu trực tiếp. Dùng các dark token hiện có và cập nhật theme-color của trình duyệt theo lựa chọn.
- ThemeToggle hiện ở AppShell và AuthLayout. Theme theo hệ điều hành trước khi có lựa chọn riêng. Preference được lưu ở localStorage, đồng bộ qua storage event và vẫn có thể dùng trong tab hiện tại khi trình duyệt chặn lưu.
- ThreeUI Predictive Arc dùng theme đang áp dụng. Các route và overlay kế thừa token từ html.
- Kiểm chứng tự động gồm thao tác bàn phím, lưu lựa chọn, thay đổi từ tab khác, storage bị chặn, theo hệ điều hành và giữ theme khi reload, đăng nhập và đăng xuất.

Build TypeScript/Vite và ESLint đạt. Playwright targeted theme đạt với Chrome, gồm kiểm overflow ở 360px. Full MVP E2E không chạy lại trong task này.
Vitest đạt 112 bài trên 19 test files.

## Nền panel đăng nhập và đăng ký

Bản redesign dùng token sidebar cho panel bên phải, khiến nền xanh mất đi. Khôi phục indigo #3730A3 của phiên bản trước ở chế độ sáng và dùng indigo đậm #252359 ở chế độ tối. Panel tiếp tục ẩn dưới 1024px.
Chrome xác nhận màu ở cả hai trang trong light/dark tại 1440px và bố cục vừa màn hình tại 360px. Build, ESLint và 112 Vitest tests đạt.
