# SPS-81 — Ads / publicisation (C1) verification ledger

**Ticket:** [SPS-81](https://hamaniaymen123.atlassian.net/browse/SPS-81)  
**Branch:** `feature/SPS-81-w1-ads-package-c-ads-publicisation-umbrella`  
**ADR (SoT for contracts):** [ADR-014](../adr/ADR-014-meta-marketing-seller-billed-boost.md) — **Accepted** (2026-10-04)  
**Probe:** [SPS-81-ov0-probe-evidence.md](./SPS-81-ov0-probe-evidence.md)  
**Decision owner:** Aymen Hamani (all-types-fail / UNRESOLVED)  
**Plan:** [`SPS-81-c1-implementation-plan.md`](./SPS-81-c1-implementation-plan.md) (post-G3 slices; CREATE off until G7)

## Vocabulary

| Status | Use |
|--------|-----|
| `PASS` | Met with cited evidence |
| `FAIL` | Not met |
| `NOT VERIFIED` | Insufficient evidence |
| `DEFERRED` / `DEFERRED_TO_G7a` / `DEFERRED_TO_G7b` | Postponed with residual |
| `OWNER-APPROVED SCOPE CHANGE` | Owner waived/changed |
| `KNOWN LIMITATION` | Accepted residual |
| `NOT APPLICABLE` | Does not apply |
| `PENDING` | Staging only — never final Jira disposition |

Evidence ≠ status prefix. Sources: `REPO`, `TEST`, `SMOKE`, `JIRA`, `PROBE`, `META-v25`.

**Docs ≠ smoke:** Meta documentation ≠ controlled G7 proof.  
**V-* rule:** No provider item promoted PROPOSED→VERIFIED by docs-only review.  
**Enum SoT:** `deliveryStatus` / reconciliation tables live in **ADR-014**; this ledger links and records PASS/FAIL.

---

## Gate map (SPS-76 vocabulary)

```text
G0  Baseline                    PASS (docs start)
G1  Topology                    after G3 / before smoke
G2 / G4 / G5                    NOT APPLICABLE
G3  ADR Accepted + probe        PASS (2026-10-04)
G6  verify:backend + Flutter + pg_indexes + CHECK + audit append-only
G7a Real create mapping
G7b Full friend-beta path (+ V-TERMINAL)
G8–G11 Evidence / PR / CI / Jira
```

---

## G0 — Baseline (2026-10-01)

| Item | Value | Status |
|------|-------|--------|
| HEAD at docs start | `199f75099564e774390edd2a453c8d589f54575c` | PASS |
| Branch | `feature/SPS-81-w1-ads-package-c-ads-publicisation-umbrella` | PASS |
| Owner approve | Approve plan / start docs + decision owner | PASS |
| No SPS-81 product `src/` yet | Intentional | PASS |

---

## G3 — Tick checklist (Accept)

### Probe / types

- [x] Probe §4–§5 filled; OV-0a VERIFIED  
- [x] Named **isolated test Page** + cleanup policy recorded in probe §2  
- [x] P-TYPES has **no UNRESOLVED** — owner lock 2026-10-04: **text, multi-photo, video** (expand later via new probe)  
- [x] Decision owner = Aymen Hamani  
- [x] **OV-7 early:** at least one friend-beta seller with a **funded** Meta ad account recorded, **or** owner explicitly accepts **R-FUNDED** (C1 may be unused until funded path exists) — **PASS 2026-10-01:** owner **A)** ≥1 funded; sellers typically fund Meta via RedotPay / Pysera / Wiz cards; Dellali does **not** onboard payment methods (seller↔Meta). Optional later: keep a count of sellers with funded accounts.

### ADR product / safety

- [x] All `P-*` present incl. **P-PREMETA**, **P-REOCCUPY**, **P-SPS-34** (P-SPS-34 owner accept 2026-10-04)  
- [x] Pre-Meta validation ≠ FAILED / no slot (P-PREMETA)  
- [x] Slot claim = **`PENDING` insert** + partial unique → `BOOST_ALREADY_IN_PROGRESS` (not a pre-check)  
- [x] Stale `PENDING`/`CREATING` (>120s + margin) → `UNKNOWN` + name-tag reconcile (crash/restart; not stuck forever)  
- [x] Fake-adapter / unit: **crash mid-chain** → stale in-flight → `UNKNOWN` path *(required by ADR; code+TEST at G6)*  
- [x] All `provisioningStatus` writes are **CAS**; late handler after stale→`UNKNOWN` stops (no Meta / no activate / no overwrite)  
- [x] Fake-adapter / unit: **late handler after stale flip does not activate** *(required by ADR; code+TEST at G6)*  
- [x] **CAS precedes every Meta mutation** and bumps `updatedAt` (incl. each of campaign / ad set / ad activation)  
- [x] Fake-adapter / unit: flip between campaign and ad-set activation → ad set never activates *(required by ADR; code+TEST at G6)*  
- [x] R-CAS-WINDOW documented (CAS→HTTP gap; reconcile owns residual)  
- [x] Name-tag reconcile is **read-only w.r.t. activation** (half-activated → CLEANUP_REQUIRED/UNKNOWN; never activate remainder)  
- [x] Fake-adapter / unit: reconcile over partially activated hierarchy → **zero** activate calls *(required by ADR; code+TEST at G6)*  
- [x] P-NO-HARD-CAP explicit  
- [x] P-REOCCUPY residual documented (not “normally resumable”)  
- [x] object_story_spec non-fallback  

### Provider / status model (ADR SoT)

- [x] All `V-*` still PROPOSED (or only G7-verified later)  
- [x] Promotion mapping unlocked  
- [x] `deliveryStatus` **list** present in ADR-014  
- [x] Ad.`effective_status` authoritative + parent constraints  
- [x] Total mapping + **unit-test requirement** stated  
- [x] Chip matrix table present in this ledger (links ADR enums)  
- [x] UNKNOWN reconcile: name-tag, 0/1/>1 table, CLEANUP_REQUIRED, >1 alert  
- [x] REJECTED occupies until auto/manual non-delivery proof  
- [x] FAILED = definitive first reject only  

### Money / idempotency / DB

- [x] Ad Set `lifetime_budget`; spend_cap separate  
- [x] Per-currency exponents / zero-decimal note  
- [x] Idempotency scope `(userId, postId, key)` + fingerprint + TTL vs slot  
- [x] Uniqueness + DB CHECK `FAILED ⇒ null Meta IDs` (+ **`occupies_slot`** + partial unique; G6 asserts)  
- [x] PostBoostResolutionAudit append-only mechanism + G6 assert *(mechanism specified; G6 asserts)*  

### Ops / churn

- [x] CREATE default false; residual ≠ enable  
- [x] Refresh = 60s  
- [x] v25 evidence hierarchy; Access Tier claims dated when cited  
- [x] DTO post-G7a churn note (does not reopen G3)  

**G3 result:** `PASS` — owner **G3 Accept** 2026-10-04. ADR-014 **Accepted**. Product `src/` unlocked; CREATE kill-switch remains default false until G7.

---

## Chip matrix (product-facing — draft)

Derive UI chip from `(provisioningStatus, deliveryStatus)`. Impossible pairs marked N/A. Expand after G3 trim of `deliveryStatus`.

| provisioning ↓ \ delivery → | NONE | UNKNOWN | IN_REVIEW | ACTIVE | PAUSED | REJECTED | ENDED | UNMAPPED | … |
|-----------------------------|------|---------|-----------|--------|--------|----------|-------|----------|---|
| PENDING | boost pending | N/A | N/A | N/A | N/A | N/A | N/A | N/A | |
| CREATING | creating… | creating… | N/A | N/A | N/A | N/A | N/A | N/A | |
| SUCCEEDED | — | checking | in review | active | paused | rejected* | ended | unavailable | |
| FAILED | failed | N/A | N/A | N/A | N/A | N/A | N/A | N/A | |
| UNKNOWN | checking | checking | — | — | — | — | — | checking | |
| CLEANUP_REQUIRED | needs cleanup | needs cleanup | — | — | — | — | — | needs cleanup | |

\*REJECTED chip occupies slot until non-delivery proof (auto/manual).

---

## OV table

| ID | Topic | Disposition |
|----|-------|-------------|
| OV-0a | Dellali post promotion fields | **VERIFIED 2026-10-04** — text + multi-photo + video ELIGIBLE (Page token); objectives **absent** all rows; User ads token cannot read post node (#10) |
| OV-0b | Marketing create mapping | DEFERRED_TO_G7a |
| OV-5 | Ads-class token field access | **PARTIAL / KNOWN LIMITATION** — User ads token valid (Expires Never, ads scopes) but post-node GET needs **Page** token on new Pages experience; Marketing create path still G7a |
| OV-1 | Tester Limited Access path | DEFERRED_TO_G7b |
| OV-6 | Enums / start / spend_cap / flags | DEFERRED_TO_G7a |
| OV-7 | Payment readiness / funded ad account | **VERIFIED (early) 2026-10-01** — owner A: ≥1 friend-beta seller funded; payment setup is seller↔Meta (RedotPay/Pysera/Wiz typical); Dellali out of payment onboarding. Full G7b payment UX still deferred |
| OV-8 | Name-tag reconcile | DEFERRED_TO_G7a |
| OV-9 | Page↔ad-account preflight | DEFERRED_TO_G7a |
| V-TERMINAL | Auto slot-free statuses | DEFERRED_TO_G7b |

---

## G7a risks (first create attempt)

| Risk | Why | Pre-create check |
|------|-----|------------------|
| **R-G7a-PAGE-ADV** | User ads token got OAuth `#10` on post-node reads; Marketing create from an existing Page post may still require the user to have **advertising authority on that Page** (Meta “new Pages experience” / Page tasks — **not probed**; do not treat “Advertise” task name as verified). Linked: OV-9 | Before first real create: confirm test user can create/boost ads for Dellali 2 in Ads Manager / Business settings; record Page task evidence if Meta UI shows it |
| Creative field mapping | `promotable_id` ≠ proven Marketing field | OV-0b / V-CREATIVE live create |
| Objectives absent | Cannot use `allowed_advertising_objectives` as gate | Follow ADR: published+eligible only; V-OBJ locked until G7a |
| Admin probe bias | OV-0a as Admin | OV-1 / G7b non-Admin eligibility repeat before enable CREATE |

---

## Residuals (known)

| ID | Residual |
|----|----------|
| R-REOCCUPY | After slot free, old Meta ad may be resumed externally → two ads (P-REOCCUPY) |
| R-SPS-63 | C3 DZD/USDT legal |
| R-SPS-34 | Token encryption deferred (P-SPS-34 **owner accept 2026-10-04** — local friend-beta; still required before wider production) |
| R-SPS-80 | Video post_id reliability |
| R-v26 | Paired Graph/Marketing upgrade |
| R-C2 | DZD display UX |
| R-FUNDED | Mitigated for friend-beta viability (OV-7 early PASS): sellers fund Meta themselves; Dellali may later keep a count only — no payment-method product work in C1 |
| R-CAS-WINDOW | Flip can land between successful CAS and Meta HTTP call; name-tag reconcile compares configured/effective status |
| R-RECONCILE-RO | Reconcile never activates; half-activated hierarchies → CLEANUP_REQUIRED/UNKNOWN only |
| R-PROBE-TOKEN | Manual Explorer ads User token (Expires Never) — **owner must revoke**; ledger when done |

---

## Domain error codes (stable — draft)

**Pre-Meta (no `PostBoost` created — P-PREMETA):** `ADS_BOOST_CREATE_DISABLED`, `META_REAUTH_REQUIRED`, `META_AD_ACCOUNT_NOT_READY`, `META_PAGE_ADVERTISING_NOT_AUTHORIZED`, `POST_NOT_PUBLISHED`, `POST_PLATFORM_ID_MISSING`, `META_POST_NOT_ELIGIBLE`, `BOOST_ALREADY_IN_PROGRESS`, `IDEMPOTENCY_CONFLICT`, `INVALID_BUDGET`, `INVALID_END_TIME`, `META_SPECIAL_AD_CATEGORY_REQUIRED`

**Also possible on preflight read (still no `PostBoost`):** `META_PERMISSION_DENIED`, `META_RATE_LIMITED`, `META_UNAVAILABLE`

**Meta / lifecycle (after a `PostBoost` row may exist):** `META_VALIDATION_FAILED`, `META_PERMISSION_DENIED`, `META_RATE_LIMITED`, `META_UNAVAILABLE`, `BOOST_STATE_UNKNOWN`, `BOOST_CLEANUP_REQUIRED`

> `META_PERMISSION_DENIED`, `META_RATE_LIMITED`, and `META_UNAVAILABLE` may arise from the **preflight read** (no `PostBoost`; seller may retry freely) **or** from the **create chain** (`PostBoost` exists; retry must reuse the idempotency key; UI shows checking). The API response / client must make the phase clear (e.g. no boost id vs boost id present).

---

## Evidence log

| Date | Event | Status |
|------|-------|--------|
| 2026-10-01 | Owner approve docs + decision owner | PASS |
| 2026-10-01 | G0; ADR-014 Proposed; probe template; ledger | PASS |
| 2026-10-01 | ADR/ledger expanded (P-PREMETA, deliveryStatus list, UNKNOWN table, G3 ticks) | PASS |
| 2026-10-01 | OV-7 early: owner A (≥1 funded); seller↔Meta payment (RedotPay/Pysera/Wiz); Dellali no payment onboarding | PASS |
| 2026-10-01 | OV-5/§2 COMPLETE: Dellali app; Admin; Page Dellali 2 `1298…5478`; leave posts; ads token Expires Never | PASS |
| 2026-10-01 | OV-0a matrix: text/photo/video eligible via Page token; objectives absent; User token #10 on post node; multi-photo pending owner | PARTIAL |
| 2026-10-04 | OV-0a multi-photo M1: `…_122116403415411610` eligible; text+multi+video VERIFIED; objectives absent | PASS |
| 2026-10-04 | OV-0a matrix filled (text + multi-photo + video) | PASS |
| 2026-10-04 | P-TYPES owner lock: text, multi-photo, video (expand later via probe) | PASS |
| 2026-10-04 | P-SPS-34 owner accept: plaintext + ads scopes OK for local friend-beta until SPS-34 | PASS |
| 2026-10-04 | **G3 Accept** — ADR-014 Accepted; OV-0a + P-TYPES + P-SPS-34; `src/` unlocked (CREATE default false) | PASS |
| 2026-10-04 | Post-G3 ADR amend: Page token eligibility + User Marketing; objectives absent = neither pass/fail; G7a R-G7a-PAGE-ADV | PASS |
| 2026-10-04 | Page-token missing/OAuth → `META_REAUTH_REQUIRED`; eligible=false → `META_POST_NOT_ELIGIBLE` | PASS |
| 2026-10-04 | Preflight error map corrected: transport→`META_UNAVAILABLE`; rate→`META_RATE_LIMITED`; permission≠reauth | PASS |
| 2026-10-04 | Unclassified Meta error → `META_UNAVAILABLE` + log; preflight vs create-chain error phase note | PASS |
| 2026-10-04 | Mid-chain User auth → lifecycle+reauth hint; `occupies_slot` + impl plan doc | PASS |
| 2026-10-04 | Cap-B freeze: composite audit FK; no re-occupy trigger; Restrict deletes; definitive=auth body | PASS |
| — | Probe Explorer ads token revoked | NOT VERIFIED |
