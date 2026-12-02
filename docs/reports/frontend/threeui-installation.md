# ThreeUI Community

- Ngày triển khai: 2026-12-03. Phạm vi: cài dependency frontend theo yêu cầu trực tiếp.
- Thêm package npm chính thức `@designcodeio/threeui` vào `frontend/package.json`. Lockfile ghi phiên bản 1.2.0 và các dependency Three.js tương ứng.
- PASSED: `npm ls`, phân giải component subpath và stylesheet, ESLint, production build (gồm TypeScript), 108 Vitest tests.
- Ở bước cài dependency, chưa có màn hình import ThreeUI.

## Tích hợp AI Planner

- `AiGenerationFeedback` gắn với trạng thái tạo bản nháp từ API. ThreeUI PredictiveArcCanvas dùng canvas 2D, tải qua component subpath khi cần, và chạy tối đa 3,5 giây trong một lần hiển thị. Tại viewport dưới 768px, khi người dùng chọn reduced motion hoặc khi module không khả dụng, nội dung status vẫn hoạt động.
- Vitest đạt 110 bài. ESLint và production build (gồm TypeScript) đạt. Chunk PredictiveArcCanvas khoảng 2,48 kB gzip. Vite cảnh báo một chunk variant tùy chọn của ThreeUI trên 500 kB minified. AI Planner chỉ dùng variant predictive mặc định.
- Playwright xác minh canvas có pixel đã vẽ, chuyển reduced motion tắt canvas và trạng thái tải tiếp tục hiển thị ở 360px. Hai lượt E2E đều qua bước ThreeUI. Kết quả toàn luồng vẫn lỗi do HTTP 429 tại API audit ở phần kiểm tra cuối.
