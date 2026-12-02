# Decision Log — Web Quality Standards & Quality Engineering Framework V2

> **Quy tắc quản trị:** AI Agent chỉ có quyền đề xuất (`AWAITING_APPROVAL`). Project Owner là người phê duyệt cuối cùng đối với cấu trúc framework, mandatory requirements, ngưỡng chất lượng, applicability của các miền trọng yếu, ngoại lệ bảo mật/quyền riêng tư và phát hành phiên bản chính thức.

---

## 1. Bảng Tổng hợp Quyết định

| Decision ID | Tóm tắt quyết định | Approval Status | Approved By | Date |
|---|---|---|---|---|
| `DEC-QE-001` | Sử dụng tiếng Việt kết hợp thuật ngữ kỹ thuật tiếng Anh và đường dẫn tương đối xuyên suốt framework | `AWAITING_APPROVAL` | — | 2026-12-01 |
| `DEC-QE-002` | Tổ chức Single Source of Truth tại `docs/quality/` (18 file chuẩn + `governance/` + `templates/`) và khung kiểm toán tại `docs/reports/quality/` | `AWAITING_APPROVAL` | — | 2026-12-01 |
| `DEC-QE-003` | Áp dụng Requirement Schema bảng 9 cột tinh gọn và tách biệt 5 nhóm trạng thái chất lượng độc lập | `AWAITING_APPROVAL` | — | 2026-12-01 |
| `DEC-QE-004` | Chọn mục tiêu xác minh bảo mật OWASP ASVS `v5.0.0` Level 1 làm nền + chọn lọc Level 2 cho Auth, Tenant Isolation, Upload & AI | `AWAITING_APPROVAL` | — | 2026-12-01 |
| `DEC-QE-005` | Xây dựng Privacy Standards dựa trên nguyên tắc kỹ thuật của Luật BVDLCN `91/2025/QH15` & NĐ `13/2023/NĐ-CP`; đặt GDPR ở mức `CONDITIONAL` | `AWAITING_APPROVAL` | — | 2026-12-01 |
| `DEC-QE-006` | Phân loại Applicability ban đầu: 15 miền `APPLICABLE`, 2 miền `CONDITIONAL` (`SEO`, `SCALE`) và giới hạn miền `AI` đúng phạm vi tính năng thực tế | `AWAITING_APPROVAL` | — | 2026-12-01 |
| `DEC-QE-007` | Grandfathering có điều kiện cho 3 module Layered (`workspace`, `project`, `board`) và đồng bộ chọn lọc tài liệu lệch ở Phase 3 (không sửa code) | `AWAITING_APPROVAL` | — | 2026-12-01 |
| `DEC-QE-008` | Phân tách rõ ngưỡng tham chiếu ngoài vs ngưỡng dự án `PROPOSED`, và ghi nhận Enforcement `MANUAL`/`PARTIAL`/`PLANNED` trung thực theo tooling hiện có | `AWAITING_APPROVAL` | — | 2026-12-01 |

---

## 2. Chi tiết từng Quyết định

### `DEC-QE-001` — Ngôn ngữ tài liệu và quy ước liên kết

- **Decision:** Viết toàn bộ tài liệu Quality Framework bằng **tiếng Việt**, giữ nguyên **thuật ngữ kỹ thuật tiếng Anh** chuẩn ngành (ví dụ: *Acceptance Criteria, Verification Method, Quality Gate, Tenant Isolation, Core Web Vitals, Clean Architecture, Idempotency*), và chỉ sử dụng **đường dẫn tương đối** trong mọi liên kết Markdown nội bộ.
- **Rationale:** Nhất quán 100% với quy định hiện hành trong `AGENTS.md` (*"Viết tiếng Việt, giữ nguyên thuật ngữ kỹ thuật tiếng Anh. Dùng đường dẫn tương đối. Không ghi đường dẫn tuyệt đối trên máy"*) và toàn bộ `docs/sprints/`, `docs/reports/`.
- **Alternatives considered:**
  - *Tiếng Anh 100%:* Gây lệch tông với `AGENTS.md`, `01-PRD.md`, `02-SRS.md`, `04-System-Design.md` và toàn bộ báo cáo Sprint.
- **Impact:** Thống nhất phong cách đọc hiểu cho Developer và mọi AI Agent trên toàn bộ repository.
- **Approval status:** `AWAITING_APPROVAL`
- **Approved by:** —
- **Date:** 2026-12-01

---

### `DEC-QE-002` — Cấu trúc thư mục Framework và chiến lược gộp biểu mẫu

- **Decision:**
  1. Đặt toàn bộ tiêu chuẩn và quản trị tại `docs/quality/` (giữ đủ 18 file đánh số `01..18` theo từng miền để AI Agent chỉ cần nạp đúng file miền liên quan khi làm Task, kèm `README.md`, `00-Quality-Overview.md`, `CHANGELOG.md`, `governance/`, `templates/`).
  2. Đặt khung báo cáo kiểm toán tương lai tại `docs/reports/quality/`. Trong `docs/reports/quality/templates/`, gộp các biểu mẫu đánh giá chuyên biệt (Performance, Security, Accessibility) thành một `Domain-Quality-Assessment-Template.md` có các phân mục chuyên ngành rõ ràng bên cạnh `Baseline-Audit-Template.md`, `Quality-Gap-Analysis-Template.md` và `Final-Quality-Report-Template.md`.
- **Rationale:** Giữ tách biệt 18 file tiêu chuẩn giúp tối ưu context window khi định tuyến theo Task (`Task Routing`), trong khi gộp các template báo cáo con có cấu trúc lặp lại giúp giảm bảo trì biểu mẫu dư thừa.
- **Alternatives considered:**
  - *Gộp nhiều miền tiêu chuẩn vào 3–4 file lớn:* Làm các Agent phải đọc cả tiêu chuẩn Database/SEO khi chỉ sửa một component UI nhỏ.
  - *Tách 7 file template báo cáo rời rạc hoàn toàn:* Dẫn đến 80% các trường metadata/reproducibility bị lặp lại giữa các template.
- **Impact:** Tối ưu hóa khả năng nạp tài liệu theo phạm vi task và dễ kiểm tra tự động ở Phase 5.
- **Approval status:** `AWAITING_APPROVAL`
- **Approved by:** —
- **Date:** 2026-12-01

---

### `DEC-QE-003` — Requirement Schema tinh gọn và mô hình trạng thái độc lập

- **Decision:** Sử dụng bảng Markdown chuẩn 9 cột (`ID`, `Requirement`, `Level`, `Scope`, `Target Approval`, `Acceptance Criteria`, `Verification Method`, `Enforcement`, `Required Evidence`), đẩy thông tin dùng chung lên phần đầu mỗi file, và quản lý tách biệt 5 nhóm trạng thái độc lập (`Level`, `Target Approval`, `Enforcement Status`, `Verification Result`, `Gate Activation`) cùng 17 tiền tố ID cố định.
- **Rationale:** Cho phép cả con người đọc nhanh lẫn script Node.js chỉ đọc ở Phase 5 parse chính xác từng dòng mà không lặp lại các đoạn văn dài dòng ở mọi requirement.
- **Alternatives considered:**
  - *Viết mỗi requirement thành một khối heading 15 dòng:* Rất dài dòng, tốn token của AI Agent và dễ phát sinh văn bản sáo rỗng.
  - *Dùng JSON/YAML thay cho Markdown:* Khó đọc trực tiếp trên GitHub/IDE đối với Developer.
- **Impact:** Đảm bảo mọi requirement `MUST` đều có tiêu chí đo và bằng chứng rõ ràng, dễ kiểm tra tự động 100%.
- **Approval status:** `AWAITING_APPROVAL`
- **Approved by:** —
- **Date:** 2026-12-01

---

### `DEC-QE-004` — Mục tiêu xác minh bảo mật (Security Verification Target)

- **Decision:** Chọn **OWASP ASVS `v5.0.0` Level 1** làm đường cơ sở toàn ứng dụng, kết hợp **chọn lọc các yêu cầu trọng yếu của Level 2** cho các bề mặt rủi ro cao của FlowPilot AI: xác thực & xoay vòng phiên (`auth`), phân quyền cấp tài nguyên & cách ly dữ liệu multi-tenant (`workspace`/`project`), tải tệp S3 (`collaboration`), bảo vệ dữ liệu nhạy cảm trong log (`pino`) và tích hợp LLM bên ngoài (`ai`), song hành cùng OWASP Top 10 `2025`, OWASP API Security Top 10 `2023` và OWASP Top 10 for LLM Applications `2025`.
- **Rationale:** FlowPilot AI là nền tảng B2B SaaS đa người dùng có cách ly workspace và gửi dữ liệu sang AI provider, nên chỉ dừng ở Level 1 thuần túy chưa đủ chặt cho BOLA/session rotation; ngược lại, áp dụng toàn bộ ASVS Level 2 hoặc Level 3 (vốn dành cho ngân hàng/y tế trọng yếu với hạ tầng HSM, mTLS nội bộ, SIEM chuyên dụng) là over-engineering đối với dự án Modular Monolith một developer.
- **Alternatives considered:**
  - *Chỉ ASVS Level 1:* Thiếu chiều sâu cho multi-tenant isolation và token reuse detection vốn đã được dự án đầu tư kỹ.
  - *Toàn bộ ASVS Level 2 hoặc Level 3:* Quá nặng nề, tạo hàng trăm yêu cầu không tương xứng hạ tầng và ngân sách.
- **Impact:** Tập trung nguồn lực kiểm chứng vào đúng các rủi ro bảo mật thực sự có thể gây rò rỉ dữ liệu người dùng.
- **Approval status:** `AWAITING_APPROVAL`
- **Approved by:** —
- **Date:** 2026-12-01

---

### `DEC-QE-005` — Phạm vi tiêu chuẩn Quyền riêng tư và Tham chiếu Pháp lý

- **Decision:** Xây dựng `17-Privacy-Standards.md` dựa trên các yêu cầu kỹ thuật cốt lõi (kiểm kê & phân loại dữ liệu cá nhân, tối thiểu hóa, giới hạn mục đích, thời hạn lưu giữ & xóa, kiểm soát truy cập, minh bạch & bảo vệ khi chuyển dữ liệu qua AI/Cloud quốc tế, quyền chủ thể dữ liệu) đối chiếu với khung pháp lý Việt Nam hiện hành (**Luật Bảo vệ dữ liệu cá nhân số `91/2025/QH15`** có hiệu lực từ `01/01/2026` và **Nghị định `13/2023/NĐ-CP`**). Đặt các yêu cầu đặc thù của **GDPR** ở trạng thái `CONDITIONAL` (kích hoạt khi cung cấp dịch vụ cho người dùng tại EU/EEA), tuyệt đối không tự tuyên bố dự án đạt chứng nhận pháp lý và gắn cờ rõ các thủ tục hành chính/hồ sơ pháp lý cần chuyên gia pháp chế xem xét.
- **Rationale:** Phù hợp bối cảnh pháp lý thực tế tại Việt Nam năm 2026 và thực trạng kỹ thuật của FlowPilot AI (có thu thập thông tin định danh cơ bản và kết nối OpenAI/Gemini API), đồng thời giữ đúng ranh giới kỹ thuật phần mềm vs tư vấn pháp lý.
- **Alternatives considered:**
  - *Chỉ tham chiếu GDPR chung chung:* Bỏ sót quy định bắt buộc tại Việt Nam hiện hành.
  - *Biến toàn bộ thủ tục hành chính pháp lý thành tiêu chí kỹ thuật chặn PR:* Không khả thi cho giai đoạn phát triển phần mềm hiện tại.
- **Impact:** Giúp kiến trúc dữ liệu, logging và luồng AI của dự án tuân thủ Privacy by Design ngay từ tầng kỹ thuật.
- **Approval status:** `AWAITING_APPROVAL`
- **Approved by:** —
- **Date:** 2026-12-01

---

### `DEC-QE-006` — Chiến lược Khả năng Áp dụng (Applicability Strategy) cho 17 miền

- **Decision:**
  - Đánh dấu `APPLICABLE` cho 15 miền cốt lõi (`SEC`, `PRIV`, `SUPPLY`, `PERF`, `UX`, `A11Y`, `CODE`, `ARCH`, `DB`, `REL`, `OBS`, `AI`, `TEST`, `COMP`, `QG`).
  - Đánh dấu `CONDITIONAL` ở cấp miền/nhóm yêu cầu cho:
    1. **`SEO`:** Hiện tại ứng dụng chỉ có `/login` và `/register` là public routes (`/` redirect về `/dashboard` → `/login`). Do đó, nhóm yêu cầu metadata cơ bản và chặn lập chỉ mục nhầm trang nội bộ (`noindex`/`robots`) là `APPLICABLE`, còn nhóm Sitemap/Structured Data/Marketing Landing SEO là `CONDITIONAL` (chỉ áp dụng khi mở trang landing/docs công khai).
    2. **`SCALE`:** Áp dụng cho kiến trúc single-process Modular Monolith + PostgreSQL theo quy mô mục tiêu; các yêu cầu hạ tầng phân tán (Redis pub/sub cho Socket.IO, distributed rate-limiter, tách worker độc lập) là `CONDITIONAL` khi vượt ngưỡng tải mục tiêu.
  - Trong miền **`AI`**, đánh dấu `NOT_APPLICABLE` đối với các hạng mục RAG/Vector DB/Autonomous destructive tool-calling vì nằm ngoài phạm vi sản phẩm hiện tại (`01-PRD.md`).
- **Rationale:** Tuân thủ nghiêm nguyên tắc không áp đặt tiêu chuẩn xa rời kiến trúc và tính năng thực tế của dự án.
- **Alternatives considered:**
  - *Đánh dấu `SEO` hoàn toàn `NOT_APPLICABLE`:* Bỏ sót yêu cầu kiểm soát thẻ `<title>`, `<html lang>`, meta cơ bản và ngăn lộ/index nhầm route ứng dụng.
  - *Ép đầy đủ SEO/Distributed Scalability thành `MUST` ngay lập tức:* Tạo gánh nặng giả tạo và trái với non-goals của dự án.
- **Impact:** Giữ bộ tiêu chuẩn sắc gọn, chính xác và không tạo cảnh báo giả khi thực hiện Baseline Audit sau này.
- **Approval status:** `AWAITING_APPROVAL`
- **Approved by:** —
- **Date:** 2026-12-01

---

### `DEC-QE-007` — Xử lý Architecture Gaps và Documentation Gaps hiện hữu

- **Decision:**
  1. Đối với `ARCH-GAP-01` (`workspace`, `project`, `board` đang ở Layered Architecture phẳng trong khi 7 module còn lại ở Clean Architecture 4 tầng): Ghi nhận cơ chế **Grandfathering có điều kiện** trong `06-Architecture-Standards.md` & `Applicability-Matrix.md` — mọi module mới hoặc đợt refactor kiến trúc được giao phải tuân thủ 4 tầng Clean Architecture; các chỉnh sửa nhỏ/bugfix trên 3 module Layered hiện hữu vẫn phải giữ tách biệt `controller -> service -> repository` và không rò rỉ truy vấn Prisma lên controller/routes, nhưng không bắt buộc viết lại toàn bộ module nếu chưa có Task refactor được duyệt.
  2. Đối với `DOC-GAP-01..04`: Không tự sửa trong Phase 0–2; đến Phase 3 sẽ đồng bộ có chọn lọc các điểm liên quan tới định tuyến chất lượng và lập danh sách rõ ràng các điểm lệch còn lại để Project Owner quyết định.
- **Rationale:** Tuân thủ quy tắc không tự ý refactor source code hay sửa rộng ngoài phạm vi, đồng thời tránh việc một chuẩn `ARCH-*` cứng nhắc làm chặn đứng mọi bugfix nhỏ trên `workspace`, `project`, `board`.
- **Alternatives considered:**
  - *Đặt toàn bộ 3 module cũ vào diện vi phạm chặn cứng ngay lập tức:* Sẽ buộc phải refactor lớn mỗi khi sửa một dòng nhỏ trong `board` hoặc `project`.
  - *Hạ chuẩn kiến trúc của toàn bộ dự án xuống Layered Architecture:* Đi ngược lại `ADR-001` đã được phê duyệt.
- **Impact:** Bảo vệ vững chắc `ADR-001` cho hiện tại và tương lai mà không gây tắc nghẽn bảo trì ngắn hạn.
- **Approval status:** `AWAITING_APPROVAL`
- **Approved by:** —
- **Date:** 2026-12-01

---

### `DEC-QE-008` — Chính sách Ngưỡng chất lượng (`Target Approval`) và Thực thi (`Enforcement`)

- **Decision:**
  - Giữ các ngưỡng chuẩn quốc tế đã xác minh (ví dụ Core Web Vitals p75 field, tỷ lệ tương phản WCAG 2.2 AA `4.5:1` / `3:1`) ở mức `REFERENCE` / `APPROVED` (khi đã được khóa trong SRS hoặc Design System V2).
  - Đặt mọi ngưỡng kỹ thuật đề xuất mới chưa được chốt chính thức (như Lighthouse score, test coverage `>= 80%` trên code mới, code duplication `<= 3%`, bundle budgets chi tiết, token/cost budget cho AI) ở trạng thái **`PROPOSED`** hoặc **`TBD`** để Project Owner xét duyệt.
  - Phản ánh trung thực cột `Enforcement`: chỉ ghi `AUTOMATED` cho những gì `lint`, `typecheck`, `format`, `vitest`, `test:architecture`, `playwright` hiện đang kiểm tra thực sự; ghi `MANUAL`, `PARTIAL` hoặc `PLANNED` cho các kiểm tra chưa có công cụ tự động trong repo (coverage, SAST, secret scan, Lighthouse CI, axe-core).
- **Rationale:** Đảm bảo nguyên tắc *"Evidence over claims"* và *"No silent requirement relaxation"*, không biến thiếu hụt công cụ thành giả định đã PASS và cũng không tự phong ngưỡng đề xuất thành luật cứng khi chưa được duyệt.
- **Alternatives considered:**
  - *Đánh dấu mọi ngưỡng đề xuất là `APPROVED` ngay từ đầu:* Vi phạm thẩm quyền phê duyệt của Project Owner.
- **Impact:** Tạo cơ sở minh bạch cho Quality Gates hoạt động ngay ngày hôm nay (kết hợp `AUTOMATED` + `MANUAL` có bằng chứng) và định hướng rõ lộ trình tự động hóa ở Phase 4.
- **Approval status:** `AWAITING_APPROVAL`
- **Approved by:** —
- **Date:** 2026-12-01
