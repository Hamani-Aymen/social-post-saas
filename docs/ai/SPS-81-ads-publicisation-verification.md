# SPS-81 — Ads / publicisation (C1) verification ledger

**Ticket:** [SPS-81](https://hamaniaymen123.atlassian.net/browse/SPS-81)  
**Branch:** `feature/SPS-81-w1-ads-package-c-ads-publicisation-umbrella`  
**ADR (SoT for contracts):** [ADR-014](../adr/ADR-014-meta-marketing-seller-billed-boost.md) — **Proposed**  
**Probe:** [SPS-81-ov0-probe-evidence.md](./SPS-81-ov0-probe-evidence.md)  
**Decision owner:** Aymen Hamani (all-types-fail / UNRESOLVED)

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
G3  ADR Accepted + probe        NOT VERIFIED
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

- [ ] Probe §4–§5 filled; OV-0a VERIFIED  
- [ ] Named **isolated test Page** + cleanup policy recorded in probe §2  
- [ ] P-TYPES has **no UNRESOLVED**  
- [ ] Decision owner = Aymen Hamani  
- [ ] **OV-7 early:** at least one friend-beta seller with a **funded** Meta ad account recorded, **or** owner explicitly accepts **R-FUNDED** (C1 may be unused until funded path exists)

### ADR product / safety

- [ ] All `P-*` present incl. **P-PREMETA**, **P-REOCCUPY**, **P-SPS-34**  
- [ ] Pre-Meta validation ≠ FAILED / no slot (P-PREMETA)  
- [ ] Slot claim = **`PENDING` insert** + partial unique → `BOOST_ALREADY_IN_PROGRESS` (not a pre-check)  
- [ ] Stale `PENDING`/`CREATING` (>120s + margin) → `UNKNOWN` + name-tag reconcile (crash/restart; not stuck forever)  
- [ ] Fake-adapter / unit: **crash mid-chain** → stale in-flight → `UNKNOWN` path  
- [ ] All `provisioningStatus` writes are **CAS**; late handler after stale→`UNKNOWN` stops (no Meta / no activate / no overwrite)  
- [ ] Fake-adapter / unit: **late handler after stale flip does not activate**  
- [ ] **CAS precedes every Meta mutation** and bumps `updatedAt` (incl. each of campaign / ad set / ad activation)  
- [ ] Fake-adapter / unit: flip between campaign and ad-set activation → ad set never activates  
- [ ] R-CAS-WINDOW documented (CAS→HTTP gap; reconcile owns residual)  
- [ ] Name-tag reconcile is **read-only w.r.t. activation** (half-activated → CLEANUP_REQUIRED/UNKNOWN; never activate remainder)  
- [ ] Fake-adapter / unit: reconcile over partially activated hierarchy → **zero** activate calls  
- [ ] P-NO-HARD-CAP explicit  
- [ ] P-REOCCUPY residual documented (not “normally resumable”)  
- [ ] object_story_spec non-fallback  

### Provider / status model (ADR SoT)

- [ ] All `V-*` still PROPOSED (or only G7-verified later)  
- [ ] Promotion mapping unlocked  
- [ ] `deliveryStatus` **list** present in ADR-014  
- [ ] Ad.`effective_status` authoritative + parent constraints  
- [ ] Total mapping + **unit-test requirement** stated  
- [ ] Chip matrix table present in this ledger (links ADR enums)  
- [ ] UNKNOWN reconcile: name-tag, 0/1/>1 table, CLEANUP_REQUIRED, >1 alert  
- [ ] REJECTED occupies until auto/manual non-delivery proof  
- [ ] FAILED = definitive first reject only  

### Money / idempotency / DB

- [ ] Ad Set `lifetime_budget`; spend_cap separate  
- [ ] Per-currency exponents / zero-decimal note  
- [ ] Idempotency scope `(userId, postId, key)` + fingerprint + TTL vs slot  
- [ ] Uniqueness + DB CHECK `FAILED ⇒ null Meta IDs`  
- [ ] PostBoostResolutionAudit append-only mechanism + G6 assert  

### Ops / churn

- [ ] CREATE default false; residual ≠ enable  
- [ ] Refresh = 60s  
- [ ] v25 evidence hierarchy; Access Tier claims dated when cited  
- [ ] DTO post-G7a churn note (does not reopen G3)  

**G3 result:** `NOT VERIFIED` until checklist complete + owner Accept.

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
| OV-0a | Dellali post promotion fields | NOT VERIFIED (probe) |
| OV-0b | Marketing create mapping | DEFERRED_TO_G7a |
| OV-5 | Ads-class token field access | NOT VERIFIED (manual token) |
| OV-1 | Tester Limited Access path | DEFERRED_TO_G7b |
| OV-6 | Enums / start / spend_cap / flags | DEFERRED_TO_G7a |
| OV-7 | Payment readiness / funded ad account | DEFERRED_TO_G7b — **ask friend-beta sellers early** (cheap) |
| OV-8 | Name-tag reconcile | DEFERRED_TO_G7a |
| OV-9 | Page↔ad-account preflight | DEFERRED_TO_G7a |
| V-TERMINAL | Auto slot-free statuses | DEFERRED_TO_G7b |

---

## Residuals (known)

| ID | Residual |
|----|----------|
| R-REOCCUPY | After slot free, old Meta ad may be resumed externally → two ads (P-REOCCUPY) |
| R-SPS-63 | C3 DZD/USDT legal |
| R-SPS-34 | Token encryption (P-SPS-34 owner accept at G3) |
| R-SPS-80 | Video post_id reliability |
| R-v26 | Paired Graph/Marketing upgrade |
| R-C2 | DZD display UX |
| R-FUNDED | C1 useless without funded Meta ad account (PRODUCT_DEFINITION §1.3 pain) |
| R-CAS-WINDOW | Flip can land between successful CAS and Meta HTTP call; name-tag reconcile compares configured/effective status |
| R-RECONCILE-RO | Reconcile never activates; half-activated hierarchies → CLEANUP_REQUIRED/UNKNOWN only |

---

## Domain error codes (stable — draft)

Pre-Meta (no PostBoost): `ADS_BOOST_CREATE_DISABLED`, `META_REAUTH_REQUIRED`, `META_AD_ACCOUNT_NOT_READY`, `META_PAGE_ADVERTISING_NOT_AUTHORIZED`, `POST_NOT_PUBLISHED`, `POST_PLATFORM_ID_MISSING`, `META_POST_NOT_ELIGIBLE`, `BOOST_ALREADY_IN_PROGRESS`, `IDEMPOTENCY_CONFLICT`, `INVALID_BUDGET`, `INVALID_END_TIME`, `META_SPECIAL_AD_CATEGORY_REQUIRED`

Meta / lifecycle: `META_VALIDATION_FAILED`, `META_PERMISSION_DENIED`, `META_RATE_LIMITED`, `META_UNAVAILABLE`, `BOOST_STATE_UNKNOWN`, `BOOST_CLEANUP_REQUIRED`

---

## Evidence log

| Date | Event | Status |
|------|-------|--------|
| 2026-10-01 | Owner approve docs + decision owner | PASS |
| 2026-10-01 | G0; ADR-014 Proposed; probe template; ledger | PASS |
| 2026-10-01 | ADR/ledger expanded (P-PREMETA, deliveryStatus list, UNKNOWN table, G3 ticks) | PASS |
| — | OV-0a matrix filled | NOT VERIFIED |
| — | G3 Accept | NOT VERIFIED |
