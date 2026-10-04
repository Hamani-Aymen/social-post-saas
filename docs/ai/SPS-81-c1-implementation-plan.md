# SPS-81 C1 — Implementation plan (post-G3)

**ADR:** [ADR-014](../adr/ADR-014-meta-marketing-seller-billed-boost.md) **Accepted**  
**Ledger:** [SPS-81-ads-publicisation-verification.md](./SPS-81-ads-publicisation-verification.md)  
**Probe:** [SPS-81-ov0-probe-evidence.md](./SPS-81-ov0-probe-evidence.md)

> **CREATE** stays off (`ADS_BOOST_CREATE_ENABLED` default `false`) until G7 PASS.  
> **`R-PROBE-TOKEN` revoke** gates G7a real create only — not these slices.  
> Prefer **small commits** (docs / backend / Flutter separate) on the one umbrella PR.

---

## Slice 1 — Schema and DB guarantees

- Prisma: `MetaAdAccount`, `PostBoost`, `PostBoostResolutionAudit`, idempotency record.
- `PostBoost`: dual statuses, `lifetimeBudgetMinor`, `accountCurrencyAtCreate`, `promotionObjectId` + source, fingerprint, Meta IDs, `updatedAt` progress clock, **`occupies_slot`**, optional **`freedByAuditId`**.
- Partial unique: `(post_id) WHERE occupies_slot`; one selected ad account per user.
- CHECKs:
  - `FAILED` ⇒ all Meta IDs NULL
  - `NOT (FAILED AND occupies_slot)`
  - `PENDING`/`CREATING` ⇒ `occupies_slot`
  - `occupies_slot=false` ⇒ zero-ID `FAILED` **or** `freedByAuditId IS NOT NULL`
- Audit: UPDATE/DELETE-rejecting trigger (or equivalent privilege revoke).
- **Test first:** Postgres integration asserting indexes, all CHECKs, trigger; attempt to free a slot without proof must be rejected by the DB.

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
| `FAILED` + `occupies_slot=true` | DB CHECK rejects |
| Auto slot-free on `V-TERMINAL` | Audit + `freedByAuditId` + flag same transaction |
| `UNMAPPED` | Occupies; no activation |
| Preflight error map | All cases + unknown → `META_UNAVAILABLE` |
| Absent objectives | Neither pass nor fail |
| Bare video id form | `POST_PLATFORM_ID_MISSING` |
| Kill switch off | `ADS_BOOST_CREATE_DISABLED`; no `PostBoost` |
| Money | Overflow / zero-decimal / empty cap map boot-fail |
| Audit table | UPDATE/DELETE rejected |

**Start:** Slice 1 integration test (indexes / CHECK / trigger). Real Marketing create mapping waits for **G7a**.
