-- SPS-81 C1 / ADR-014: Meta Marketing boost schema + DB-enforced slot/audit guards.
-- Prisma cannot express partial uniques, CHECKs, or these triggers.
-- NEVER `prisma db push` after this migration — it would drop the raw guards.
-- Integration tests must build the DB with `prisma migrate deploy` only.
--
-- Role note: this migration does NOT CREATE ROLE or set passwords.
-- Ops / test harness creates `sps_runtime` with a secret; GRANTs apply only if the role exists.

-- Enums
CREATE TYPE "PostBoostProvisioningStatus" AS ENUM (
  'PENDING',
  'CREATING',
  'SUCCEEDED',
  'FAILED',
  'UNKNOWN',
  'CLEANUP_REQUIRED'
);

CREATE TYPE "PostBoostDeliveryStatus" AS ENUM (
  'NONE',
  'UNKNOWN',
  'IN_REVIEW',
  'ACTIVE',
  'PAUSED',
  'REJECTED',
  'ENDED',
  'WITH_ISSUES',
  'CAMPAIGN_PAUSED',
  'ADSET_PAUSED',
  'ARCHIVED',
  'DELETED',
  'UNMAPPED'
);

CREATE TYPE "PostBoostAuditResolvedBy" AS ENUM (
  'system_reconcile',
  'human_runbook'
);

-- Tables
CREATE TABLE "meta_ad_accounts" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "meta_ad_account_id" TEXT NOT NULL,
    "name" TEXT,
    "currency" TEXT NOT NULL,
    "is_selected" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "meta_ad_accounts_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "post_boosts" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "post_id" TEXT NOT NULL,
    "meta_ad_account_id" TEXT NOT NULL,
    "provisioning_status" "PostBoostProvisioningStatus" NOT NULL,
    "delivery_status" "PostBoostDeliveryStatus" NOT NULL DEFAULT 'NONE',
    "occupies_slot" BOOLEAN NOT NULL,
    "freed_by_audit_id" TEXT,
    "daily_spend_target_minor" BIGINT NOT NULL,
    "duration_days" INTEGER NOT NULL,
    "lifetime_budget_minor" BIGINT NOT NULL,
    "account_currency_at_create" TEXT NOT NULL,
    "contract_version" INTEGER NOT NULL,
    "request_fingerprint" TEXT NOT NULL,
    "promotion_object_id" TEXT NOT NULL,
    "promotion_object_source" TEXT NOT NULL,
    "meta_campaign_id" TEXT,
    "meta_ad_set_id" TEXT,
    "meta_ad_creative_id" TEXT,
    "meta_ad_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "progress_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "post_boosts_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "post_boost_resolution_audits" (
    "id" TEXT NOT NULL,
    "post_boost_id" TEXT NOT NULL,
    "resolved_by" "PostBoostAuditResolvedBy" NOT NULL,
    "resolution_evidence_ref" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "post_boost_resolution_audits_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "boost_idempotency_keys" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "post_id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "request_fingerprint" TEXT NOT NULL,
    "post_boost_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expires_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "boost_idempotency_keys_pkey" PRIMARY KEY ("id")
);

-- Indexes / uniques (Prisma-managed shape)
CREATE UNIQUE INDEX "meta_ad_accounts_user_id_meta_ad_account_id_key"
  ON "meta_ad_accounts"("user_id", "meta_ad_account_id");
CREATE INDEX "meta_ad_accounts_user_id_idx" ON "meta_ad_accounts"("user_id");

CREATE UNIQUE INDEX "post_boosts_freed_by_audit_id_id_key"
  ON "post_boosts"("freed_by_audit_id", "id");
CREATE INDEX "post_boosts_user_id_idx" ON "post_boosts"("user_id");
CREATE INDEX "post_boosts_post_id_idx" ON "post_boosts"("post_id");

CREATE UNIQUE INDEX "post_boost_resolution_audits_id_post_boost_id_key"
  ON "post_boost_resolution_audits"("id", "post_boost_id");
CREATE INDEX "post_boost_resolution_audits_post_boost_id_idx"
  ON "post_boost_resolution_audits"("post_boost_id");

CREATE UNIQUE INDEX "boost_idempotency_keys_post_boost_id_key"
  ON "boost_idempotency_keys"("post_boost_id");
CREATE UNIQUE INDEX "boost_idempotency_keys_user_id_post_id_key_key"
  ON "boost_idempotency_keys"("user_id", "post_id", "key");
CREATE INDEX "boost_idempotency_keys_user_id_post_id_idx"
  ON "boost_idempotency_keys"("user_id", "post_id");

-- Parent FKs (Restrict — hard-delete refused while boost history exists)
ALTER TABLE "meta_ad_accounts"
  ADD CONSTRAINT "meta_ad_accounts_user_id_fkey"
  FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "post_boosts"
  ADD CONSTRAINT "post_boosts_user_id_fkey"
  FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "post_boosts"
  ADD CONSTRAINT "post_boosts_post_id_fkey"
  FOREIGN KEY ("post_id") REFERENCES "Post"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "post_boosts"
  ADD CONSTRAINT "post_boosts_meta_ad_account_id_fkey"
  FOREIGN KEY ("meta_ad_account_id") REFERENCES "meta_ad_accounts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "post_boost_resolution_audits"
  ADD CONSTRAINT "post_boost_resolution_audits_post_boost_id_fkey"
  FOREIGN KEY ("post_boost_id") REFERENCES "post_boosts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "boost_idempotency_keys"
  ADD CONSTRAINT "boost_idempotency_keys_user_id_fkey"
  FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "boost_idempotency_keys"
  ADD CONSTRAINT "boost_idempotency_keys_post_boost_id_fkey"
  FOREIGN KEY ("post_boost_id") REFERENCES "post_boosts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Composite free-proof FK: audit must belong to THIS boost
ALTER TABLE "post_boosts"
  ADD CONSTRAINT "post_boosts_freed_by_audit_ownership_fkey"
  FOREIGN KEY ("freed_by_audit_id", "id")
  REFERENCES "post_boost_resolution_audits"("id", "post_boost_id")
  ON DELETE RESTRICT ON UPDATE CASCADE;

-- ---------------------------------------------------------------------------
-- ADR-014 raw guards (not expressible in Prisma schema)
-- ---------------------------------------------------------------------------

-- One occupying boost slot per post
CREATE UNIQUE INDEX "post_boosts_one_occupying_slot_per_post"
  ON "post_boosts" ("post_id")
  WHERE "occupies_slot" = TRUE;

-- One selected Meta ad account per user
CREATE UNIQUE INDEX "meta_ad_accounts_one_selected_per_user"
  ON "meta_ad_accounts" ("user_id")
  WHERE "is_selected" = TRUE;

-- FAILED ⇒ all Meta object IDs NULL
ALTER TABLE "post_boosts"
  ADD CONSTRAINT "post_boosts_failed_implies_null_meta_ids"
  CHECK (
    NOT (
      "provisioning_status" = 'FAILED'
      AND (
        "meta_campaign_id" IS NOT NULL
        OR "meta_ad_set_id" IS NOT NULL
        OR "meta_ad_creative_id" IS NOT NULL
        OR "meta_ad_id" IS NOT NULL
      )
    )
  );

-- FAILED never occupies
ALTER TABLE "post_boosts"
  ADD CONSTRAINT "post_boosts_failed_never_occupies"
  CHECK (NOT ("provisioning_status" = 'FAILED' AND "occupies_slot" = TRUE));

-- In-flight always occupies
ALTER TABLE "post_boosts"
  ADD CONSTRAINT "post_boosts_inflight_always_occupies"
  CHECK (
    NOT (
      "provisioning_status" IN ('PENDING', 'CREATING')
      AND "occupies_slot" = FALSE
    )
  );

-- Free only with proof: zero-ID FAILED OR audit-backed free
ALTER TABLE "post_boosts"
  ADD CONSTRAINT "post_boosts_free_requires_proof"
  CHECK (
    "occupies_slot" = TRUE
    OR "provisioning_status" = 'FAILED'
    OR "freed_by_audit_id" IS NOT NULL
  );

-- Money / currency guards
ALTER TABLE "post_boosts"
  ADD CONSTRAINT "post_boosts_daily_spend_positive"
  CHECK ("daily_spend_target_minor" > 0);

ALTER TABLE "post_boosts"
  ADD CONSTRAINT "post_boosts_duration_positive"
  CHECK ("duration_days" > 0);

ALTER TABLE "post_boosts"
  ADD CONSTRAINT "post_boosts_lifetime_equals_daily_times_days"
  CHECK ("lifetime_budget_minor" = "daily_spend_target_minor" * "duration_days");

ALTER TABLE "post_boosts"
  ADD CONSTRAINT "post_boosts_currency_length_3"
  CHECK (char_length("account_currency_at_create") = 3);

-- Audit evidence must be non-empty
ALTER TABLE "post_boost_resolution_audits"
  ADD CONSTRAINT "post_boost_resolution_audits_evidence_nonempty"
  CHECK (char_length(btrim("resolution_evidence_ref")) > 0);

-- No re-occupy: occupies_slot false → true rejected
CREATE OR REPLACE FUNCTION post_boosts_reject_reoccupy()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF OLD.occupies_slot = FALSE AND NEW.occupies_slot = TRUE THEN
    RAISE EXCEPTION 'post_boosts: occupies_slot cannot flip false → true (P-REOCCUPY)'
      USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER post_boosts_no_reoccupy
  BEFORE UPDATE ON "post_boosts"
  FOR EACH ROW
  EXECUTE PROCEDURE post_boosts_reject_reoccupy();

-- Append-only audit (UPDATE/DELETE rejected for all roles)
CREATE OR REPLACE FUNCTION post_boost_resolution_audits_append_only()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'post_boost_resolution_audits: append-only (UPDATE/DELETE forbidden)'
    USING ERRCODE = 'insufficient_privilege';
END;
$$;

CREATE TRIGGER post_boost_resolution_audits_no_update
  BEFORE UPDATE ON "post_boost_resolution_audits"
  FOR EACH ROW
  EXECUTE PROCEDURE post_boost_resolution_audits_append_only();

CREATE TRIGGER post_boost_resolution_audits_no_delete
  BEFORE DELETE ON "post_boost_resolution_audits"
  FOR EACH ROW
  EXECUTE PROCEDURE post_boost_resolution_audits_append_only();

-- ---------------------------------------------------------------------------
-- Optional GRANTs when sps_runtime already exists (created by ops / test harness)
-- Boost-scoped only — not a full Nest app role.
-- ---------------------------------------------------------------------------
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'sps_runtime') THEN
    GRANT USAGE ON SCHEMA public TO sps_runtime;

    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE "User" TO sps_runtime;
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE "Post" TO sps_runtime;
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE "meta_ad_accounts" TO sps_runtime;
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE "post_boosts" TO sps_runtime;
    GRANT SELECT, INSERT ON TABLE "post_boost_resolution_audits" TO sps_runtime;
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE "boost_idempotency_keys" TO sps_runtime;

    GRANT USAGE ON TYPE "PostBoostProvisioningStatus" TO sps_runtime;
    GRANT USAGE ON TYPE "PostBoostDeliveryStatus" TO sps_runtime;
    GRANT USAGE ON TYPE "PostBoostAuditResolvedBy" TO sps_runtime;
  END IF;
END
$$;
