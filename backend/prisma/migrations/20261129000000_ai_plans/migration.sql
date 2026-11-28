BEGIN;

CREATE TYPE "ai_plan_status" AS ENUM ('PENDING', 'GENERATING', 'READY', 'FAILED', 'CONFIRMED');

CREATE TABLE "ai_plans" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "requested_by" UUID NOT NULL,
    "brief" TEXT NOT NULL,
    "status" "ai_plan_status" NOT NULL DEFAULT 'PENDING',
    "draft" JSONB,
    "result_ids" JSONB,
    "error_code" TEXT,
    "lease_until" TIMESTAMPTZ(6),
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "ai_plans_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ai_plans_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "ai_plans_requested_by_fkey" FOREIGN KEY ("requested_by") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "ai_plans_brief_not_blank" CHECK ("brief" ~ '[^[:space:]]'),
    CONSTRAINT "ai_plans_attempts_non_negative" CHECK ("attempts" >= 0),
    CONSTRAINT "ai_plans_confirmed_results" CHECK (
        ("status" = 'CONFIRMED' AND "result_ids" IS NOT NULL AND jsonb_typeof("result_ids") = 'array')
        OR ("status" <> 'CONFIRMED' AND "result_ids" IS NULL)
    )
);

CREATE INDEX "ai_plans_project_id_idx" ON "ai_plans"("project_id");
CREATE INDEX "ai_plans_requested_by_idx" ON "ai_plans"("requested_by");
CREATE INDEX "ai_plans_status_lease_until_idx" ON "ai_plans"("status", "lease_until");

COMMIT;
