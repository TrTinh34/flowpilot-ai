# Implementation Plan — Web Quality Standards & Quality Engineering Framework V2

- **Program ID:** `QE-FRAMEWORK-V2`
- **Phiên bản kế hoạch:** `v0.1` (2026-12-01)
- **Trạng thái:** `AWAITING_APPROVAL`
- **Nguyên tắc điều hành:** Thực thi tuần tự theo từng Phase và từng Batch nhỏ. **Tuyệt đối không** bắt đầu Phase hoặc Batch kế tiếp khi chưa được Project Owner phê duyệt tại Checkpoint tương ứng.

---

## 1. Sơ đồ Phụ thuộc giữa các Phase & Batch

```mermaid
flowchart LR
  P0["Phase 0: Discovery & Planning"] --> P1["Phase 1: Governance & Foundation"]
  P1 --> B2A["Phase 2 · Batch A: SEC, PRIV, SUPPLY"]
  B2A --> B2B["Phase 2 · Batch B: PERF, UX, A11Y"]
  B2B --> B2C["Phase 2 · Batch C: CODE, ARCH, DB"]
  B2C --> B2D["Phase 2 · Batch D: REL, SCALE, OBS"]
  B2D --> B2E["Phase 2 · Batch E: AI, TEST, COMP, SEO + Gates/DoD Sync"]
  B2E --> P3["Phase 3: Repo & Agent Integration"]
  P3 --> P4["Phase 4: Audit Framework & CI/CD Planning"]
  P4 --> P5["Phase 5: Consistency Validation & Approval"]
```

---

## 2. Chi tiết Kế hoạch từng Phase & Batch

### Phase 0 — Repository Discovery & Planning

- **Objective:** Khảo sát thực trạng toàn diện repository bằng các thao tác chỉ đọc, nhận diện tech stack, kiến trúc, rủi ro, gaps, khả năng áp dụng và thiết lập kế hoạch triển khai kèm cơ chế lưu ngữ cảnh liên phiên.
- **Scope:** Kiểm tra Git safety; đối chiếu tài liệu và source code thực tế (`frontend/`, `backend/`, `docs/`, `.agents/`, `.kiro/`, `.github/`); khởi tạo thư mục quản trị `docs/sprints/quality-engineering/`.
- **Required inputs:** `AGENTS.md`, `README.md`, `docs/01..08`, `docs/architecture/`, `docs/design/`, `docs/sprints/`, `docs/reports/`, manifests/configs của `frontend` & `backend`, `.github/workflows/ci.yml`, `render.yaml`, `frontend/vercel.json`.
- **Dependencies:** Không có (Phase mở đầu).
- **Deliverables:**
  - `docs/sprints/quality-engineering/README.md`
  - `docs/sprints/quality-engineering/Repository-Discovery-Report.md`
  - `docs/sprints/quality-engineering/Implementation-Plan.md`
  - `docs/sprints/quality-engineering/Progress.md`
  - `docs/sprints/quality-engineering/Decision-Log.md`
- **Acceptance criteria:**
  - Ghi nhận đầy đủ Git baseline và phân biệt rõ 5 file PNG staged sẵn của người dùng.
  - Phản ánh trung thực sự khác biệt giữa tài liệu và source code (`ARCH-GAP-*`, `DOC-GAP-*`, `TOOL-LIM-*`).
  - Đề xuất đầy đủ cấu trúc framework, schema, 17 miền chất lượng, applicability ban đầu và các quyết định cần duyệt.
  - Không sửa bất kỳ file nào ngoài `docs/sprints/quality-engineering/`.
- **Validation method:** Chạy `git status --short`, `git diff --stat`, `git diff --cached --stat`; kiểm tra chéo đường dẫn tương đối và sự đầy đủ của 5 tài liệu Phase 0.
- **Checkpoint:** **CP-0 (Hiện tại)** — Dừng lại trình bày báo cáo Phase 0 và chờ Project Owner phê duyệt `Implementation-Plan.md` cùng `DEC-QE-001..008`.
- **Known limitations:** Chỉ thực hiện phân tích tĩnh chỉ đọc; không chạy load test, security scan hay sửa các tài liệu bị lệch đã phát hiện.
- **Next action:** Sau khi Project Owner phê duyệt CP-0, cập nhật `Decision-Log.md` / `Progress.md` và bắt đầu Phase 1.

---

### Phase 1 — Quality Foundation & Governance

- **Objective:** Xây dựng nền tảng quản trị chất lượng, mô hình trạng thái độc lập, quy tắc miễn trừ (waiver), danh mục tham chiếu chính thức, khuôn mẫu tài liệu và khung Quality Gates / Definition of Done ban đầu.
- **Scope:** Khởi tạo cấu trúc gốc `docs/quality/`, nhóm tài liệu `governance/`, `templates/` và khung `15-Quality-Gates.md`, `16-Definition-of-Done.md`.
- **Required inputs:** `Repository-Discovery-Report.md`, các quyết định `DEC-QE-001..008` đã được Project Owner phê duyệt, nguồn tham chiếu tiêu chuẩn chính thức.
- **Dependencies:** Phê duyệt Checkpoint **CP-0**.
- **Deliverables:**
  - `docs/quality/README.md` (bao gồm hướng dẫn điều hướng & bảng khung Task Routing)
  - `docs/quality/00-Quality-Overview.md` (mô hình chất lượng, 5 nhóm trạng thái độc lập, chính sách ngưỡng & môi trường đo)
  - `docs/quality/CHANGELOG.md`
  - `docs/quality/governance/Quality-Governance.md`
  - `docs/quality/governance/Applicability-Matrix.md`
  - `docs/quality/governance/Waiver-Register.md`
  - `docs/quality/governance/Reference-Registry.md`
  - `docs/quality/templates/Requirement-Template.md`
  - `docs/quality/templates/Quality-Review-Template.md`
  - `docs/quality/templates/Change-Proposal-Template.md`
  - `docs/quality/15-Quality-Gates.md` (khung cổng kiểm soát ban đầu `QG-001..006`, sẽ gắn đầy đủ ID chi tiết ở cuối Phase 2)
  - `docs/quality/16-Definition-of-Done.md` (khung DoD ban đầu theo cấp Task / Sprint / Release)
- **Acceptance criteria:**
  - Phân quyền rõ Standards Owner, Change Proposer, Change Approver (Project Owner giữ quyền duyệt cuối cùng), Quality Reviewer; cấm Agent tự duyệt thay đổi chuẩn hoặc waiver.
  - Định nghĩa tách biệt hoàn toàn 5 nhóm trạng thái (`Level`, `Target Approval`, `Enforcement`, `Verification Result`, `Gate Activation`) và 3 quyết định Gate (`PASS`, `BLOCKED`, `ALLOWED_WITH_APPROVED_EXCEPTION`).
  - Mọi nguồn trong `Reference-Registry.md` có trạng thái xác minh trung thực (không bịa URL/version/điều khoản; ghi rõ giới hạn truy cập tiêu chuẩn trả phí).
  - Xác định rõ danh mục yêu cầu không được phép miễn trừ (non-waivable).
- **Validation method:** Kiểm tra liên kết nội bộ trong `docs/quality/`, đối chiếu schema giữa `00-Quality-Overview.md` và `Requirement-Template.md`, kiểm tra `git status --short`.
- **Checkpoint:** **CP-1** — Trình duyệt nền tảng quản trị trước khi viết từng Batch tiêu chuẩn kỹ thuật ở Phase 2.
- **Known limitations:** `15-Quality-Gates.md` và `16-Definition-of-Done.md` ở cuối Phase 1 mới tham chiếu tới cấp miền chất lượng; danh sách Requirement ID cụ thể sẽ được khóa sau Batch E của Phase 2.
- **Next action:** Sau khi được duyệt CP-1, bắt đầu Phase 2 · Batch A.

---

### Phase 2 · Batch A — Security, Privacy & Supply Chain Standards

- **Objective:** Thiết lập các tiêu chuẩn bảo mật ứng dụng, bảo vệ dữ liệu cá nhân và an toàn chuỗi cung ứng sát với rủi ro multi-tenant SaaS + AI của FlowPilot AI.
- **Scope:** Soạn thảo `03-Security-Standards.md` (`SEC-*`), `17-Privacy-Standards.md` (`PRIV-*`), `18-Supply-Chain-Standards.md` (`SUPPLY-*`) và cập nhật `Applicability-Matrix.md` / `Reference-Registry.md` nếu phát sinh tham chiếu chi tiết.
- **Required inputs:** Tài liệu Phase 1 đã duyệt, `docs/02-SRS.md`, `docs/04-System-Design.md`, `backend/src/modules/auth/`, `backend/src/middlewares/`, `backend/src/sockets/`, `.github/workflows/ci.yml`, `package.json` & lockfiles.
- **Dependencies:** Phê duyệt Checkpoint **CP-1**.
- **Deliverables:**
  - `docs/quality/03-Security-Standards.md`
  - `docs/quality/17-Privacy-Standards.md`
  - `docs/quality/18-Supply-Chain-Standards.md`
  - Cập nhật `Progress.md` và `Decision-Log.md` (nếu có ngưỡng mới cần đề xuất).
- **Acceptance criteria:**
  - Bao phủ đầy đủ AuthN, RBAC & resource-level AuthZ, tenant isolation (`404`/`403`), JWT/Cookie rotation, CSRF/CORS/SSRF/XSS/SQLi, file upload safety, rate limiting, security headers, secrets, audit/security logging và threat modeling; gắn với mức ASVS đã duyệt mà không sao chép nguyên văn ASVS.
  - Kiểm kê dữ liệu cá nhân thực tế của FlowPilot AI, phân loại dữ liệu, tối thiểu hóa, lưu giữ/xóa, kiểm soát gửi dữ liệu sang AI provider quốc tế, gắn nguyên tắc kỹ thuật từ Luật BVDLCN `91/2025/QH15` & NĐ `13/2023/NĐ-CP`, không tự tuyên bố tuân thủ pháp lý và ghi rõ điểm cần chuyên gia pháp lý.
  - Bao phủ quản lý lỗ hổng & license phụ thuộc, lockfile `npm ci`, chính sách cập nhật, bảo mật GitHub Actions (SHA pinning, least-privilege `permissions`) và secret scanning.
  - 100% requirement `MUST` có Acceptance Criteria, Verification Method và Required Evidence rõ ràng.
- **Validation method:** Kiểm tra định dạng/tính duy nhất của `SEC-*`, `PRIV-*`, `SUPPLY-*`; đối chiếu không mâu thuẫn với cơ chế Auth/Cookie/RBAC hiện tại.
- **Checkpoint:** **CP-2A** — Chờ Project Owner phê duyệt Batch A.
- **Known limitations:** Chưa có công cụ SAST/secret-scan/license-scan cài sẵn trong repo nên các kiểm tra tương ứng phải ghi nhận Enforcement = `MANUAL` hoặc `PLANNED`.
- **Next action:** Sau khi được duyệt CP-2A, bắt đầu Phase 2 · Batch B.

---

### Phase 2 · Batch B — Performance, UI/UX & Accessibility Standards

- **Objective:** Chuẩn hóa yêu cầu hiệu năng (frontend, API, DB, background jobs), trải nghiệm người dùng và khả năng tiếp cận WCAG 2.2 AA đồng bộ với Design System V2.
- **Scope:** Soạn thảo `01-Performance-Standards.md` (`PERF-*`), `02-UI-UX-Standards.md` (`UX-*`), `04-Accessibility-Standards.md` (`A11Y-*`).
- **Required inputs:** Tài liệu Phase 1, `docs/design/frontend/design-system.md`, `component-inventory.md`, `screen-specifications.md`, `docs/02-SRS.md`, báo cáo `REL-03` & `REDESIGN-15/16`.
- **Dependencies:** Phê duyệt Checkpoint **CP-2A**.
- **Deliverables:**
  - `docs/quality/01-Performance-Standards.md`
  - `docs/quality/02-UI-UX-Standards.md`
  - `docs/quality/04-Accessibility-Standards.md`
  - Cập nhật `Progress.md` và `Decision-Log.md`.
- **Acceptance criteria:**
  - Phân biệt rõ Lab vs Field metrics, TBT vs INP (tuyệt đối không đồng nhất TBT với INP), ngưỡng tham chiếu CWV (`LCP <= 2.5s`, `INP <= 200ms`, `CLS <= 0.1` ở p75 field) với các ngưỡng dự án `PROPOSED` (bundle budget, API `p95`, DB query budget, AI/worker latency budget).
  - Tham chiếu trực tiếp Design System V2 (`frontend/src/styles/index.css` & `docs/design/frontend/design-system.md`) mà không tạo Design System thứ hai; quy định đầy đủ 5 CUJs và các trạng thái `Loading`, `Empty`, `Error`, `Success`.
  - Quy định chuẩn WCAG 2.2 AA (semantic landmarks, keyboard-only Kanban/dialogs, focus not obscured, contrast, accessible forms, `prefers-reduced-motion`) kèm quy trình kiểm tra tự động + thủ công (không coi điểm Lighthouse Accessibility là bằng chứng tuân thủ trọn vẹn).
- **Validation method:** Rà soát tính duy nhất ID (`PERF-*`, `UX-*`, `A11Y-*`), kiểm tra khớp nối hoàn toàn với các token/breakpoint trong `design-system.md`.
- **Checkpoint:** **CP-2B** — Chờ Project Owner phê duyệt Batch B.
- **Known limitations:** Chưa có dữ liệu CrUX/RUM thực tế và chưa cài `@lhci/cli` / `@axe-core/playwright` trong repo.
- **Next action:** Sau khi được duyệt CP-2B, bắt đầu Phase 2 · Batch C.

---

### Phase 2 · Batch C — Code Quality, Architecture & Database Standards

- **Objective:** Chuẩn hóa chất lượng mã nguồn, ranh giới kiến trúc (Feature-based Clean Architecture & Frontend Feature-based) và tiêu chuẩn an toàn/toàn vẹn cơ sở dữ liệu PostgreSQL + Prisma.
- **Scope:** Soạn thảo `05-Code-Quality-Standards.md` (`CODE-*`), `06-Architecture-Standards.md` (`ARCH-*`), `07-Database-Standards.md` (`DB-*`).
- **Required inputs:** `docs/04-System-Design.md`, `ADR-001`, `docs/05-Database-Design.md`, `backend/prisma/schema.prisma`, `backend/tests/architecture/clean-architecture.test.ts`, `eslint.config.js`, `tsconfig.json`.
- **Dependencies:** Phê duyệt Checkpoint **CP-2B**.
- **Deliverables:**
  - `docs/quality/05-Code-Quality-Standards.md`
  - `docs/quality/06-Architecture-Standards.md`
  - `docs/quality/07-Database-Standards.md`
  - Cập nhật `Progress.md` và `Decision-Log.md`.
- **Acceptance criteria:**
  - Quy định rõ chuẩn TypeScript strict, linting, formatting, giới hạn độ phức tạp/trùng lặp (`PROPOSED`), cấm dead code/secret hardcoding và quản trị nợ kỹ thuật.
  - Bám sát `ADR-001` & `04-System-Design.md` làm nguồn tham chiếu chính; bảo vệ Dependency Rule 4 tầng, Composition Root và ranh giới module mà không ép abstraction rỗng (`BaseRepository`) và xử lý hợp lý trạng thái chuyển tiếp của `workspace`, `project`, `board`.
  - Quy định chuẩn schema, FK `ON DELETE RESTRICT`, custom SQL constraints/indexes, chống N+1, quản lý transaction (`UnitOfWork`, `FOR UPDATE`, advisory lock), an toàn Prisma migration, connection pool và backup/restore.
- **Validation method:** Đối chiếu từng quy tắc `ARCH-*` và `DB-*` với `clean-architecture.test.ts` và `schema.prisma` thực tế; kiểm tra không trùng ID.
- **Checkpoint:** **CP-2C** — Chờ Project Owner phê duyệt Batch C.
- **Known limitations:** Chưa có công cụ đo cyclomatic complexity hay code duplication (`jscpd`/Sonar) cài sẵn trong repo.
- **Next action:** Sau khi được duyệt CP-2C, bắt đầu Phase 2 · Batch D.

---

### Phase 2 · Batch D — Reliability, Scalability & Observability Standards

- **Objective:** Thiết lập tiêu chuẩn độ tin cậy, khả năng mở rộng thực dụng và khả năng quan sát/điều tra sự cố phù hợp kiến trúc single-process Modular Monolith + PostgreSQL.
- **Scope:** Soạn thảo `08-Reliability-Standards.md` (`REL-*`), `09-Scalability-Standards.md` (`SCALE-*`), `12-Observability-Standards.md` (`OBS-*`).
- **Required inputs:** `backend/src/server.ts`, `backend/src/jobs/`, `backend/src/config/logger.ts`, `render.yaml`, `docs/02-SRS.md`, báo cáo `REL-01` & `REL-03`.
- **Dependencies:** Phê duyệt Checkpoint **CP-2C**.
- **Deliverables:**
  - `docs/quality/08-Reliability-Standards.md`
  - `docs/quality/09-Scalability-Standards.md`
  - `docs/quality/12-Observability-Standards.md`
  - Cập nhật `Progress.md` và `Decision-Log.md`.
- **Acceptance criteria:**
  - Quy định rõ timeout, retry có backoff, idempotency, transactional outbox, lease recovery cho worker, `/health` readiness/liveness, graceful shutdown và diễn tập khôi phục dữ liệu.
  - Xác định mô hình tải kỳ vọng, phương pháp load/stress/spike/soak testing có kiểm soát và lộ trình mở rộng theo ngưỡng thực tế (không mặc định ép dùng Redis, Microservices hay Kubernetes).
  - Chuẩn hóa structured logging (Pino), `x-request-id` correlation, danh mục log redaction bắt buộc, giám sát sức khỏe/lỗi và đặt distributed tracing (OpenTelemetry) ở trạng thái `CONDITIONAL` khi kiến trúc tách đa dịch vụ.
- **Validation method:** Kiểm tra tính nhất quán giữa `REL-*`, `SCALE-*`, `OBS-*` với `PERF-*`, `DB-*`, `SEC-*` và hạ tầng Render/Vercel.
- **Checkpoint:** **CP-2D** — Chờ Project Owner phê duyệt Batch D.
- **Known limitations:** Môi trường free-tier của Render có giới hạn CPU/RAM và cold-start; chưa có hệ thống tập trung log/alerting bên ngoài.
- **Next action:** Sau khi được duyệt CP-2D, bắt đầu Phase 2 · Batch E.

---

### Phase 2 · Batch E — AI, Testing, Compatibility & SEO Standards + Gates/DoD Completion

- **Objective:** Hoàn thiện 4 bộ tiêu chuẩn cuối (`AI`, `TEST`, `COMP`, `SEO`) và đồng bộ hóa toàn bộ Requirement IDs thực tế vào `15-Quality-Gates.md`, `16-Definition-of-Done.md` và `Applicability-Matrix.md`.
- **Scope:** Soạn thảo `13-AI-Quality-Standards.md` (`AI-*`), `14-Testing-Standards.md` (`TEST-*`), `10-Compatibility-Standards.md` (`COMP-*`), `11-SEO-Standards.md` (`SEO-*`); cập nhật hoàn chỉnh `15-Quality-Gates.md`, `16-Definition-of-Done.md`, `Applicability-Matrix.md`.
- **Required inputs:** `backend/src/modules/ai/`, `docs/08-Test-Plan.md`, `frontend/src/app/router/AppRouter.tsx`, `frontend/index.html`, báo cáo `REL-02` & `REL-03`, toàn bộ các chuẩn Batch A–D.
- **Dependencies:** Phê duyệt Checkpoint **CP-2D**.
- **Deliverables:**
  - `docs/quality/13-AI-Quality-Standards.md`
  - `docs/quality/14-Testing-Standards.md`
  - `docs/quality/10-Compatibility-Standards.md`
  - `docs/quality/11-SEO-Standards.md`
  - Bản hoàn chỉnh của `docs/quality/15-Quality-Gates.md`, `docs/quality/16-Definition-of-Done.md` và `docs/quality/governance/Applicability-Matrix.md`
  - Cập nhật `Progress.md` và `Decision-Log.md`.
- **Acceptance criteria:**
  - `13-AI-Quality-Standards.md` bám sát tính năng AI Planning thực tế (Zod validation, prompt versioning, prompt injection defense, Human-in-the-loop confirm, evaluation dataset/rubric, provider fallback/timeout/rate-limit/token & cost budget, kiểm soát dữ liệu nhạy cảm); không giả định RAG hay autonomous agent chưa triển khai.
  - `14-Testing-Standards.md` tham chiếu trực tiếp `docs/08-Test-Plan.md` (không tạo Test Plan thứ hai), quy định đủ các tầng kiểm thử, quản lý dữ liệu test an toàn và chính sách coverage `PROPOSED`.
  - `10-Compatibility-Standards.md` xác định rõ trình duyệt, thiết bị, breakpoints `360–1920px` và tương thích hợp đồng API/WebSocket.
  - `11-SEO-Standards.md` phân biệt rạch ròi public auth routes (`/login`, `/register`) với các trang ứng dụng yêu cầu đăng nhập (không áp đặt SEO vô nghĩa lên Dashboard/Kanban; đặt các chuẩn landing page ở mức `CONDITIONAL`).
  - `15-Quality-Gates.md` định nghĩa đủ 6 Gates (`Development`, `Task Completion`, `Pull Request`, `Sprint Completion`, `Release`, `Production Readiness`) với điều kiện kích hoạt dựa trên phạm vi/rủi ro và liên kết đúng các Requirement ID thực tế.
- **Validation method:** Quét toàn bộ 18 file trong `docs/quality/` để kiểm tra trùng/sai định dạng ID, liên kết chéo với `15-Quality-Gates.md` và `Applicability-Matrix.md`.
- **Checkpoint:** **CP-2E** — Hoàn tất toàn bộ nội dung `docs/quality/`; chờ Project Owner phê duyệt trước khi tích hợp vào tài liệu hiện hữu của repo.
- **Known limitations:** Các ngưỡng `PROPOSED` vẫn giữ trạng thái chờ Project Owner xác nhận thành `APPROVED` khi có đủ dữ liệu baseline.
- **Next action:** Sau khi được duyệt CP-2E, bắt đầu Phase 3.

---

### Phase 3 — Repository & Agent Integration

- **Objective:** Tích hợp gọn nhẹ, chuẩn Single Source of Truth bộ Web Quality Standards vào hệ thống tài liệu dự án và cơ chế điều hướng của các AI Agent.
- **Scope:** Hoàn thiện bảng Task Routing trong `docs/quality/README.md`; cập nhật có chọn lọc và không ghi đè yêu cầu cũ tại `AGENTS.md`, `README.md`, `docs/02-SRS.md`, `docs/04-System-Design.md`, `docs/07-Backlog-Roadmap.md`, `docs/08-Test-Plan.md`, `docs/sprints/README.md`, `.kiro/steering/` và (nếu được duyệt) tạo skill/pointer mỏng trong `.agents/skills/`.
- **Required inputs:** Toàn bộ `docs/quality/` đã duyệt ở CP-2E, các tài liệu hiện hữu cần tích hợp, danh sách `DOC-GAP-*` đã ghi nhận ở Phase 0.
- **Dependencies:** Phê duyệt Checkpoint **CP-2E**.
- **Deliverables:**
  - Cập nhật bảng Task Routing hoàn chỉnh trong `docs/quality/README.md`
  - Cập nhật mục ngắn gọn `Web Quality Standards & Quality Gates` trong `AGENTS.md`
  - Cập nhật liên kết tham chiếu chất lượng (và đồng bộ các điểm `DOC-GAP` nhỏ nếu được Project Owner cho phép) trong `README.md`, `docs/02-SRS.md`, `docs/04-System-Design.md`, `docs/07-Backlog-Roadmap.md`, `docs/08-Test-Plan.md`, `docs/sprints/README.md`
  - Đồng bộ steering mỏng trong `.kiro/steering/` và skill định tuyến chất lượng trong `.agents/skills/` (chỉ sử dụng cơ chế đã xác minh được hỗ trợ, không nhân bản nội dung chuẩn)
  - Cập nhật `Progress.md` và `Decision-Log.md`.
- **Acceptance criteria:**
  - Tuân thủ tuyệt đối Single Source of Truth: không nhúng hoặc sao chép bảng tiêu chuẩn sang `AGENTS.md`, `.kiro/`, `.agents/` hay `02-SRS.md`.
  - Không xóa hoặc làm yếu đi bất kỳ quy tắc kiến trúc/bảo mật/UI hiện có nào trong `AGENTS.md`.
  - Kiểm tra `git diff` xác nhận không đụng vào 5 file PNG đang staged của người dùng và không sửa bất kỳ file code nào trong `frontend/` hay `backend/`.
- **Validation method:** Xem xét từng hunk `git diff` trên các file hiện hữu; kiểm tra toàn bộ đường dẫn tương đối giữa `AGENTS.md`, `.kiro/`, `.agents/`, `docs/` và `docs/quality/`.
- **Checkpoint:** **CP-3** — Chờ Project Owner phê duyệt tích hợp tài liệu & Agent routing.
- **Known limitations:** Không thể ép các công cụ AI bên ngoài tự động đọc `AGENTS.md` nếu công cụ đó không hỗ trợ chuẩn này; giải quyết bằng cách đồng bộ cả `README.md`, `AGENTS.md`, `.agents/skills/` và `.kiro/steering/` dẫn về `docs/quality/README.md`.
- **Next action:** Sau khi được duyệt CP-3, bắt đầu Phase 4.

---

### Phase 4 — Audit Framework & Automation Planning

- **Objective:** Xây dựng khung kiểm toán chất lượng (Audit Templates, Traceability, Evidence Reproducibility, Test Environment Safety), lộ trình Quality Engineering 8 giai đoạn và kế hoạch tích hợp CI/CD mà không chạy audit giả hay sửa workflow hiện tại.
- **Scope:** Khởi tạo thư mục `docs/reports/quality/` gồm README, Traceability Matrix, bộ templates kiểm toán, Quality Engineering Roadmap và CI/CD Integration Plan; cập nhật liên kết trong `docs/reports/README.md`.
- **Required inputs:** Toàn bộ `docs/quality/`, `docs/08-Test-Plan.md`, `docs/reports/REPORT-TEMPLATE.md`, `.github/workflows/ci.yml`, `backend/package.json`, `frontend/package.json`.
- **Dependencies:** Phê duyệt Checkpoint **CP-3**.
- **Deliverables:**
  - `docs/reports/quality/README.md` (bao gồm Evidence Reproducibility rules, Test Environment Safety rules & Quality Engineering 8-Stage Roadmap)
  - `docs/reports/quality/Quality-Traceability-Matrix.md`
  - `docs/reports/quality/templates/Baseline-Audit-Template.md`
  - `docs/reports/quality/templates/Quality-Gap-Analysis-Template.md`
  - `docs/reports/quality/templates/Domain-Quality-Assessment-Template.md` (hợp nhất gọn gàng cho đánh giá chuyên sâu Performance, Security, Accessibility & các miền khác, có phần mở rộng chuyên biệt cho từng miền nhằm tránh trùng lặp biểu mẫu)
  - `docs/reports/quality/templates/Final-Quality-Report-Template.md`
  - `docs/reports/quality/baselines/README.md` (khung lưu trữ baseline tương lai, không tạo dữ liệu giả)
  - `docs/reports/quality/assessments/CI-CD-Quality-Gates-Plan.md` (phân tích `ci.yml` hiện tại, phân tầng Local/PR/Scheduled/Staging/Prod, missing tooling, manual alternatives, chi phí & thứ tự kích hoạt đề xuất)
  - Cập nhật liên kết tại `docs/reports/README.md`, `Progress.md` và `Decision-Log.md`.
- **Acceptance criteria:**
  - Đầy đủ chuỗi truy vết `Quality Requirement -> FR/NFR (nếu có) -> Sprint -> Task -> Test Case -> Evidence -> Result`.
  - Quy định rõ các trường tái lập bằng chứng (commit hash, môi trường, tool/version, lệnh chạy, ngày chạy, giới hạn) và quy tắc cấm đưa secret/PII vào bằng chứng.
  - Quy định chặt chẽ nguyên tắc an toàn môi trường kiểm thử (cấm load test/active scan trên production chưa duyệt, cấm phát sinh chi phí AI vượt ngân sách duyệt, cấm thao tác hủy dữ liệu).
  - Lộ trình QE 8 bước không tạo trước danh sách task sửa lỗi chi tiết khi chưa có Baseline Audit.
- **Validation method:** Kiểm tra cấu trúc và liên kết trong `docs/reports/quality/`; xác nhận `.github/workflows/ci.yml` và `package.json` hoàn toàn không bị chỉnh sửa.
- **Checkpoint:** **CP-4** — Chờ Project Owner phê duyệt khung Audit, QE Roadmap và CI/CD Plan.
- **Known limitations:** Chưa có kết quả Baseline Quality Audit toàn diện (nằm ngoài phạm vi chương trình hiện tại).
- **Next action:** Sau khi được duyệt CP-4, chuyển sang Phase 5 để kiểm chứng tổng thể.

---

### Phase 5 — Consistency Validation & Approval

- **Objective:** Kiểm chứng tự động và thủ công có thể tái lập trên toàn bộ framework để đảm bảo không trùng/lỗi ID, không đứt liên kết, đủ tiêu chí bắt buộc, nhất quán với kiến trúc/SRS/Design System/Test Plan và tuân thủ tuyệt đối ranh giới Git trước khi trình duyệt cuối cùng.
- **Scope:** Chạy kiểm chứng chỉ đọc (bằng Node.js one-liner / script tạm không ghi vào repo hoặc lưu trong scratch nếu cần, kết hợp rà soát đối chiếu thủ công), lưu bằng chứng kết quả, cập nhật trạng thái cuối và lập Final Framework Delivery Report.
- **Required inputs:** Toàn bộ các file đã tạo/cập nhật ở Phase 0–4, `AGENTS.md`, `docs/02-SRS.md`, `docs/04-System-Design.md`, `docs/design/frontend/design-system.md`, `docs/08-Test-Plan.md`.
- **Dependencies:** Phê duyệt Checkpoint **CP-4**.
- **Deliverables:**
  - Báo cáo kiểm chứng tổng hợp & bàn giao cuối cùng: `docs/sprints/quality-engineering/Final-Validation-Report.md` (chứa đầy đủ 22 hạng mục Final Deliverables theo yêu cầu Master Task)
  - Đề xuất tùy chọn script kiểm tra cố định (nếu cần) để Project Owner xem xét riêng (không tự thêm vào `backend/` hay `scripts/` khi chưa được duyệt)
  - Cập nhật trạng thái cuối cùng tại `Progress.md`, `Decision-Log.md`, `docs/quality/CHANGELOG.md` (`READY_FOR_APPROVAL`, **không** tự đánh dấu `APPROVED` hay `v1.0`).
- **Acceptance criteria:**
  - `0` duplicate Requirement IDs, `0` sai định dạng ID, `0` tham chiếu ID không tồn tại trong Gates/DoD/Applicability/Traceability.
  - `0` broken internal Markdown links trong toàn bộ `docs/quality/`, `docs/reports/quality/` và `docs/sprints/quality-engineering/`.
  - `100%` requirement mức `MUST` có đầy đủ Acceptance Criteria, Verification Method và Required Evidence.
  - `0` mâu thuẫn với kiến trúc đã duyệt, SRS, Design System V2 và Test Plan.
  - `git status --short` xác nhận phạm vi file sạch sẽ, giữ nguyên trạng 5 file PNG staged ban đầu của người dùng, không tự commit hay push.
- **Validation method:** Thực thi lệnh kiểm tra tự động chỉ đọc bằng Node.js để parse toàn bộ bảng Markdown trong `docs/quality/` + kiểm tra tồn tại file của mọi relative links + kiểm tra đối chiếu thủ công ngữ nghĩa kiến trúc/nghiệp vụ; ghi nguyên văn kết quả đo thực tế vào `Final-Validation-Report.md`.
- **Checkpoint:** **CP-5 (Final Boundary)** — Đánh dấu framework `READY_FOR_APPROVAL`, trình bày báo cáo bàn giao cuối cùng và **dừng hoàn toàn** chờ Project Owner phê duyệt lên `v1.0`.
- **Known limitations:** Kiểm tra ngữ nghĩa mâu thuẫn giữa các tài liệu vẫn cần bước đọc đối chiếu có cấu trúc bên cạnh trình kiểm tra cú pháp/ID/link tự động.
- **Next action:** Project Owner xem xét phê duyệt Framework `v1.0` và quyết định thời điểm mở chương trình độc lập tiếp theo (Baseline Quality Audit).

---

## 3. Chiến lược Kiểm chứng Xuyên suốt (Validation Strategy)

1. **Sau mỗi Phase/Batch:** Kiểm tra ngay định dạng ID, tính đầy đủ của các cột bắt buộc, tính hợp lệ của trạng thái (`Level`, `Target Approval`, `Enforcement`, `Applicability`), liên kết tương đối và `git status --short` trước khi dừng chờ duyệt.
2. **Không suy đoán số liệu:** Mọi thống kê số lượng requirement, số lượng `MUST`/`SHOULD`/`MAY`, trạng thái applicability và enforcement trong Phase 5 phải được đếm tự động từ các bảng Markdown thực tế và lưu lại command output làm bằng chứng.
3. **Bảo toàn phạm vi tuyệt đối:** Không chạy bất kỳ lệnh ghi nào lên `frontend/`, `backend/`, `.github/workflows/` hoặc database trong suốt cả 6 Phase (0–5).
