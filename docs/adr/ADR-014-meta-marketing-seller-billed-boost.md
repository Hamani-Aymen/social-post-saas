# ADR-014: Meta Marketing seller-billed boost (C1)

**Date:** 2026-10-01  
**Status:** Accepted  
**Accepted:** 2026-10-04 (owner: Aymen Hamani — chat **G3 Accept**)  
**Deciders:** Product owner (Aymen Hamani) + engineering  
**Ticket:** [SPS-81](https://hamaniaymen123.atlassian.net/browse/SPS-81)  
**Branch:** `feature/SPS-81-w1-ads-package-c-ads-publicisation-umbrella`  
**Verification:** [`docs/ai/SPS-81-ads-publicisation-verification.md`](../ai/SPS-81-ads-publicisation-verification.md)  
**Probe evidence:** [`docs/ai/SPS-81-ov0-probe-evidence.md`](../ai/SPS-81-ov0-probe-evidence.md)

> **G3 Accepted 2026-10-04.** Product `src/` may implement this ADR.  
> **CREATE remains off** until G7 (`ADS_BOOST_CREATE_ENABLED` default false).  
> **SoT:** This ADR owns `P-*`, `V-*`, `deliveryStatus` list, and reconciliation rules. The ledger **links** here (does not fork divergent tables).

---

## Context

Owner ordered Package **C → B → A** after SPS-76. Package C friend-beta slice is **C1**: seller-billed Meta Marketing boost of an **existing published Facebook Page post**. Full DZD/USDT publicisation proxy remains **C3 / [SPS-63](https://hamaniaymen123.atlassian.net/browse/SPS-63)** (legal gate). Learning roadmap is Phase 2 — no Redis/BullMQ.

Current Graph pin in-repo is **`v25.0`**. Marketing C1 retains that pin intentionally; **v26.0** (newer) is a paired residual, not a C1 migrate prerequisite. Meta Access Tier Limited/Full (May 2026 rename) and version-date claims must cite **dated sources** in the ledger — treat undated summary lines as unverified.

---

## Decision

### Product locks (`P-*`) — LOCKED for G3 (after probe types)

| ID | Lock |
|----|------|
| P-BILL | Seller’s Meta ad account is billed; no DZD/USDT custody |
| P-TRIG | Boost existing published `PostTarget` only; never drafts |
| P-TYPES | Friend-beta C1 types = **text, multi-photo, video** only (OV-0a VERIFIED 2026-10-04; owner lock). Expand later only via new probe + ADR/SCOPE delta. No UNRESOLVED |
| P-SEQ | Package order C→B→A; no B/A on this branch |
| P-SYNC | Synchronous Nest orchestration; no Redis/BullMQ |
| P-UX-BUDGET | Input: `dailySpendTargetMinor` + `durationDays` (planning; not exact daily Meta spend) |
| P-UX-CONFIRM | Confirm sheet: daily target, duration, derived lifetime; copy = **configured budget** unless spend_cap proven; format by currency exponent (incl. zero-decimal); unit-tested |
| P-UX-CTA | Boost CTA on published list/history (not create-mode editor primary) |
| P-TARGET | Friend-beta: Algeria (`DZ`), age 18–65, Facebook feed only (product intent) |
| P-1ACCT | Max one selected Meta ad account |
| P-1BOOST | One occupying boost slot per post |
| P-NO-HARD-CAP | **No hard seller spending guarantee** unless Ad Set `lifetime_spend_cap` verified and applied |
| P-CREATE-FLAG | `ADS_BOOST_CREATE_ENABLED` default `false`; enable only after **G7 PASS** (not ACCEPTED_RESIDUAL) |
| P-PREMETA | Domain validation **before any Meta create** (budget, selection, published, platformPostId, eligibility, kill switch, fingerprint conflict) returns stable domain errors and **creates no `PostBoost` lifecycle** — does **not** set `FAILED` / `REJECTED` and **does not occupy** the boost slot. **Slot claim** = successful `PENDING` insert under the partial unique index (see Pre-Meta section) |
| P-RESOLVE | Ambiguous UNKNOWN/UNMAPPED/>1 match → manual runbook + audit; clear terminal → auto-refresh may free slot (`V-TERMINAL`) |
| P-REOCCUPY | Once slot is freed (auto `V-TERMINAL` proof or **audited** resolve), seller creates a **new** C1 boost; old hierarchy is **not reused**. Residual: if seller later resumes the **old** ad in Ads Manager, two delivering ads on one post are possible — **accepted friend-beta residual** (primarily an external/manual-resolution scenario; do not imply a terminal Meta state is normally resumable in-app). Watching freed hierarchies is out of C1 MVP |
| P-NO-FALLBACK | All-types fail / redesign → owner decision; **never** automatic `object_story_spec` |
| P-OWNER | Decision owner for all-fail / UNRESOLVED: **Aymen Hamani** |
| P-SPS-34 | Owner accepts plaintext token blast-radius increase with `ads_management` until [SPS-34](https://hamaniaymen123.atlassian.net/browse/SPS-34) encrypts at rest — **signed off 2026-10-04** (owner: friend-beta local on owner PC; residual until SPS-34). Does not waive encrypt for production scale-out |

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
| V-OBJ-MAP | When present, `allowed_advertising_objectives` → C1 enums evidence table (no string equality). **OV-0a:** field was **absent** on all probed rows — see Tokens / eligibility amendment | OV-0a (absent) + G7a (if present) |
| V-ELIG | Preflight on `v25.0`: gate = `is_published === true` **and** `is_eligible_for_promotion === true`; plus id-form + published PostTarget checks | OV-0a; runtime always |
| V-TERMINAL | Ad (+ parents) statuses that auto-prove non-delivery for slot-free | G7b |
| V-PRECEDENCE | Parent Campaign/Ad Set blocking states override Ad delivery mapping | G7a/G7b |

**Rule:** Docs-only review cannot mark any `V-*` VERIFIED.

### Port / adapters / API version

- New **`MetaMarketingPort`** (ISP); do not extend `FacebookPort`.
- `FACEBOOK_ADAPTER=fake|real` selects **both** Graph and Marketing adapters; boot-fail if diverge.
- Graph/Marketing HTTP: **`v25.0`**. Evidence hierarchy: live `v25.0` response > version-pinned v25 artifact > current docs with explicit equivalence > SDK/Postman context only.

### Tokens / OAuth

**Amendment 2026-10-04 (probe evidence — does not reopen G3):**

| Call class | Token | Evidence |
|------------|-------|----------|
| Eligibility preflight (`getPostPromotionFields` / post-node GET) | **Page** access token | OV-0a: User ads token → OAuth `#10`; Page token returned fields |
| Marketing create / configure / delivery reads | **User** long-lived ads-class token (`FacebookAuth` after scopes) | Prior Marketing contract; G7a proves parity |

- Port / use-case layer must accept **both** token kinds (Page for eligibility; User for Marketing). Do **not** use Page token alone for Marketing create.
- Probe used a **manual** ads-class User token (same Meta app); G7a proves `FacebookAuth` parity after scopes land.
- Scopes add `ads_management` + `ads_read`; `business_management` OUT unless proven. Expired/missing → `META_REAUTH_REQUIRED`.

### Eligibility preflight (runtime)

Gate for boost create (P-PREMETA):

1. `platformPostId` present and **expected id form** for type (friend-beta: feed `{pageId}_{postId}`; reject bare/unexpected forms with `POST_PLATFORM_ID_MISSING` — do not silently treat Graph video id as feed id; SPS-80).
2. PostTarget published + type ∈ P-TYPES.
3. Resolve **Page access token** from the stored Page-connection record (SPS-76). Missing / blank Page token → **`META_REAUTH_REQUIRED`** (not `META_POST_NOT_ELIGIBLE`).
4. Page-token GET of promotion fields — map failures by **evidence**, not by “any failure”:
   - Meta response explicitly indicates **invalid / expired / rejected token** (auth failure; e.g. OAuth error code **190** family when present) → **`META_REAUTH_REQUIRED`**
   - **Permission / capability** denials that are not “token dead” (e.g. Graph `#10` style “needs permission/feature”) → **`META_PERMISSION_DENIED`**. If G7a proves the correct bucket is Page advertising authorization, use **`META_PAGE_ADVERTISING_NOT_AUTHORIZED`** instead — reconnect alone will not fix a missing Page role/task. Do **not** send these to reauth by default.
   - **Rate limit** → **`META_RATE_LIMITED`**
   - **Transport / timeout / DNS / connection reset / 5xx** with **no** auth-failure evidence → **`META_UNAVAILABLE`** (not reauth — Meta/network outage ≠ stale connection)
   - **Unclassified Meta error** (code/subcode not in the map above) → **`META_UNAVAILABLE`** (fail closed, retryable, **no** `PostBoost`, do **not** blame the seller’s connection). Log raw `code`, `error_subcode`, and `fbtrace_id`. Repeated unclassified codes in logs → add a new mapping row (do not invent buckets in hot path).
5. After a **successful** read:
   - `is_published === false` → **`POST_NOT_PUBLISHED`**
   - `is_eligible_for_promotion === false` → **`META_POST_NOT_ELIGIBLE`**
   - both true → continue preflight
6. `allowed_advertising_objectives`: if **absent**, treat as **neither pass nor fail** — do **not** invent “all objectives allowed” and do **not** treat as ineligible. Objective selection still follows locked `V-OBJ` / G7a evidence when creating. If the field is **present**, apply `V-OBJ-MAP` (no string equality).
7. `promotable_id` when present may inform `promotionObjectId`; never assert equality to Marketing creative field without G7a.

Fake-adapter / unit (G6):

- missing/blank Page token → `META_REAUTH_REQUIRED`
- explicit token rejection / OAuth 190-class → `META_REAUTH_REQUIRED`
- permission denial (#10-class) → `META_PERMISSION_DENIED` (or `META_PAGE_ADVERTISING_NOT_AUTHORIZED` when G7a locks that bucket)
- transport / timeout / 5xx → `META_UNAVAILABLE`
- rate limit → `META_RATE_LIMITED`
- unknown / unclassified Meta error code → `META_UNAVAILABLE` (+ logged code/subcode/fbtrace_id)
- successful read + `is_eligible_for_promotion=false` → `META_POST_NOT_ELIGIBLE`
- successful read + `is_published=false` → `POST_NOT_PUBLISHED`

### Promotion model

```text
platformPostId (feed form)
  → GET eligibility fields (v25.0) with **Page** token
  → promotionObjectId + promotionObjectSource (immutable for PostBoost)
  → Marketing create with **User** ads token (G7a proves creative encoding)
```

Never assert `promotable_id == object_story_id` without G7a.

### Money

```text
lifetimeBudgetMinor = dailySpendTargetMinor × durationDays
```

Integer mul; overflow reject; no FX; no rounding. Meta: **Ad Set** `lifetime_budget`. Caps: per-currency map of max lifetime minor + max durationDays; boot-fail if empty/malformed. Launch currencies + **minor-unit exponents** (incl. zero-decimal) locked in ADR/env when chosen. Currency re-read at create (`accountCurrencyAtCreate`).

DTO names: `dailySpendTargetMinor`, `durationDays` — never pretend Meta received a daily budget field when using lifetime.

### Dual status (SoT)

**`provisioningStatus`:**

`PENDING` | `CREATING` | `SUCCEEDED` | `FAILED` | `UNKNOWN` | `CLEANUP_REQUIRED`

**`deliveryStatus` (closed + fail-safe):**

`NONE` | `UNKNOWN` | `IN_REVIEW` | `ACTIVE` | `PAUSED` | `REJECTED` | `ENDED` | `WITH_ISSUES` | `CAMPAIGN_PAUSED` | `ADSET_PAUSED` | `ARCHIVED` | `DELETED` | **`UNMAPPED`**

- Trim at G3 to **v25 evidence-backed** subset if needed; always keep **`UNMAPPED`**.
- Meta `DISAPPROVED` → product `REJECTED`; Meta `PENDING_REVIEW` → `IN_REVIEW`.
- Mapping is **total and deterministic**: each known Meta **Ad.`effective_status`** → exactly one value; unknown → `UNMAPPED`.
- **Unit tests** cover every mapped value + `UNMAPPED`.
- Ledger holds the **chip matrix** (provisioning × delivery) linking to this list — not a second enum SoT.

**Authoritative delivery signal:** Meta **Ad.`effective_status`**. Campaign / Ad Set configured + effective statuses are **parent constraints** (`V-PRECEDENCE`).

**`SUCCEEDED` does not imply `ACTIVE`.**

**`UNMAPPED` (fail-closed):** occupies slot; blocks new boost; no auto-activation; UI checking/unavailable; alert; refresh under 60s policy.

### Pre-Meta vs Meta lifecycle (P-PREMETA)

| Failure class | Creates PostBoost? | Occupies slot? | Status |
|---------------|--------------------|----------------|--------|
| Invalid budget / missing selection / unpublished / missing platformPostId / kill switch / fingerprint conflict / ineligible | **No** | **No** | Domain error only |
| Definitive Meta rejection of **first** create, zero Meta IDs persisted | Yes | Terminal free when FAILED (zero IDs) | `FAILED` |
| Timeout / persist fail / mid-chain ambiguity | Yes | Yes | `UNKNOWN` or `CLEANUP_REQUIRED` |

**Slot claim:** The occupying boost slot is claimed by the **`PENDING` insert** and enforced by a **partial unique index** on `(post_id) WHERE occupies_slot` — not by a pre-check. Store an explicit boolean **`occupies_slot`** on `PostBoost`: every status CAS maintains it; slot-freeing flips it to `false` in the **same transaction** as the `PostBoostResolutionAudit` insert (and zero-ID `FAILED` / proven terminal free paths). Optional nullable **`freedByAuditId`** FK → `PostBoostResolutionAudit` when freed via audit/reconcile. Do **not** try to encode “FAILED with zero IDs OR ENDED OR audit-freed” solely as a status-expression index predicate. Concurrent `POST`s with different idempotency keys may both pass P-PREMETA validation; only one insert wins. The loser maps the unique-violation to **`BOOST_ALREADY_IN_PROGRESS`** (domain error; no second lifecycle). Same-key idempotent replay returns the existing row and does not create a second slot.

**DB guards on `occupies_slot` (Slice 1 — not app-only):**

```sql
-- FAILED never occupies
CHECK (NOT (provisioning_status = 'FAILED' AND occupies_slot = TRUE))
-- in-flight always occupies
CHECK (
  NOT (provisioning_status IN ('PENDING', 'CREATING') AND occupies_slot = FALSE)
)
-- free only with proof: zero-ID FAILED, or audit-backed free
CHECK (
  occupies_slot = TRUE
  OR (provisioning_status = 'FAILED' /* + Meta IDs NULL via other CHECK */)
  OR (freed_by_audit_id IS NOT NULL)
)
```

Also keep: `FAILED` ⇒ all Meta object IDs NULL. Integration tests must reject freeing a slot without proof and reject `FAILED` with `occupies_slot=true`.

**Stale in-flight → UNKNOWN (crash / restart):** A process crash or restart after the `PENDING` insert (or while `CREATING`) can leave a row with no live deadline enforcer — the **120s** create+configure acceptance bound only helps if the process is still alive. **Rule:** on the next **GET** of that boost **or** the next **POST** boost attempt for the same post, if `provisioningStatus` ∈ {`PENDING`, `CREATING`} and **`progressAt`** (dedicated in-flight clock; **not** Prisma `@updatedAt`) is older than **120s + margin** (margin default **60s**; document the chosen constant in code), transition the row to **`UNKNOWN`** (do **not** invent `FAILED`), then run the existing **name-tag** UNKNOWN reconcile. This covers Meta objects that may already exist with no local IDs. Unit/fake-adapter: **crash mid-chain** leaves stale `PENDING`/`CREATING` → next read/attempt yields `UNKNOWN` + reconcile path (not a permanent stuck slot).

**Why not `updatedAt`:** Prisma `@updatedAt` bumps on **any** write (including a GET refresh that only updates `deliveryStatus`). That would reset the stale timer and hide a crashed in-flight row. `progressAt` is written only by the CAS-before-Meta-call path (and on `PENDING` insert).

**CAS on all `provisioningStatus` transitions:** Every status write is a **conditional update** (compare-and-set on the expected current status). The stale flip can race with a slow but still-alive original handler: if a second request flips the row to `UNKNOWN`, a late finish must not write `SUCCEEDED` or continue activation. **Rule:** a handler whose CAS fails because the row is now `UNKNOWN` (or otherwise not the expected status) **must stop immediately** — no further Meta mutations, no activation, no overwrite. The name-tag reconcile owns the row from then on. Unit/fake-adapter: **late handler after stale flip does not activate** (protects the no-premature-activation / spend-safety invariant).

**CAS precedes every Meta mutation (incl. each activation step):** CAS alone at the next DB write is too late if the handler already sent a Meta call. **Rule:** before **every** create **or** activate Graph/Marketing call, perform a CAS that confirms the row is still `CREATING` (or the expected in-flight status) and **bumps `progressAt`**. Treat the three activation steps (**campaign → ad set → ad**) as **three separate** CAS-then-call sequences — not one CAS for the group. The `progressAt` bump makes the stale clock mean **time since last create/activate progress**, so a slow but healthy chain is not flipped mid-flight. **Accepted residual (R-CAS-WINDOW):** a flip can still land between a successful CAS and the Meta HTTP call; name-tag reconcile already covers that window by comparing `configured_status` / `effective_status` — do not pretend the window is zero. Unit/fake-adapter: flip the row between campaign and ad-set activation; assert the ad set **never** activates.

**Rule:** No DB persistence failure may downgrade a potentially successful Meta mutation to `FAILED`.

### Create / activate

```text
Name-tag all supported objects: dellali_boost_<PostBoost.id>
CREATE campaign PAUSED → persist metaCampaignId
CREATE ad set PAUSED (+ promoted_object) → persist metaAdSetId
CREATE creative → persist metaAdCreativeId
CREATE ad PAUSED → persist metaAdId
UPDATE configured_status ACTIVE: campaign → adset → ad
provisioningStatus = SUCCEEDED on accepted configure responses
READ Ad.effective_status (+ parents) → deliveryStatus
```

**No-premature-activation** invariant. **120s** = create + configure acceptance — **not** review→effective ACTIVE.

**CLEANUP_REQUIRED:** any Meta ID persisted without full success. Not proof of non-delivery — reconcile delivery independently.

**User-token auth failures after `PostBoost` exists:**

| Case | Result |
|------|--------|
| **First** Marketing create call rejected for auth — **definitive** = Meta returned an **explicit auth-error response body** (e.g. OAuth **190** family); **zero** Meta IDs persisted | `FAILED`, `occupies_slot=false`, reauth hint; new idempotency key allowed on retry — **not** `UNKNOWN` |
| Timeout / connection reset / transport with **no** auth-error body on first create | **not** definitive → `UNKNOWN` + reconcile + reauth hint |
| Auth fails **after** ≥1 Meta ID persisted | `CLEANUP_REQUIRED`, occupies until audit/reconcile; reauth hint |
| Auth / ambiguity after create may have succeeded remotely but **no** local Meta IDs yet (non-definitive) | `UNKNOWN` + reconcile; reauth hint — **not** bare preflight `META_REAUTH_REQUIRED` |

Do **not** return a bare preflight-style `META_REAUTH_REQUIRED` that implies nothing was created when a `PostBoost` row already exists. Fake-adapter: first-create auth reject → `FAILED`+free; mid-chain auth with IDs → `CLEANUP_REQUIRED`+reauth hint; first-create timeout → `UNKNOWN`.

### UNKNOWN reconciliation

Complete match requires: `act_` + campaign + adset + ad + Page + `promotionObjectId` + PostBoost UUID + configured_status + effective_status. Full pagination. Name-tag correlation.

| Matches | Action |
|---------|--------|
| 0 (successful empty list) | remain UNKNOWN; human resolve only with audit |
| 1 incomplete | UNKNOWN or CLEANUP_REQUIRED |
| 1 complete | reconcile |
| >1 | **CLEANUP_REQUIRED + alert log** (duplicate-creation risk) |

**Reconcile is read-only w.r.t. activation:** Name-tag reconcile must **never** “finish the job” by activating remaining objects. If it finds a half-activated hierarchy (e.g. campaign `ACTIVE`, ad set `PAUSED`), it **records** observed state and moves the row to **`CLEANUP_REQUIRED` or `UNKNOWN`** — **zero** activate / configure-ACTIVE calls. Otherwise the component meant to clean up after a race could itself cause premature spend. Unit/fake-adapter: reconcile over a partially activated hierarchy performs **zero** activate calls.

**Slot-freeing:**

| Path | When | Effect |
|------|------|--------|
| Auto GET/reconcile | Ad `effective_status` ∈ `V-TERMINAL` **and** parents show no delivery path | Free slot; append `PostBoostResolutionAudit` (`resolvedBy=system_reconcile`); set `freedByAuditId` same transaction |
| Manual runbook | UNKNOWN / UNMAPPED / >1 / ambiguous | Human audit only; free only with audit + `freedByAuditId` |
| zero-ID `FAILED` | Definitive first-create reject | Slot free **without** audit (`occupies_slot=false`, Meta IDs NULL) — sole free path that may omit `freedByAuditId` |
| `ENDED` (delivery) | Lifecycle ended with non-delivery proof | **Not** a free-by-status exception: `ENDED` is a `deliveryStatus`, not a provisioning free predicate. Free only by writing a `system_reconcile` audit row and setting `freedByAuditId` + `occupies_slot=false` in the **same transaction** (same as auto GET/reconcile) |

**Rule (Slice 1 ADR conflict fix):** Every non-`FAILED` slot free — including delivery `ENDED` — **must** insert a `PostBoostResolutionAudit` with `resolvedBy=system_reconcile` (or human runbook) and set `freedByAuditId` in the same transaction. The free-proof CHECK allows `occupies_slot=false` only for zero-ID `FAILED` **or** non-null `freedByAuditId`; status alone never frees.

Product `REJECTED` **occupies** until auto/manual non-delivery proof. C1 has no in-app appeal.

### Uniqueness / audit / DB

- Raw SQL partial unique: `(post_id) WHERE occupies_slot`; one selected ad account per user.
- Every status CAS maintains `occupies_slot`; slot-free + audit insert are one transaction; set `freedByAuditId` when audit-backed free.
- Prisma: map camelCase ↔ snake_case **explicitly** (`occupiesSlot` → `occupies_slot`, `freedByAuditId` → `freed_by_audit_id`, etc.) — do not rely on naming convention alone.
- CHECK: `FAILED` ⇒ all Meta object IDs NULL.
- CHECK: `NOT (FAILED AND occupies_slot)`.
- CHECK: `PENDING`/`CREATING` ⇒ `occupies_slot`.
- CHECK: `occupies_slot=false` ⇒ zero-ID `FAILED` **or** non-null `freedByAuditId`.
- **`progressAt`:** dedicated in-flight clock (`progress_at`); stale rule and CAS-before-Meta bump this column — **not** `@updatedAt`.
- Money CHECKs (DB): `daily_spend_target_minor > 0`, `duration_days > 0`, `lifetime_budget_minor = daily_spend_target_minor * duration_days`, `char_length(account_currency_at_create) = 3` (**shape only** — not an ISO-4217 allow-list; domain/config owns allowed currencies).
- **Audit ownership:** composite FK so the audit row belongs to **this** boost — e.g. unique `(id, post_boost_id)` on `PostBoostResolutionAudit` and FK `(freed_by_audit_id, id)` → that unique pair (or equivalent). A random audit id from another boost must not satisfy the free-proof CHECK.
- **Audit evidence:** `resolutionEvidenceRef` **NOT NULL** with non-empty CHECK — empty audit rows cannot free a slot.
- **No re-occupy:** trigger on `PostBoost` rejects any UPDATE that flips `occupies_slot` from `false` → `true` (P-REOCCUPY: freed hierarchy never reused; new boost = new row).
- **`PostBoostResolutionAudit`**: append-only (DB trigger rejecting UPDATE/DELETE **or** revoke those privileges from app role); G6 asserts.
- **Delete policy (append-only collision):** FKs from `PostBoost` → `Post` / `User` use **`onDelete: Restrict`** (not Cascade). Deleting a `Post` (or user) that has boost history is **refused** until an explicit soft-delete / archival product path exists. Integration test: cascade/hard-delete of parent must fail cleanly, not trip audit DELETE-reject as a mysterious error.

### Idempotency / kill switch / refresh

- Scope: **`(userId, postId, key)`**.  
- Fingerprint: postId + selectedAdAccountId + lifetimeBudgetMinor + durationDays + contractVersion.  
- TTL ≥24h; after TTL, **slot** still blocks duplicates (`BOOST_ALREADY_IN_PROGRESS`).  
- Flutter: one key per intent; reuse on retry; Dio receive ≥150s; timeout → GET + checking UI; new key only after definitive FAILED.  
- `ADS_BOOST_CREATE_ENABLED` creation-only (default false). Manual delivery stop = Ads Manager.  
- GET refresh: **exactly 60s** min per boost (incl. explicit pull).

### Flutter / API surfaces (post-G3)

- `GET/POST` ad-accounts; `POST /posts/:id/boost`; `GET /posts/:id/boosts`.  
- Boost CTA: published list/history.  
- Post-G7a DTO/state churn encoding newly VERIFIED `V-*` fields is **expected** and does **not** reopen G3 (product `P-*` changes would).

---

## Consequences

- **Positive:** Financial/safety semantics explicit; provider assumptions gated; C1 ≠ C3; pre-Meta errors do not create reconciliation debt.  
- **Negative:** P-REOCCUPY residual; probe + G7a required; SPS-34 plaintext + ads scopes until encrypt.  
- **Learning:** Meta Marketing authorization; Page post promotion fields; Ad Set budget/status fields; ADR-010/012.

## Alternatives rejected

| Option | Why |
|--------|-----|
| C0 deep-link only | Owner: too thin |
| C2 DZD display | Deferred |
| C3 proxy | SPS-63 legal |
| Extend FacebookPort | ISP |
| BullMQ status poller | Phase 2 |
| Force Graph v26 for C1 | Intentional v25 pin |
| Automatic object_story_spec | New owner product decision |
| ACCEPTED_RESIDUAL enables CREATE | Evidence semantics |
| Pre-Meta errors → FAILED | Occupies slot / false Meta lifecycle |
| Leave stale PENDING/CREATING forever | Crash leaves stuck slot + unknown Meta objects |
| Unconditional provisioningStatus overwrite | Late handler after stale→UNKNOWN can activate / spend |
| Reconcile finishes half-activated hierarchy | Cleanup path could itself cause premature spend |

## References

- Probe: [`SPS-81-ov0-probe-evidence.md`](../ai/SPS-81-ov0-probe-evidence.md)  
- Ledger: [`SPS-81-ads-publicisation-verification.md`](../ai/SPS-81-ads-publicisation-verification.md)  
- Related: ADR-010, ADR-012, SPS-63, SPS-34, learning-roadmap Phase 2  
- Meta citations: retrieval dates in ledger when locking Access Tier / version claims
