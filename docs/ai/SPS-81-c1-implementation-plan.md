# SPS-81 C1 — Implementation plan (post-G3)

**ADR:** [ADR-014](../adr/ADR-014-meta-marketing-seller-billed-boost.md) **Accepted**  
**Ledger:** [SPS-81-ads-publicisation-verification.md](./SPS-81-ads-publicisation-verification.md)  
**Probe:** [SPS-81-ov0-probe-evidence.md](./SPS-81-ov0-probe-evidence.md)

> **CREATE** stays off (`ADS_BOOST_CREATE_ENABLED` default `false`) until G7 PASS.  
> **`R-PROBE-TOKEN` revoke** gates G7a real create only — not these slices.  
> Prefer **small commits** (docs / backend / Flutter separate) on the one umbrella PR.  
> **Docs freeze (owner Cap B, 2026-10-04):** after the freeze commit lands, no further dual-LLM docs absorbs unless Slice 1 implementation forces an ADR conflict.

---

## Slice 1 — Schema and DB guarantees

- Prisma: `MetaAdAccount`, `PostBoost`, `PostBoostResolutionAudit`, idempotency record.
- Explicit `@map` for snake_case columns (`occupies_slot`, `freed_by_audit_id`, …).
- `PostBoost`: dual statuses, money/fingerprint/Meta IDs, `updatedAt`, **`occupiesSlot`**, **`freedByAuditId`**.
- Partial unique: `(post_id) WHERE occupies_slot`; one selected ad account per user.
- CHECKs: FAILED⇒null IDs; NOT (FAILED∧occupies); PENDING/CREATING⇒occupies; free only with zero-ID FAILED **or** `freedByAuditId`.
- Composite FK: audit free-proof must reference an audit row for **this** `post_boost_id`.
- **Free txn insert order:** insert audit row first, then UPDATE boost (`freedByAuditId` + `occupies_slot=false`) — reverse order fails the composite FK.
- Audit: `resolutionEvidenceRef` NOT NULL + non-empty CHECK; UPDATE/DELETE-rejecting trigger.
- Trigger: reject `occupies_slot` false→true (no re-occupy).
- FKs to `Post`/`User`: **`onDelete: Restrict`**; hard-delete of post/user with boosts refused (soft-delete/archive later).
- **`ENDED` free:** delivery `ENDED` frees only via `system_reconcile` audit + `freedByAuditId` (ADR amend); integration test row required.
- **`progressAt`:** stale clock column; CAS-before-Meta bumps it (not `@updatedAt`).
- Money CHECKs in SQL: positive daily/duration, lifetime = daily × days, currency string length = 3 (shape only; allow-list stays in domain/config).
- **Never `prisma db push`** on this schema — it would drop raw CHECKs/triggers/partial indexes. Integration DB = `prisma migrate deploy` only.
- **Role:** migration does not create `sps_runtime` or set a password; harness/ops create the role, then GRANTs apply if present. Not a full Nest `DATABASE_URL` role yet.
- **Test as `sps_runtime`:** harness creates role first; admin separately proves append-only trigger.
- **Test DB guard:** localhost + name contains `test`, or `SPS_INTEGRATION_ALLOW_DEV_DB=1` (TRUNCATE of all boost tables acknowledged).
- **Test first:** Postgres integration for each invariant, including: free without proof; free with foreign boost’s audit id; re-occupy flip; parent delete with boost history; ENDED free with audit; audit-then-update order; constraint-name asserts + positive controls.

## Slice 2 — Pure domain

- Money: BigInt mul, overflow reject, per-currency exponents (incl. zero-decimal).
- Total `Ad.effective_status` → `deliveryStatus` + `UNMAPPED`.
- CAS repository method (`expectedStatus` in WHERE); stale `120s+60s` pure function.

## Slice 3 — Port, fake, config

- `MetaMarketingPort` interface only (no real create payload yet).
- `FakeMetaMarketingAdapter`: fail / timeout / crash / any Meta code+subcode per step.
- `FACEBOOK_ADAPTER` selects Graph **and** Marketing (boot-fail if diverge).
- `ADS_BOOST_CREATE_ENABLED` default false; currency-cap map boot validation.

## Slice 4 — Use cases

- Select ad account.
- Preflight (Page + User token kinds; full error map incl. unclassified → `META_UNAVAILABLE`).
- Boost orchestration: `PENDING` + `occupies_slot=true`, CAS before every Meta call, persist IDs, activate step-by-step.
- Stale→`UNKNOWN` on GET/POST; read-only reconcile; idempotency replay; 60s refresh.
- Mid-chain User auth failure → lifecycle + reauth hint (not bare reauth).

## Slice 5 — HTTP and OAuth

- DTOs + endpoints.
- Ads scopes on OAuth URL (forced reconnect expected; no probe-parity claim before G7a).

## Slice 6 — Flutter

- Boost CTA, confirm sheet, currency formatting tests, Dio receive ≥150s, one idempotency key per intent.
- UI: preflight retry vs create-chain “checking” (phase from response).
- OpenAPI client regen if used.

---

## G6 tests → ADR rules

| Test | ADR rule |
|------|----------|
| Two concurrent inserts, different keys | One wins; loser `BOOST_ALREADY_IN_PROGRESS`; no pre-check |
| Same-key replay | Existing row; no second slot |
| Crash mid-chain → GET/POST | Stale → `UNKNOWN`, never `FAILED` |
| Late handler after stale flip | CAS fails; no further Meta |
| Flip between campaign and ad-set activate | Ad set never activates |
| Reconcile half-activated hierarchy | Zero activate calls |
| Persist fail after Meta success | `UNKNOWN`, not `FAILED` |
| Zero-ID definitive first reject (incl. first-create auth) | `FAILED`; `occupies_slot=false`; reauth hint when auth |
| Mid-chain auth with persisted IDs | `CLEANUP_REQUIRED` + reauth hint |
| Free slot without proof | DB CHECK rejects |
| Free with another boost’s audit id | Composite FK / CHECK rejects |
| Re-occupy (`occupies_slot` false→true) | Trigger rejects |
| Hard-delete Post/User with boost history | Restrict; refuses cleanly |
| `FAILED` + `occupies_slot=true` | DB CHECK rejects |
| First-create timeout (no auth body) | `UNKNOWN`, not `FAILED` |
| First-create auth body (190-class), zero IDs | `FAILED` + free |
| Auto slot-free on `V-TERMINAL` | Audit + `freedByAuditId` + flag same transaction |
| `UNMAPPED` | Occupies; no activation |
| Preflight error map | All cases + unknown → `META_UNAVAILABLE` |
| Absent objectives | Neither pass nor fail |
| Bare video id form | `POST_PLATFORM_ID_MISSING` |
| Kill switch off | `ADS_BOOST_CREATE_DISABLED`; no `PostBoost` |
| Money | Overflow / zero-decimal / empty cap map boot-fail |
| Audit table | UPDATE/DELETE rejected |

**Start:** Slice 1 integration test (indexes / CHECK / trigger). Real Marketing create mapping waits for **G7a**.
