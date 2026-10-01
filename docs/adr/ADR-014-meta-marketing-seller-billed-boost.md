# ADR-014: Meta Marketing seller-billed boost (C1)

**Date:** 2026-10-01  
**Status:** Proposed  
**Deciders:** Product owner (Aymen Hamani) + engineering  
**Ticket:** [SPS-81](https://hamaniaymen123.atlassian.net/browse/SPS-81)  
**Branch:** `feature/SPS-81-w1-ads-package-c-ads-publicisation-umbrella`  
**Verification:** [`docs/ai/SPS-81-ads-publicisation-verification.md`](../ai/SPS-81-ads-publicisation-verification.md)  
**Probe evidence:** [`docs/ai/SPS-81-ov0-probe-evidence.md`](../ai/SPS-81-ov0-probe-evidence.md)

> **G3 Accept blocked** until OV-0a probe matrix is filled and P-TYPES has no UNRESOLVED types.  
> **No `src/`** until Status = Accepted.

---

## Context

Owner ordered Package **C → B → A** after SPS-76. Package C friend-beta slice is **C1**: seller-billed Meta Marketing boost of an **existing published Facebook Page post**. Full DZD/USDT publicisation proxy remains **C3 / [SPS-63](https://hamaniaymen123.atlassian.net/browse/SPS-63)** (legal gate). Learning roadmap is Phase 2 — no Redis/BullMQ.

Current Graph pin in-repo is **`v25.0`**. Marketing C1 retains that pin intentionally; **v26.0** (newer) is a paired residual, not a C1 migrate prerequisite. Claims about Meta Access Tier Limited/Full (May 2026 rename) and version dates must cite **dated sources** in the ledger — treat summary lines as unverified until cited.

---

## Decision

### Product locks (`P-*`) — LOCKED for G3 (after probe types)

| ID | Lock |
|----|------|
| P-BILL | Seller’s Meta ad account is billed; no DZD/USDT custody |
| P-TRIG | Boost existing published `PostTarget` only; never drafts |
| P-TYPES | Types = OV-0a **VERIFIED eligible** only; UNRESOLVED excluded or owner-resolved before Accept |
| P-SEQ | Package order C→B→A; no B/A on this branch |
| P-SYNC | Synchronous Nest orchestration; no Redis/BullMQ |
| P-UX-BUDGET | Input: `dailySpendTargetMinor` + `durationDays` (planning; not exact daily Meta spend) |
| P-UX-CONFIRM | Confirm sheet: daily target, duration, derived lifetime; copy = **configured budget** unless spend_cap proven; format by currency exponent (incl. zero-decimal) |
| P-UX-CTA | Boost CTA on published list/history (not create-mode editor primary) |
| P-TARGET | Friend-beta: Algeria (`DZ`), age 18–65, Facebook feed only (product intent) |
| P-1ACCT | Max one selected Meta ad account |
| P-1BOOST | One occupying boost slot per post |
| P-NO-HARD-CAP | **No hard seller spending guarantee** unless Ad Set `lifetime_spend_cap` verified and applied |
| P-CREATE-FLAG | `ADS_BOOST_CREATE_ENABLED` default `false`; enable only after **G7 PASS** (not ACCEPTED_RESIDUAL) |
| P-RESOLVE | Ambiguous UNKNOWN/UNMAPPED → manual runbook + `PostBoostResolutionAudit`; clear terminal → auto-refresh may free slot |
| P-REOCCUPY | Once slot is freed, seller creates a **new** C1 boost; old Meta hierarchy is **not reused**. If seller resumes the old ad in Ads Manager after free → **accepted residual**: two delivering ads possible; friend-beta accepts residual (document in ledger). Optional later: watch freed hierarchy (out of C1 MVP) |
| P-NO-FALLBACK | All-types fail / redesign → owner decision; **never** automatic `object_story_spec` |
| P-OWNER | Decision owner for all-fail / UNRESOLVED: **Aymen Hamani** |

### Provider contract (`V-*`) — PROPOSED until G7a/G7b

| ID | Proposed | Verify at |
|----|----------|-----------|
| V-OBJ | Campaign `objective=OUTCOME_ENGAGEMENT` | G7a |
| V-OPT | Ad set `optimization_goal=POST_ENGAGEMENT` | G7a |
| V-DEST | `destination_type=ON_POST` | G7a |
| V-PROM-OBJ | `promoted_object={page_id}` | G7a |
| V-BILL | `billing_event=IMPRESSIONS` | G7a |
| V-BID | `bid_strategy=LOWEST_COST_WITHOUT_CAP` | G7a |
| V-SAC | `special_ad_categories=[]` | G7a |
| V-LIFE | Ad Set `lifetime_budget` = derived minor | G7a |
| V-CAP | Ad Set `lifetime_spend_cap` optional | G7a |
| V-START | Account-TZ calendar days; start offset if past-start rejected | G7a |
| V-FLAGS | Explicit targeting/placement (no “Meta defaults”) | G7a |
| V-CREATIVE | Exact creative field for `promotionObjectId` | G7a — **not assumed** |
| V-OBJ-MAP | `allowed_advertising_objectives` → C1 enums evidence table | OV-0a + G7a |
| V-ELIG | Preflight fields on `v25.0` | OV-0a; runtime always |
| V-TERMINAL | Ad (+ parents) statuses that auto-prove non-delivery for slot-free | G7b |

**Rule:** Docs-only review cannot mark any `V-*` VERIFIED.

### Port / adapters / API version

- New **`MetaMarketingPort`** (ISP); do not extend `FacebookPort`.
- `FACEBOOK_ADAPTER=fake|real` selects **both** Graph and Marketing adapters; boot-fail if diverge.
- Graph/Marketing HTTP: **`v25.0`**. Evidence hierarchy: live `v25.0` response > version-pinned v25 artifact > current docs with explicit equivalence > SDK/Postman context only.

### Tokens / OAuth

- Marketing + eligibility: **user** long-lived token (`FacebookAuth` after G3 scope change). Page token alone insufficient.
- Probe uses **manual** ads-class token (same Meta app); G7a proves FacebookAuth parity after scopes land.
- Scopes add `ads_management` + `ads_read`; `business_management` OUT unless proven. Expired/missing → `META_REAUTH_REQUIRED`.

### Promotion model

```text
platformPostId
  → GET eligibility fields (v25.0)
  → promotionObjectId + promotionObjectSource (immutable for PostBoost)
  → G7a proves Marketing creative encoding
```

Never assert `promotable_id == object_story_id` without G7a.

### Money

```text
lifetimeBudgetMinor = dailySpendTargetMinor × durationDays
```

Integer mul; overflow reject; no FX. Meta: **Ad Set** `lifetime_budget`. Caps: per-currency map; boot-fail if empty. Currency re-read at create.

### Dual status

- `provisioningStatus`: PENDING | CREATING | SUCCEEDED | FAILED | UNKNOWN | CLEANUP_REQUIRED  
- `deliveryStatus`: closed list + **UNMAPPED** (fail-closed; occupies slot). SoT list in this ADR; ledger links.

**Authoritative delivery signal:** Meta **Ad.`effective_status`**. Campaign/Ad Set statuses are parent constraints. Precedence table verified G7a/G7b.

**FAILED:** only definitive Meta rejection of **first** create with zero Meta IDs. Persist/timeout ambiguity → UNKNOWN (never downgrade potential Meta success to FAILED).

**Create:** all PAUSED → persist IDs → configure ACTIVE (campaign → adset → ad). **No-premature-activation** invariant. 120s = create+configure acceptance, not review→effective ACTIVE.

**REJECTED / DISAPPROVED:** occupies slot until auto-refresh proves non-delivery (`V-TERMINAL` + parents) writing `PostBoostResolutionAudit` (`resolvedBy=system_reconcile`), or manual audit for ambiguous cases.

### Uniqueness / audit / DB

- Slot free: zero-ID FAILED | ENDED | audited/auto non-delivery proof.  
- Raw SQL partial unique indexes; CHECK `FAILED ⇒ all Meta IDs NULL`.  
- **`PostBoostResolutionAudit`** append-only (trigger or revoke UPDATE/DELETE); G6 asserts.

### Idempotency / kill switch / refresh

- Idempotency-Key required; fingerprint includes lifetime budget + account + duration + contractVersion; TTL ≥24h; after TTL, slot still blocks duplicates.  
- Dio receive ≥150s; timeout → same key + GET + checking UI.  
- `ADS_BOOST_CREATE_ENABLED` creation-only (default false). Manual delivery stop = Ads Manager.  
- GET refresh min interval: **60s** per boost.

### Flutter / API surfaces (post-G3)

- Endpoints: list/select ad accounts; `POST /posts/:id/boost`; `GET /posts/:id/boosts`.  
- Boost CTA: published list/history.

---

## Consequences

- **Positive:** Financial/safety semantics explicit; provider assumptions gated; C1 ≠ C3.  
- **Negative:** Friend-beta residual if old Meta ads resumed after slot free (P-REOCCUPY). Probe + G7a required before enablement. Token encryption still SPS-34.  
- **Learning:** Meta Marketing API authorization; Page post promotion fields; Ad Set budget fields; ADR-010/012.

## Alternatives rejected

| Option | Why |
|--------|-----|
| C0 deep-link only | Owner: too thin |
| C2 DZD display | Deferred |
| C3 proxy | SPS-63 legal |
| Extend FacebookPort | ISP violation |
| BullMQ status poller | Phase 2 |
| Force Graph v26 for C1 | Intentional v25 pin |
| Automatic object_story_spec | New product decision required |
| ACCEPTED_RESIDUAL enables CREATE | Evidence semantics |

## References

- Probe: [`SPS-81-ov0-probe-evidence.md`](../ai/SPS-81-ov0-probe-evidence.md)  
- Ledger: [`SPS-81-ads-publicisation-verification.md`](../ai/SPS-81-ads-publicisation-verification.md)  
- Related: ADR-010, ADR-012, SPS-63, learning-roadmap Phase 2  
- Meta citations: add **retrieval dates** in ledger when locking Access Tier / version claims
