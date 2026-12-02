# Repository Discovery Report — Phase 0 (Web Quality Standards & QE Framework V2)

- **Ngày khảo sát:** 2026-12-01
- **Phạm vi:** Phân tích chỉ đọc (read-only) toàn bộ source code, cấu hình, tài liệu kiến trúc/thiết kế/kiểm thử, quy trình Sprint và CI/CD của `flowpilot-ai`.
- **Trạng thái:** `COMPLETED` (Chờ Project Owner phê duyệt tại Checkpoint Phase 0).

---

## 1. Git Safety Baseline

Kết quả chạy các lệnh Git chỉ đọc trước khi khởi tạo tài liệu Phase 0:

| Hạng mục | Giá trị ghi nhận | Ghi chú an toàn |
|---|---|---|
| **Current Branch** | `main` | Không tự ý chuyển nhánh. |
| **Base Commit (`HEAD`)** | `6c23fc8234bb405359dc40c7284f2733f66891c1` | Điểm neo đối chiếu cho toàn bộ Phase 0. |
| **Unstaged Modified Files** | `0` file (`git diff --stat` rỗng) | Không có file đang sửa dở chưa stage. |
| **Existing Staged Changes** | `5` file ảnh PNG (`A docs/reports/06-notifications-dashboard/evidence/NOTI-DASH-INT-01-*.png`) | Thay đổi có sẵn của người dùng từ Sprint 09/11; **giữ nguyên tuyệt đối**, không đụng chạm, không commit/reset/stash. |
| **Existing Untracked Files** | `0` file trước khi chạy Phase 0 | Toàn bộ file mới trong `docs/sprints/quality-engineering/` tách biệt hoàn toàn, không xung đột. |
| **Secret Safety** | Các file `.env`, `.env.local`, `.env.test`, `.neon` đã được `.gitignore` bảo vệ | Agent tuyệt đối không đọc và không trích xuất bất kỳ biến môi trường thực tế nào. |

---

## 2. Hiện trạng Tech Stack, Hạ tầng & Công cụ thực tế

Đối chiếu trực tiếp từ `package.json`, `backend/package.json`, `frontend/package.json`, `backend/prisma/schema.prisma`, `.github/workflows/ci.yml`, `render.yaml`, `frontend/vercel.json` và `neon.ts`:

### 2.1. Tech Stack thực tế

| Tầng | Công nghệ & Thư viện thực tế trong source code | Phiên bản (`package.json`) |
|---|---|---|
| **Frontend Core** | React + React DOM, TypeScript, Vite | React `^19.3.1`, TS `^5.9.3`, Vite `^8.3.8` |
| **Frontend Styling & UI** | Tailwind CSS v4 (`@tailwindcss/vite`), Radix UI (`radix-ui`), shadcn/ui primitives, `lucide-react`, `class-variance-authority`, `tailwind-merge` | Tailwind `^4.3.5`, Radix `^1.8.1`, Lucide `^1.81.0` |
| **Frontend State & Routing** | React Router v7 (`react-router-dom`), TanStack Query v5, Zustand v5, React Hook Form v7 + `@hookform/resolvers` + Zod v4 | Router `^7.18.7`, Query `^5.108.4`, Zustand `^5.1.0`, RHF `^7.92.0`, Zod `^4.6.7` |
| **Frontend Transport** | Axios (`withCredentials: true`), Socket.IO Client | Axios `^1.21.1`, `socket.io-client` `^4.8.4` |
| **Backend Runtime & HTTP** | Node.js 24 LTS (ESM `"type": "module"`), Express 5, TypeScript, Helmet, CORS, `express-rate-limit`, Multer | Express `^5.3.0`, Helmet `^8.3.0`, Rate-limit `^8.7.5`, Multer `^2.5.0` |
| **Backend Persistence** | PostgreSQL 17, Prisma ORM v7 (`prisma-client` generator + `@prisma/adapter-pg` + `pg`) | Prisma `^7.10.1`, `pg` `^8.23.1` |
| **Backend Auth, Logging & Realtime** | `jose` (JWT HS256), `bcryptjs` (cost 12), `pino` + `pino-http`, `socket.io` | `jose` `^6.2.18`, `bcryptjs` `^3.0.3`, `pino` `^10.4.0`, `socket.io` `^4.8.4` |
| **External Integrations** | `openai` SDK (`OpenAiProvider`), custom HTTP `GeminiProvider`, `FakeAiProvider`, `@aws-sdk/client-s3` + `@aws-sdk/s3-request-presigner` (`S3Storage` / `FakeStorageProvider`), `FakeEmailProvider` | `openai` `^6.49.0`, AWS SDK S3 `^3.1178.0` |
| **Root / DB Branching Config** | `@neon/config`, `@neon/env` (`neon.ts` cấu hình branch TTL `7d` cho non-default branches) | `@neon/config` `^1.14.8`, `@neon/env` `^2.1.11` |
| **Static Analysis & Formatting** | ESLint v10 + `typescript-eslint` v8 + Prettier v3 | ESLint `^10.15.0`, TS-ESLint `^8.74.0`, Prettier `^3.10.1` |
| **Testing** | Vitest v5, Supertest v7, React Testing Library v16 + `jsdom` v31, Playwright Test | Vitest `^5.1.2`, Supertest `^7.3.2`, RTL `^16.3.3`, Playwright `^1.65.1` |

### 2.2. Hosting, Deployment & CI/CD thực tế

- **Deployment Model:**
  - **Frontend (`frontend/vercel.json`):** Triển khai SPA trên Vercel, cấu hình proxy rewrite `/api/:path*` và `/health` về Render backend nhằm giữ cookie `refresh_token` (`SameSite=Lax`) hoạt động cùng first-party origin, kèm fallback `/(.*) -> /index.html`.
  - **Backend (`render.yaml` + `backend/src/server.ts`):** Persistent Node.js Web Service trên Render (`plan: free` trong blueprint mặc định) chạy chung HTTP API + Socket.IO server + `JobRunner` in-process (`outboxWorker`, `aiPlanWorker`) và kết nối PostgreSQL (`flowpilot-ai-db`, `plan: free` hoặc Neon PostgreSQL qua `DATABASE_URL` / `DATABASE_URL_UNPOOLED`). Hỗ trợ graceful shutdown (`SIGINT`/`SIGTERM` đóng `jobRunner` → `socketServer` → `httpServer` → `disconnectDatabase`).
- **CI/CD Workflow (`.github/workflows/ci.yml`):**
  - Kích hoạt trên `push` và `pull_request` vào nhánh `main`, gồm 3 jobs tuần tự/song song:
    1. `backend`: Ubuntu + service `postgres:17` → `npm ci` → `prisma:generate` → `lint` → `typecheck` → `format` → `test:architecture` → `test:db:migrate` → `test:unit` → `test:integration` → `build`.
    2. `frontend`: Ubuntu → `npm ci` → `lint` → `typecheck` → `format` → `test` → `build`.
    3. `e2e` (`needs: [backend, frontend]`): Ubuntu + `postgres:17` → migrate & build backend → install Chromium → `npm --prefix frontend run test:e2e`.

---

## 3. Phân tích Kiến trúc, Design System & Nghiệp vụ

### 3.1. Kiến trúc đã phê duyệt vs Kiến trúc thực tế

- **Backend Approved Architecture ([04-System-Design.md](../../04-System-Design.md), [ADR-001](../../architecture/decisions/ADR-001-adopt-clean-architecture.md)):**
  - Modular Monolith kết hợp **Feature-based Clean Architecture** 4 tầng (`domain/`, `application/`, `infrastructure/`, `presentation/`) + Constructor Injection tại Composition Root (`<module>.module.ts`, `app.ts`).
- **Backend Actual Implementation (`backend/src/modules/`):**
  - **7/10 module** đã triển khai theo 4 tầng Clean Architecture: `auth`, `task`, `collaboration`, `notification`, `dashboard`, `audit`, `ai`.
  - **3/10 module** đang dùng **Layered Architecture** phẳng (`*.controller.ts`, `*.service.ts`, `*.repository.ts`, `*.routes.ts`, `*.schema.ts`, `*.types.ts`): `workspace`, `project` (từ Sprint 02, đã ghi chú là future migration candidate trong ADR-001) **và `board`** (triển khai ở Sprint 03 nhưng chưa tách 4 tầng như mô tả mục 4 của `04-System-Design.md`).
  - Trong `backend/src/modules/ai/` còn tồn tại 3 thư mục rỗng (`planning/`, `prompts/`, `validators/`) sót lại bên cạnh cấu trúc Clean Architecture chính thức.
- **Frontend Approved & Actual Architecture ([AGENTS.md](../../../AGENTS.md), [.kiro/steering/frontend-architecture.md](../../../.kiro/steering/frontend-architecture.md)):**
  - Tuân thủ nhất quán **Feature-based Architecture**: 9 thư mục nghiệp vụ trong `frontend/src/features/` (`ai`, `auth`, `board`, `collaboration`, `dashboard`, `notification`, `project`, `task`, `workspace`), route pages tách riêng tại `frontend/src/pages/` có áp dụng `React.lazy` + `Suspense` trong `AppRouter.tsx` (trừ `LoginPage`, `RegisterPage`, `NotFoundPage` nạp tĩnh cho initial load nhanh).

### 3.2. Design System hiện tại

- **Nguồn chuẩn đang hiệu lực:** [Design System V2](../../design/frontend/design-system.md) (`APPROVED & APPLIED` từ `REFINE-03`), thực thi trực tiếp tại `frontend/src/styles/index.css` (CSS Custom Properties + Tailwind CSS v4 `@theme`) cùng [Component Inventory](../../design/frontend/component-inventory.md) và [Screen Specifications](../../design/frontend/screen-specifications.md).
- **Đặc trưng kỹ thuật cốt lõi:** Minimalism & Flat B2B SaaS; giữ màu thương hiệu Indigo/Violet; font `Inter` + `JetBrains Mono` (`tabular-nums`); control height desktop `36px`/`32px` (mobile hit target `>= 44px`); cấm `border` trơn và `rounded-xl` trên card; semantic tokens cho 4 Task Status và 4 Priority có nhãn + icon đi kèm (`color-not-only`); chuẩn hóa 6 nấc z-index và `prefers-reduced-motion`.

### 3.3. Miền nghiệp vụ, Critical User Journeys & Yêu cầu hiện có

- **9 Miền nghiệp vụ MVP (đã hoàn thành qua Sprint 01–11):** `AUTH`, `WS` (Workspace & Invitations), `PROJ`, `TASK`, `BOARD` (Kanban), `COL` (Comments, Mentions & S3 Attachments), `NOTI` (Outbox + Socket.IO + Inbox), `DASH`/`AUDIT`, `AI` (Human-in-the-loop Project Planning).
- **5 Critical User Journeys (CUJs):**
  1. **CUJ-01 — Authentication & Session Lifecycle:** Đăng ký, đăng nhập, silent refresh xoay vòng token, phát hiện reuse thu hồi chuỗi (`family_id`), đăng xuất.
  2. **CUJ-02 — Workspace Governance & Onboarding:** Tạo workspace, phân quyền `OWNER`/`ADMIN`/`MEMBER`, gửi/chấp nhận lời mời 1 lần (hết hạn 48h), bảo vệ Owner cuối cùng.
  3. **CUJ-03 — Project, Task & Concurrent Kanban Execution:** Quản lý project (`ACTIVE`/`ARCHIVED`), giao task/subtask, kéo thả/di chuyển Kanban bằng chuột hoặc bàn phím với kiểm soát xung đột `version` (`409 Conflict`).
  4. **CUJ-04 — Team Collaboration, Real-time Notifications & Auditability:** Bình luận `@mention`, tải lên/tải xuống tệp đính kèm (`<= 10 MiB`, kiểm tra chữ ký tệp), đẩy thông báo qua Outbox + Socket.IO, khôi phục khi reconnect, xem Dashboard KPI & Audit Log đúng phạm vi quyền.
  5. **CUJ-05 — AI-Assisted Project Planning:** Nhập brief dự án → xử lý bất đồng bộ có lease → kiểm tra schema Zod (`<= 30` task) → Manager xem trước/chỉnh sửa → xác nhận idempotent (`SELECT ... FOR UPDATE`) tạo task hàng loạt trong một giao dịch.
- **Yêu cầu chất lượng hiện có trong repo:**
  - `docs/02-SRS.md`: `FR-AUTH-01`..`FR-AI-01` và `NFR-01`..`NFR-07` (p95 `< 500ms` ở 20 VUs / 1.000 tasks, BCrypt/JWT/Cookie security, tenant isolation `404`/`403`, giới hạn AI plan, responsive `>= 360px` + keyboard Kanban, versioned migrations + requestId + RPO 24h / RTO 4h, ACID transactions + optimistic locking).
  - `docs/08-Test-Plan.md`: `23` ca kiểm thử chính thức (`TC-AUTH-01..02`, `TC-WS-01`, `TC-PROJ-01`, `TC-TASK-01..02`, `TC-BOARD-01`, `TC-COL-01..02`, `TC-NOTI-01`, `TC-DASH-01`, `TC-AI-01..06`, `TC-SEC-01..04`, `TC-PERF-01`, `TC-E2E-01`) đã có báo cáo kiểm chứng local tại Sprint 11 (`REL-01..04`, `REL-INT-01`).

---

## 4. Hồ sơ Bảo mật, Quyền riêng tư & Rủi ro Hệ thống

| Nhóm rủi ro | Hiện trạng kỹ thuật trong codebase | Rủi ro chính cần quản trị trong Quality Standards |
|---|---|---|
| **Authentication & Session** | Access JWT HS256 (15 phút, lưu in-memory Zustand), Refresh token opaque SHA-256 trong DB + cookie `HttpOnly`, `SameSite=Lax`, `Path=/api/v1/auth`, rotation + reuse detection với `pg_advisory_xact_lock`. | Cấu hình cross-origin proxy/subdomain khi deploy thật (`SameSite=Lax` + `Secure`), CSRF defense-in-depth trên các endpoint nhận cookie (`/api/v1/auth/refresh`, `/logout`), quản lý khóa `JWT_ACCESS_SECRET`. |
| **Authorization & Tenant Isolation** | Kiểm tra quyền trực tiếp trên PostgreSQL (`workspace_members`, `project_members`) ở cả REST API, Socket.IO rooms và AI Plan confirm; trả `404` khi ngoài tenant, `403` khi thiếu role. | Ngăn chặn BOLA/IDOR và rò rỉ dữ liệu chéo workspace khi thêm endpoint, query tổng hợp mới hoặc thay đổi điều kiện lọc. |
| **File Upload & Object Storage** | Multer giới hạn dung lượng (`10 MiB`), kiểm tra magic bytes/MIME, lưu qua `S3Storage` với presigned download URLs. | Path traversal / key collision, malware/active content (`SVG`/`HTML` XSS), dọn dẹp orphan object trên S3 khi giao dịch DB lỗi, thời hạn presigned URL. |
| **AI & External LLM Providers** | Hỗ trợ OpenAI & Gemini API qua `AiProvider` port; validate đầu ra bằng Zod; Human-in-the-loop trước khi tạo task; không cấp tool xóa/đọc DB trực tiếp cho model. | Prompt injection qua `brief`, truyền dữ liệu cá nhân/bí mật dự án ra bên thứ ba (xuyên biên giới), chi phí token không giới hạn (rate limit theo user/giờ trong `NFR-04` cần đối chiếu thực tế), sai lệch chất lượng ngôn ngữ (như bỏ dấu tiếng Việt ở model nhẹ). |
| **Privacy & Pháp lý Dữ liệu cá nhân** | Thu thập `email`, `displayName`, `passwordHash`, nội dung công việc/bình luận/tệp đính kèm, `audit_logs` và `brief` gửi tới AI provider quốc tế; chưa có cơ chế xóa tài khoản tự phục vụ hoặc chính sách lưu giữ (`retention` / purge token, outbox, log) tường minh. | Tuân thủ nguyên tắc kỹ thuật của **Luật Bảo vệ dữ liệu cá nhân Việt Nam số 91/2025/QH15** (hiệu lực từ `01/01/2026`) và **Nghị định 13/2023/NĐ-CP** (phân loại dữ liệu, tối thiểu hóa, kiểm soát chuyển dữ liệu ra nước ngoài qua AI/Cloud, quyền chủ thể dữ liệu), đồng thời đánh giá điều kiện áp dụng GDPR nếu mở rộng người dùng EU. |
| **Supply Chain & CI/CD** | Sử dụng `package-lock.json` và `npm ci`; GitHub Actions dùng `actions/checkout@v4`, `actions/setup-node@v4`. | Chưa có bước quét lỗ hổng phụ thuộc (`npm audit` / Dependabot / OSV), chưa quét secret tự động trong CI, chưa ghim quyền `permissions:` tối thiểu trong `ci.yml`, third-party Actions chưa ghim commit SHA. |
| **Vận hành & Khả năng chịu lỗi** | Single Node.js process chạy chung HTTP, Socket.IO và background workers; rate-limit lưu in-memory; Render free plan có thể sleep/restart. | Khi restart hoặc scale > 1 instance, in-memory rate-limit không chia sẻ trạng thái và worker cần dựa hoàn toàn vào DB lease (`ai_plans.lease_until`, `outbox_events.next_attempt_at`). |

---

## 5. Tổng hợp Gaps, Hạn chế Công cụ & Nguy cơ Trùng lặp Tài liệu

> **Nguyên tắc Phase 0:** Ghi nhận trung thực mọi khác biệt giữa tài liệu và source code. Không tự sửa code hoặc mở rộng phạm vi khi chưa được giao.

### 5.1. Prerequisite Check (Kiểm tra điều kiện tiên quyết)

| Hệ thống nền tảng | Hiện trạng trong Repository | Kết luận Prerequisite |
|---|---|---|
| **Architecture Rules** | Đã có `docs/04-System-Design.md` (v0.2), `ADR-001` và `backend/tests/architecture/clean-architecture.test.ts`. | **ĐẠT** (Không thiếu nền tảng; chỉ có gap đồng bộ cục bộ bên dưới). |
| **Design System** | Đã có `docs/design/frontend/design-system.md` (V2 Approved), `component-inventory.md`, `screen-specifications.md` và `frontend/src/styles/index.css`. | **ĐẠT** (Không tạo Design System thứ hai). |
| **Test Plan** | Đã có `docs/08-Test-Plan.md` (v1.0) kèm bộ test unit, integration PostgreSQL, architecture và Playwright E2E đang hoạt động. | **ĐẠT** (Không tạo Test Plan thứ hai). |

### 5.2. Architecture Gaps & Implementation Divergences

1. **`ARCH-GAP-01` — Kiến trúc lai giữa các module Backend:** `04-System-Design.md` (§4) ghi mọi module từ Sprint 03 trở đi tuân thủ Clean Architecture 4 tầng, nhưng thực tế `backend/src/modules/board/` (Sprint 03) cùng `workspace/` và `project/` (Sprint 02) đang dùng Layered Architecture phẳng (`7` module Clean Architecture vs `3` module Layered); ngoài ra `modules/ai/` còn 3 thư mục rỗng (`planning/`, `prompts/`, `validators/`).
2. **`ARCH-GAP-02` — Phạm vi bao phủ của Architecture Fitness Tests:** `backend/tests/architecture/clean-architecture.test.ts` đã kiểm tra Dependency Rule trên 7 module Clean Architecture, nhưng kiểm tra cấm deep-import chéo mới áp dụng cho `auth`, `notification`, `audit` (chưa bao phủ `task`, `collaboration`, `dashboard`, `ai`) và kiểm tra circular dependency mới quét trong phạm vi `auth` + `shared`.
3. **`CONFIG-GAP-01` — Phân mảnh kiểm tra biến môi trường:** `backend/src/config/env.ts` kiểm tra tập trung bằng Zod cho DB, S3, CORS, JWT, Log, nhưng nhóm biến AI (`AI_PROVIDER`, `AI_API_KEY`, `AI_MODEL`, `AI_TIMEOUT_MS`) được đọc trực tiếp từ `process.env` tại `ai-provider.factory.ts`.

### 5.3. Documentation Gaps

1. **`DOC-GAP-01` — Cây thư mục trong `README.md` lỗi thời:** Mục `Project Structure` (`README.md` dòng 50–119) vẫn mô tả khung khởi tạo Sprint 01 (`InitStatusPage`, chỉ 2 bảng `users` & `refresh_tokens`), chưa phản ánh 10 module backend, 9 feature frontend, `render.yaml` và `vercel.json`.
2. **`DOC-GAP-02` — `.kiro/steering/product-context.md` lệch trạng thái & chứa đường dẫn tuyệt đối:** Ghi nhận tiến độ dừng ở Sprint 07/08 (`PENDING`), liệt kê các thư viện không cài trong thực tế (`dnd-kit`, `Recharts`, `Sonner`) và chứa đường dẫn ổ đĩa tuyệt đối trên máy cá nhân thay vì đường dẫn tương đối.
3. **`DOC-GAP-03` — Sai lệch chi tiết nhỏ trong bộ tài liệu `01..06`:** `01-PRD.md`, `02-SRS.md`, `05-Database-Design.md`, `06-API-Specification.yaml` vẫn để nhãn `v0.1 | Draft`; `05-Database-Design.md` ghi `notifications.payload jsonb` và `audit_logs.resource_id` trong khi `schema.prisma` thực tế dùng `notifications.message` + `outbox_event_id` và `audit_logs.target_type` + `target_id`; `02-SRS.md` (`NFR-04`) ghi AI timeout `60s` trong khi cấu hình mặc định ở code/`README.md` là `30000ms` (`30s`); `04-System-Design.md` dòng 19 còn chữ `(kế hoạch Sprint 4)` cho Socket.IO; `frontend/index.html` nạp Google Fonts từ CDN bên ngoài (cần lưu ý cho CSP, privacy và offline E2E).
4. **`DOC-GAP-04` — Song tồn tài liệu Design V1 và V2:** `docs/design/01..05-*.md` (V1) nằm cạnh `docs/design/frontend/design-system.md` (V2 đang áp dụng). Cần quy định rõ V2 là nguồn tham chiếu duy nhất cho UI/UX Standards.

### 5.4. Tooling & Environment Limitations

1. **`TOOL-LIM-01` — Chưa cài provider đo Code Coverage tự động:** `backend` và `frontend` dùng Vitest `5.1.2` nhưng chưa cài `@vitest/coverage-v8` hay `@vitest/coverage-istanbul`. Mọi yêu cầu coverage số học phải đặt Enforcement = `PLANNED` cho đến khi Project Owner duyệt cài đặt gói coverage.
2. **`TOOL-LIM-02` — Chưa tích hợp công cụ Accessibility & Performance tự động trong CI:** Chưa cài `@axe-core/playwright` hoặc `@lhci/cli` trong `devDependencies` (các đợt kiểm tra Lighthouse/A11y trước đây chạy qua Chrome DevTools/CLI bên ngoài).
3. **`TOOL-LIM-03` — Chưa có Security/Supply-Chain Scanners trong GitHub Actions:** Chưa cấu hình Dependabot/Renovate, secret scanning workflow, SAST (CodeQL/Semgrep) hay `npm audit` gate trong `.github/workflows/ci.yml`.
4. **`TOOL-LIM-04` — Không có dữ liệu Field RUM / CrUX / External APM:** Ứng dụng chưa có lượng người dùng thực tế đủ lớn trên production để có CrUX hay OpenTelemetry collector/Sentry. Các chỉ số Core Web Vitals field chỉ có thể đóng vai trò tham chiếu/SLO tương lai; kiểm chứng hiện tại phải dựa trên Lab measurements có kịch bản chuẩn hóa.
5. **`TOOL-LIM-05` — Các file test placeholder bị loại trừ:** `backend/vitest.config.ts` đang `exclude` 6 file test đặt chỗ từ giai đoạn đầu (đã được thay thế phần lớn bởi các suite `*.postgres.test.ts` và `task-attachments.test.ts`), và `frontend/vitest.config.ts` đang `exclude` `tests/unit/date.util.test.ts`.
6. **`AGENT-LIM-01` — Cơ chế nạp chỉ dẫn khác nhau giữa các Agent:**
   - `AGENTS.md` được các coding agent hỗ trợ chuẩn AGENTS.md tự động nạp ở cấp workspace.
   - `.agents/skills/<skill-name>/SKILL.md` nạp theo cơ chế on-demand skill dựa trên YAML frontmatter (`name`, `description`).
   - `.kiro/steering/*.md` sử dụng frontmatter `inclusion: always` hoặc `inclusion: auto` (và hỗ trợ `fileMatch` trong Kiro), nhưng **không** tự động nạp cho các agent ngoài Kiro. Do đó, `docs/quality/` phải là Single Source of Truth độc lập với Agent, còn `AGENTS.md`, `.agents/` và `.kiro/steering/` chỉ giữ vai trò thin pointer/routing.

### 5.5. Phân định ranh giới chống trùng lặp tài liệu (Overlap Prevention)

| Tài liệu hiện có | Vai trò giữ nguyên (Không sao chép sang `docs/quality/`) | Vai trò của `docs/quality/` |
|---|---|---|
| `docs/02-SRS.md` | Yêu cầu nghiệp vụ (`BR-*`), Functional Requirements (`FR-*`), ma trận role nghiệp vụ và NFR cấp sản phẩm. | Định nghĩa chuẩn chất lượng kỹ thuật chi tiết (`PERF-*`, `SEC-*`, ...), phương pháp đo, bằng chứng bắt buộc và liên kết ngược tới `NFR-*`. |
| `docs/04-System-Design.md` & `ADR-001` | Kiến trúc mục tiêu, sơ đồ hệ thống, cấu trúc module và quyết định kiến trúc. | `06-Architecture-Standards.md` quy định các tiêu chí kiểm chứng tuân thủ kiến trúc (`ARCH-*`), ngưỡng vi phạm và bằng chứng fitness test. |
| `docs/design/frontend/design-system.md` | Bảng màu, typography, spacing, radius, z-index tokens và quy cách component cụ thể. | `02-UI-UX-Standards.md` & `04-Accessibility-Standards.md` quy định tiêu chí nghiệm thu trải nghiệm, trạng thái giao diện, tương phản và khả năng tiếp cận tham chiếu tới Design System V2. |
| `docs/08-Test-Plan.md` | Danh mục kịch bản kiểm thử cụ thể của dự án (`TC-*`) và trạng thái thực thi hiện tại. | `14-Testing-Standards.md` quy định chính sách kiểm thử, phân tầng test, yêu cầu dữ liệu test và tiêu chí chất lượng cho mọi tính năng mới. |
| `AGENTS.md` & `.kiro/steering/` | Quy tắc điều phối ngắn gọn cho Agent khi nhận task. | Chứa toàn bộ nội dung chuẩn, governance, applicability, gates và templates. |

---

## 6. Đề xuất Thiết kế Web Quality Standards & QE Framework V2

### 6.1. Cấu trúc thư mục đề xuất

```text
docs/
├── quality/                                      # Single Source of Truth của Quality Framework
│   ├── README.md                                 # Điểm vào chính, hướng dẫn sử dụng & bảng Task Routing
│   ├── 00-Quality-Overview.md                    # Mô hình chất lượng, các trạng thái độc lập, môi trường đo & quy ước chung
│   ├── CHANGELOG.md                              # Lịch sử phiên bản framework (bắt đầu từ v0.1-draft)
│   ├── governance/
│   │   ├── Quality-Governance.md                 # Vai trò, quy trình thay đổi, chính sách regression & bằng chứng
│   │   ├── Applicability-Matrix.md               # Ma trận áp dụng theo miền/hạng mục kèm bằng chứng repo
│   │   ├── Waiver-Register.md                    # Sổ đăng ký ngoại lệ có thời hạn & danh mục cấm miễn trừ
│   │   └── Reference-Registry.md                 # Danh mục tiêu chuẩn tham chiếu đã xác minh nguồn & giới hạn
│   ├── templates/
│   │   ├── Requirement-Template.md               # Khuôn mẫu đặc tả requirement chuẩn
│   │   ├── Quality-Review-Template.md            # Khuôn mẫu rà soát chất lượng theo Task / PR / Sprint
│   │   └── Change-Proposal-Template.md           # Khuôn mẫu đề xuất thay đổi tiêu chuẩn / ngưỡng
│   ├── 01-Performance-Standards.md               # PERF-* (Batch B)
│   ├── 02-UI-UX-Standards.md                     # UX-*   (Batch B)
│   ├── 03-Security-Standards.md                  # SEC-*  (Batch A)
│   ├── 04-Accessibility-Standards.md             # A11Y-* (Batch B)
│   ├── 05-Code-Quality-Standards.md              # CODE-* (Batch C)
│   ├── 06-Architecture-Standards.md              # ARCH-* (Batch C)
│   ├── 07-Database-Standards.md                  # DB-*   (Batch C)
│   ├── 08-Reliability-Standards.md               # REL-*  (Batch D)
│   ├── 09-Scalability-Standards.md               # SCALE-*(Batch D)
│   ├── 10-Compatibility-Standards.md             # COMP-* (Batch E)
│   ├── 11-SEO-Standards.md                       # SEO-*  (Batch E)
│   ├── 12-Observability-Standards.md             # OBS-*  (Batch D)
│   ├── 13-AI-Quality-Standards.md                # AI-*   (Batch E)
│   ├── 14-Testing-Standards.md                   # TEST-* (Batch E)
│   ├── 15-Quality-Gates.md                       # QG-*   (Khung ở Phase 1, khóa liên kết ID ở cuối Phase 2)
│   ├── 16-Definition-of-Done.md                  # DoD    (Khung ở Phase 1, hoàn thiện ở cuối Phase 2)
│   ├── 17-Privacy-Standards.md                   # PRIV-* (Batch A)
│   └── 18-Supply-Chain-Standards.md              # SUPPLY-*(Batch A)
├── reports/
│   └── quality/                                  # Khung báo cáo kiểm toán chất lượng (Phase 4)
│       ├── README.md                             # Quy ước báo cáo chất lượng, an toàn môi trường test & roadmap QE
│       ├── Quality-Traceability-Matrix.md        # Khung truy vết Quality Req -> FR/NFR -> Sprint/Task -> TC -> Evidence
│       ├── templates/                            # Các biểu mẫu Audit, Gap Analysis, Domain Assessment & Final Report
│       ├── baselines/                            # Thư mục lưu kết quả Baseline Audit tương lai (chỉ tạo khung ở Phase 4)
│       └── assessments/                          # Thư mục lưu đánh giá định kỳ & CI/CD Integration Plan
└── sprints/
    └── quality-engineering/                      # Quản lý ngữ cảnh liên phiên của chương trình xây dựng Framework
        ├── README.md
        ├── Repository-Discovery-Report.md
        ├── Implementation-Plan.md
        ├── Progress.md
        └── Decision-Log.md
```

### 6.2. Ngôn ngữ, Quy ước Đặt tên & Requirement Schema đề xuất

- **Ngôn ngữ tài liệu:** Tiếng Việt kết hợp thuật ngữ kỹ thuật tiếng Anh chuẩn (nhất quán 100% với `AGENTS.md`, `docs/sprints/` và `docs/reports/`). Toàn bộ liên kết nội bộ dùng đường dẫn tương đối.
- **Requirement ID ổn định:** `<PREFIX>-<NNN>` (3 chữ số, ví dụ `SEC-001`, `PERF-001`), sử dụng đúng 17 tiền tố chuẩn: `PERF`, `UX`, `SEC`, `A11Y`, `CODE`, `ARCH`, `DB`, `REL`, `SCALE`, `COMP`, `SEO`, `OBS`, `AI`, `TEST`, `PRIV`, `SUPPLY`, `QG`. Không bao giờ đánh số lại hay tái sử dụng ID đã `DEPRECATED`/`RETIRED`.
- **Requirement Schema tinh gọn (dễ parse tự động bằng script kiểm chứng ở Phase 5):**
  - *Metadata cấp file (Header của mỗi file Standard):* Domain Prefix, Owner, Related Docs, Default Measurement Environment, Default Tools, Reference IDs.
  - *Bảng chuẩn cho từng Requirement (9 cột chuẩn hóa):*
    `ID` | `Requirement` | `Level` (`MUST`/`SHOULD`/`MAY`) | `Scope` | `Target Approval` (`REFERENCE`/`PROPOSED`/`APPROVED`/`TBD` hoặc `N/A`) | `Acceptance Criteria` | `Verification Method` | `Enforcement` (`AUTOMATED`/`MANUAL`/`PARTIAL`/`PLANNED`) | `Required Evidence`
  - *Khối ghi chú mở rộng bên dưới bảng (chỉ viết khi cần thiết):* Rationale, Target Source, Dependencies, Risk Notes, Non-waivable Flag / Exception Conditions.

### 6.3. Đánh giá Khả năng Áp dụng Ban đầu (Initial Applicability Assessment)

| Prefix | Quality Domain | Trạng thái đề xuất | Căn cứ từ Repository & Điều kiện áp dụng |
|---|---|---|---|
| `SEC` | Security | `APPLICABLE` | Đa người dùng, multi-tenant (`workspaces`/`projects`), JWT + Cookie auth, Socket.IO, S3 upload, AI API. Đề xuất mục tiêu tham chiếu **OWASP ASVS v5.0.0 Level 1 + chọn lọc các control Level 2** cho Auth, Session, Access Control/BOLA, File Upload, Logging và AI. |
| `PRIV` | Privacy & Data Protection | `APPLICABLE` | Xử lý email, họ tên hiển thị, nội dung công việc, tệp đính kèm và gửi prompt sang OpenAI/Gemini. Áp dụng nguyên tắc kỹ thuật theo **Luật BVDLCN 91/2025/QH15** & **NĐ 13/2023/NĐ-CP**; các yêu cầu GDPR đặt `CONDITIONAL` (chỉ kích hoạt khi phục vụ chủ thể dữ liệu tại EU/EEA). |
| `SUPPLY` | Supply Chain Security | `APPLICABLE` | Monorepo npm (`backend`, `frontend`, root), GitHub Actions, third-party SDKs (OpenAI, AWS S3, Prisma). SBOM ký số nâng cao đặt ở mức `MAY`/`CONDITIONAL` để tránh over-engineering. |
| `PERF` | Performance | `APPLICABLE` | SPA React 19 + REST API + Kanban 1.000 tasks + AI background jobs. Tách bạch Lab gates (pre-release) và Field CWV targets (`CONDITIONAL` khi có RUM/CrUX), kèm budget riêng cho AI jobs. |
| `UX` | UI/UX | `APPLICABLE` | Ứng dụng SaaS mật độ thông tin cao; ràng buộc trực tiếp vào Design System V2 và 5 CUJs, không tạo hệ thống token mới. |
| `A11Y` | Accessibility | `APPLICABLE` | Mục tiêu WCAG 2.2 AA đã được xác lập trong Design System V2 (`>= 4.5:1`, keyboard Kanban, focus management, reduced motion); kết hợp kiểm tra tự động và kiểm tra bàn phím/screen-reader thủ công. |
| `CODE` | Code Quality | `APPLICABLE` | TypeScript strict, ESLint v10, Prettier v3 cho cả `frontend` và `backend`. |
| `ARCH` | Architecture | `APPLICABLE` | Bảo vệ Feature-based Architecture (FE) và Modular Monolith + Clean Architecture (BE). Ghi nhận điều kiện chuyển tiếp (`CONDITIONAL`) cho 3 module Layered hiện hữu (`workspace`, `project`, `board`) để không ép refactor ngoài phạm vi. |
| `DB` | Database | `APPLICABLE` | PostgreSQL 17 + Prisma 7 (`15` bảng, custom SQL indexes/constraints, advisory locks, `FOR UPDATE`, backup/restore). |
| `REL` | Reliability | `APPLICABLE` | Graceful shutdown, health check `/health`, transactional outbox, lease-based AI worker, optimistic concurrency `409`, idempotent confirm. |
| `SCALE` | Scalability | `CONDITIONAL` | Áp dụng cho quy mô mục tiêu của FlowPilot AI (nhóm 3–15 người/workspace, single-process Node + Postgres). Các yêu cầu horizontal scaling (Redis adapter cho Socket.IO/rate-limit, tách worker process) đặt `CONDITIONAL` khi vượt ngưỡng tải mục tiêu. |
| `OBS` | Observability | `APPLICABLE` | Pino structured JSON logging, `x-request-id` correlation, secret redaction, `/health`. Distributed tracing (OpenTelemetry) đặt `CONDITIONAL`/`MAY` vì hiện tại là single monolith process. |
| `AI` | AI Quality & Safety | `APPLICABLE` | Tính năng cốt lõi `US-AI-01` (`OpenAiProvider`, `GeminiProvider`, `FakeAiProvider`, Zod schema validation, Human-in-the-loop, prompt safety, latency/token/cost budget). Các hạng mục RAG/Vector/Autonomous Agent tool-calling đặt `NOT_APPLICABLE` ở MVP hiện tại (theo `01-PRD.md`). |
| `TEST` | Testing | `APPLICABLE` | Quản trị chất lượng cho Unit, Integration (PostgreSQL), Architecture Fitness, Component (RTL), E2E (Playwright) và AI Evaluation, tham chiếu trực tiếp `docs/08-Test-Plan.md`. |
| `COMP` | Compatibility | `APPLICABLE` | Trình duyệt hiện đại (Evergreen Chromium/Edge, Firefox, Safari), dải viewport `360px–1920px`, tương thích ngược hợp đồng REST `/api/v1` & Socket.IO events. |
| `SEO` | Search Engine Optimization | `CONDITIONAL` | Trong `AppRouter.tsx`, `/` chuyển hướng sang `/dashboard` → `/login`; chỉ có `/login` và `/register` là public routes (chưa có marketing landing page). Do đó: áp dụng metadata cơ bản & kiểm soát chống lập chỉ mục (`noindex` / `robots.txt`) cho routes nội bộ; còn Sitemap/Structured Data/OpenGraph mở rộng đặt `CONDITIONAL` (chỉ kích hoạt khi dự án bổ sung public landing/docs pages). |
| `QG` | Quality Gates | `APPLICABLE` | Chuẩn hóa 6 cổng kiểm soát chất lượng xuyên suốt vòng đời phát triển từ Local Dev → Task → PR → Sprint → Release → Production Readiness. |

### 6.4. Nguồn Tiêu chuẩn Tham chiếu Đề xuất (Initial Reference Standards)

Sẽ được lập hồ sơ chi tiết kèm URL chính thức và giới hạn truy cập trong `Reference-Registry.md` ở Phase 1:

- **Mô hình chất lượng chung:** ISO/IEC 25010:2023 (ghi rõ trạng thái `OVERVIEW_VERIFIED` do văn bản gốc ISO có bản quyền thu phí, chỉ sử dụng phân nhóm đặc tính công khai).
- **Bảo mật & API & AI:** OWASP ASVS `v5.0.0`, OWASP Top 10 `2025`, OWASP API Security Top 10 `2023`, OWASP Top 10 for LLM Applications `2025`, NIST SSDF (SP 800-218).
- **Quyền riêng tư & Pháp lý:** Luật Bảo vệ dữ liệu cá nhân Việt Nam số `91/2025/QH15` (hiệu lực `01/01/2026`), Nghị định `13/2023/NĐ-CP`, GDPR (tham chiếu có điều kiện).
- **Hiệu năng, UI/UX & Accessibility:** Google Core Web Vitals (`web.dev` — LCP `<= 2.5s`, INP `<= 200ms`, CLS `<= 0.1` tại p75 field), W3C WCAG `2.2` Level AA, Nielsen's 10 Usability Heuristics.
- **Kiến trúc, Tin cậy, Quan sát & Chuỗi cung ứng:** Clean Architecture (Robert C. Martin) & `ADR-001` nội bộ, Google SRE Practices (SLI/SLO/Error Budgets phù hợp quy mô), OpenTelemetry Specification (tham chiếu quy ước ngữ nghĩa), SLSA / GitHub Actions Security Hardening.

---

## 7. Danh mục Quyết định cần Project Owner phê duyệt trước Phase 1

Chi tiết đầy đủ, phương án thay thế và đánh giá tác động của từng quyết định được ghi tại [Decision-Log.md](Decision-Log.md):

1. **`DEC-QE-001`:** Ngôn ngữ tài liệu (Tiếng Việt + thuật ngữ kỹ thuật tiếng Anh) và quy ước đường dẫn tương đối.
2. **`DEC-QE-002`:** Cấu trúc thư mục `docs/quality/`, `docs/reports/quality/` và giữ nguyên 18 file tiêu chuẩn tách theo miền để định tuyến gọn theo Task.
3. **`DEC-QE-003`:** Requirement Schema tinh gọn 9 cột và mô hình 5 nhóm trạng thái chất lượng độc lập.
4. **`DEC-QE-004`:** Mục tiêu xác minh bảo mật theo **OWASP ASVS v5.0.0 Level 1 + chọn lọc Level 2** (không áp đặt toàn bộ Level 2/3).
5. **`DEC-QE-005`:** Phạm vi tiêu chuẩn quyền riêng tư dựa trên nguyên tắc kỹ thuật của **Luật BVDLCN 91/2025/QH15 & NĐ 13/2023/NĐ-CP**, đặt GDPR ở mức `CONDITIONAL` và tách bạch ranh giới tư vấn pháp lý.
6. **`DEC-QE-006`:** Chiến lược Applicability cho 17 miền (đặc biệt là `SEO` `CONDITIONAL` cho ứng dụng SPA yêu cầu đăng nhập, `SCALE` `CONDITIONAL` cho single-node Modular Monolith và `AI` loại trừ RAG/Autonomous tools chưa có trong MVP).
7. **`DEC-QE-007`:** Cách xử lý các Architecture Gap & Documentation Gap hiện hữu (cơ chế grandfathering có điều kiện cho `workspace`, `project`, `board`; đồng bộ chọn lọc tài liệu lệch ở Phase 3, không sửa source code trong chương trình này).
8. **`DEC-QE-008`:** Chính sách phân tách ngưỡng tham chiếu bên ngoài vs ngưỡng dự án (`PROPOSED`) và trạng thái thực thi trung thực (`AUTOMATED`/`MANUAL`/`PARTIAL`/`PLANNED`) khi chưa cài thêm công cụ mới.
