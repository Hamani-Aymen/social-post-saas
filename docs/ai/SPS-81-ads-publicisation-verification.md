# SPS-81 — Ads / publicisation (C1) verification ledger

**Ticket:** [SPS-81](https://hamaniaymen123.atlassian.net/browse/SPS-81)  
**Branch:** `feature/SPS-81-w1-ads-package-c-ads-publicisation-umbrella`  
**ADR:** [ADR-014](../adr/ADR-014-meta-marketing-seller-billed-boost.md) — **Proposed**  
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

---

## Gate map (SPS-76 vocabulary)

```text
G0  Baseline (this section)     PASS (docs start)
G1  Topology                    after G3 / before smoke
G2  —                           NOT APPLICABLE
G3  ADR Accepted + probe        NOT VERIFIED (await OV-0a + tick checklist)
G4  —                           NOT APPLICABLE
G5  —                           NOT APPLICABLE
G6  verify:backend + Flutter + DB asserts
G7a Real create mapping
G7b Full friend-beta path
G8  Evidence reconcile
G9  PR
G10 CI
G11 Jira Done disposition
```

---

## G0 — Baseline (2026-10-01)

| Item | Value | Status |
|------|-------|--------|
| HEAD | `199f75099564e774390edd2a453c8d589f54575c` | PASS |
| Branch | `feature/SPS-81-w1-ads-package-c-ads-publicisation-umbrella` | PASS |
| Owner approve docs | Chat: Approve plan / start docs + decision owner | PASS |
| No SPS-81 `backend/src` / `frontend/lib` yet | Intentional | PASS |
| SCOPE historically parks proxy v2+ | SCOPE L81 pre-delta | PASS (pre-change fact) |

---

## G3 — Tick checklist (Accept)

- [ ] Probe evidence §4–§5 filled; OV-0a VERIFIED  
- [ ] P-TYPES has **no UNRESOLVED**  
- [ ] ADR-014 `P-*` present (incl. **P-REOCCUPY**)  
- [ ] All `V-*` still PROPOSED (or VERIFIED only via G7 evidence later)  
- [ ] Promotion mapping unlocked  
- [ ] P-NO-HARD-CAP explicit  
- [ ] Ad Set `lifetime_budget`; spend_cap separate  
- [ ] Ad.`effective_status` authoritative + parent constraints  
- [ ] REJECTED occupies until auto/manual non-delivery proof  
- [ ] FAILED = definitive first reject only  
- [ ] PostBoostResolutionAudit append-only mechanism specified  
- [ ] CREATE default false; residual ≠ enable  
- [ ] Refresh = 60s  
- [ ] v25 evidence hierarchy; Access Tier claims dated when cited  
- [ ] object_story_spec non-fallback  
- [ ] Decision owner = Aymen Hamani  

**G3 result:** `NOT VERIFIED` until checklist complete + owner Accept.

---

## OV table

| ID | Topic | Disposition |
|----|-------|-------------|
| OV-0a | Dellali post promotion fields | NOT VERIFIED (probe) |
| OV-0b | Marketing create mapping | DEFERRED_TO_G7a |
| OV-5 | Ads-class token field access | NOT VERIFIED (manual token) |
| OV-1 | Tester Limited Access path | DEFERRED_TO_G7b |
| OV-6 | Enums / start / lifetime_spend_cap / flags | DEFERRED_TO_G7a |
| OV-7 | Payment readiness | DEFERRED_TO_G7b |
| OV-8 | Name-tag reconcile | DEFERRED_TO_G7a |
| OV-9 | Page↔ad-account preflight | DEFERRED_TO_G7a |
| V-TERMINAL | Auto slot-free statuses | DEFERRED_TO_G7b |

---

## Residuals (known)

| ID | Residual |
|----|----------|
| R-REOCCUPY | After slot free, old Meta ad may be resumed → two ads (P-REOCCUPY accepted) |
| R-SPS-63 | C3 DZD/USDT legal |
| R-SPS-34 | Token encryption |
| R-SPS-80 | Video post_id reliability |
| R-v26 | Paired Graph/Marketing upgrade |
| R-C2 | DZD display UX |

---

## Domain error codes (stable — draft)

`ADS_BOOST_CREATE_DISABLED`, `META_REAUTH_REQUIRED`, `META_AD_ACCOUNT_NOT_READY`, `META_PAGE_ADVERTISING_NOT_AUTHORIZED`, `POST_NOT_PUBLISHED`, `POST_PLATFORM_ID_MISSING`, `META_POST_NOT_ELIGIBLE`, `BOOST_ALREADY_IN_PROGRESS`, `IDEMPOTENCY_CONFLICT`, `INVALID_BUDGET`, `INVALID_END_TIME`, `META_VALIDATION_FAILED`, `META_PERMISSION_DENIED`, `META_RATE_LIMITED`, `META_UNAVAILABLE`, `BOOST_STATE_UNKNOWN`, `BOOST_CLEANUP_REQUIRED`, `META_SPECIAL_AD_CATEGORY_REQUIRED`

---

## Evidence log

| Date | Event | Status |
|------|-------|--------|
| 2026-10-01 | Owner approve docs + decision owner | PASS |
| 2026-10-01 | G0 SHA `199f750…`; ADR-014 Proposed; probe template; ledger opened | PASS |
| — | OV-0a matrix filled | NOT VERIFIED |
| — | G3 Accept | NOT VERIFIED |
