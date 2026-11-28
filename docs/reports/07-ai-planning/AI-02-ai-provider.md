# AI-02 — AI Provider và kiểm tra structured output

## 1. Thông tin Task

- Sprint 10 · 2026-11-29 · `COMPLETED`
- FR-AI-01 và UC-AI-01. Bằng chứng từ Vitest, PostgreSQL regression và OpenAI SDK với HTTP giả lập.

## 2. Tóm tắt triển khai

Định nghĩa `AiProvider` trong application layer. Hỗ trợ `OpenAiProvider` (Responses API + Structured Outputs), `GeminiProvider` (REST `generateContent` + JSON `responseSchema`) và `FakeAiProvider` trả dữ liệu cố định phục vụ kiểm thử.

## 3. File thay đổi

| File | Action | Description |
|---|---|---|
| `backend/src/modules/ai/application/` | Thêm | Port, prompt và Zod validator. |
| `backend/src/modules/ai/infrastructure/` | Thêm / Cập nhật | OpenAI adapter, Gemini adapter (`gemini.provider.ts`), fake provider và factory. Thay các placeholder integration cũ. |
| `backend/.env.example`, `backend/package.json`, `backend/package-lock.json` | Cập nhật | Cấu hình `AI_PROVIDER` (`openai`, `gemini`, `fake`) và OpenAI SDK 6.49.0. |
| `backend/tests/unit/ai-output.validator.test.ts`, `backend/tests/architecture/clean-architecture.test.ts`, `backend/vitest.config.ts` | Cập nhật | Kiểm thử output, OpenAI/Gemini HTTP giả lập và dependency rules. |

## 4. Quyết định kỹ thuật

- Hỗ trợ `AI_PROVIDER=openai` hoặc `AI_PROVIDER=gemini` (cần `AI_API_KEY`, `AI_MODEL` và tùy chọn `AI_TIMEOUT_MS` mặc định 30 giây). Fake cần chọn rõ `AI_PROVIDER=fake`.
- `GeminiProvider` gọi endpoint `v1beta/models/{model}:generateContent` với header `x-goog-api-key`, `responseMimeType: "application/json"`, `responseSchema` khớp schema task, lọc bỏ phần `thought` trước khi parse và dùng `AbortSignal.timeout`.
- Structured Outputs yêu cầu JSON theo schema. Backend kiểm tra lại 1–30 task, title có nội dung, priority, số giờ không âm và ngày hợp lệ. Schema bám payload confirm hiện có.
- Timeout và các lỗi đầu ra được phân loại để worker xử lý. OpenAI SDK dùng `maxRetries: 0` (`store: false`), Gemini `fetch` không retry. Chỉ gửi brief của người dùng.
- Tham chiếu [OpenAI Structured Outputs](https://developers.openai.com/api/docs/guides/structured-outputs).

## 5. Kết quả kiểm chứng

| Check | Command or Evidence | Status |
|---|---|---|
| Kiểm thử AI-02 | `vitest run tests/unit/ai-output.validator.test.ts` · 15/15 (gồm OpenAI & Gemini HTTP giả lập) | PASSED |
| Kiểm tra backend | `typecheck`, `lint`, `format`, `build` | PASSED |
| Architecture Fitness | `test:architecture` · 5/5 | PASSED |
| Backend regression | `npm test -- --no-file-parallelism` với `REQUIRE_TEST_DATABASE=1` · 158/158 | PASSED |
| OpenAI / Gemini API thật và GitHub Actions | Cấu hình model và API key chưa có trong môi trường. HTTP kiểm thử được giả lập. | NOT VERIFIED |

## 6. Acceptance Criteria

| Criterion | Status | Notes |
|---|---|---|
| Fake provider cho kết quả hợp lệ và ổn định | PASSED | Kiểm thử hai brief. |
| JSON sai hoặc timeout trả lỗi có kiểm soát | PASSED | Gồm JSON hỏng, 31 task, ngày sai, refusal, response thiếu dữ liệu và SDK abort do timeout. |
| SDK gửi schema và parse output | PASSED | Kiểm tra request và kết quả qua SDK với HTTP giả lập. |

## 7. Vấn đề và blocker

- Khi kiểm thử OpenAI thật, môi trường cần API key và model hỗ trợ Structured Outputs.

## 8. Ghi chú cho developer

- AI-03 sẽ khởi tạo provider và nối vào worker/API. AI-04 kiểm tra quyền và tạo task lúc confirm.

## 9. Task tiếp theo

[AI-03 — AI Plan API và worker](../../sprints/sprint-10-ai-planning/tasks/AI-03.md)
