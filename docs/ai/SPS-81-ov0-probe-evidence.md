# SPS-81 — OV-0 / OV-5 probe evidence

**Ticket:** [SPS-81](https://hamaniaymen123.atlassian.net/browse/SPS-81)  
**Branch:** `feature/SPS-81-w1-ads-package-c-ads-publicisation-umbrella`  
**API version:** Graph **`v25.0` only**  
**Decision owner (all-fail / UNRESOLVED):** Aymen Hamani  
**Status:** `NOT VERIFIED` — template ready; fill after controlled probe

> **Redaction:** Store field values only. Never commit access tokens, full Graph URLs with `access_token=`, or app secrets.

---

## 1. G0 baseline (docs start)

| Item | Value |
|------|--------|
| Captured UTC | 2026-10-01 |
| Branch | `feature/SPS-81-w1-ads-package-c-ads-publicisation-umbrella` |
| `git rev-parse HEAD` | `199f75099564e774390edd2a453c8d589f54575c` |
| `backend/src` / `frontend/lib` at G0 | **No SPS-81 product code** (docs-only phase) |
| Owner approve | `Approve plan / start docs` + decision-owner confirm (chat 2026-10-01) |

---

## 2. Test assets (fill before WRITE or GET)

| Field | Value |
|-------|--------|
| Meta App ID | _(same Dellali app as friend-beta)_ |
| Test Meta user | |
| App role | Admin / Developer / **Tester** (prefer Tester for seller-like results) |
| Test Page id (`pagePlatformId`) | |
| Test Page name | **Must not be a friend-beta seller primary Page** |
| Cleanup policy | Delete posts after probe / leave on isolated test Page only — **pick one** |
| Manual ads token expiry (`expires_at`) | |
| Token class | Manual probe token (not `FacebookAuth`) |
| App secret handling | Read from local env at CLI only — never pasted into this file |

---

## 3. Owner runbook (execute in one sitting)

### 3.1 Manual ads-class token

1. Build Login dialog for **this** Meta App with pages scopes **plus** `ads_management`, `ads_read`.
2. Consent as the test user; exchange for long-lived user token via `v25.0` oauth (app secret from env — do not log).
3. Record **expiry** in §2. Re-run whole A/B matrix before expiry, or start a new run with a new expiry row.

### 3.2 WRITE precondition (only if no Dellali posts exist)

Prefer existing controlled Dellali-published posts on the test Page.

If missing: publish **text**, **multi-photo**, and **video** via Dellali **real** adapter (`FACEBOOK_ADAPTER=real`). This is a **WRITE** / public side effect — owner-authorized; use isolated test Page only.

Record provenance: `platformPostId` → Dellali publish → later `application` field.

### 3.3 READ-ONLY GET (OV-0 / OV-5)

```text
GET https://graph.facebook.com/v25.0/{post-id}
  ?fields=is_published,is_eligible_for_promotion,promotable_id,allowed_advertising_objectives,application,created_time
  &access_token=***REDACTED***
```

Paste **JSON field values only** into §4.

### 3.4 Reproduction rule

If candidate A fails eligibility → candidate B same type, same Page/auth → compare. Same failure twice → type unsupported. Materially different → **UNRESOLVED** (blocks G3 if left in P-TYPES).

---

## 4. Per-post matrix (redacted)

| # | type | platformPostId | id form | pagePlatformId | pageName | appRole | publication path | created_time / age | application | is_published | is_eligible_for_promotion | promotable_id | allowed_advertising_objectives | error | probe UTC |
|---|------|----------------|---------|----------------|----------|---------|------------------|-------------------|-------------|--------------|---------------------------|---------------|--------------------------------|-------|-----------|
| 1 | text | | feed `{page}_{post}` / other | | | | Dellali real adapter | | | | | | | | |
| 2 | multi-photo | | feed `{page}_{post}` / other | | | | Dellali real adapter | | | | | | | | |
| 3 | video | | feed `{page}_{post}` / **video id** / other | | | | Dellali real adapter | | | | | | | | |
| 4 | _(B reproduction)_ | | | | | | Dellali real adapter | | | | | | | | |

`publication path` must be **Dellali real adapter** (or documented equivalent) — not a random organic Page post.

**Probe recording rules (one sitting):**

- Record **id form** per row (SPS-80: video `platformPostId` may be a Graph **video id**, not `{page_id}_{post_id}`). If fields look surprising, query **both** forms for that row and note which returned what.
- Query each post **once per sitting**; write **probe UTC** on every row. Eligibility drifts; the matrix is only meaningful next to §2 token expiry.
- Missing optional fields (`promotable_id`, `allowed_advertising_objectives`, …) → record **`absent`**, not `null` / `false` / empty. Absent ≠ error ≠ false.

---

## 5. Per-type verdict

| Type | Verdict | Notes |
|------|---------|--------|
| text | PENDING / ELIGIBLE / UNSUPPORTED / UNRESOLVED | |
| multi-photo | PENDING / ELIGIBLE / UNSUPPORTED / UNRESOLVED | |
| video | PENDING / ELIGIBLE / UNSUPPORTED / UNRESOLVED | |

**Creative mapping** (`promotionObjectId` → Marketing field): **NOT VERIFIED** (OV-0b → G7a). Do not assert `promotable_id == object_story_id`.

---

## 6. Design outcomes (from plan pack)

| Outcome | Action |
|---------|--------|
| Type eligible | Keep in P-TYPES; mapping still unlocked until G7a |
| Type unsupported (2× same failure) | Exclude from C1; SCOPE/ADR |
| Type UNRESOLVED | Exclude or owner-resolve **before G3** |
| All types unsupported | **STOP** — owner Aymen; no automatic `object_story_spec` |

---

## 7. OV disposition (after fill)

| ID | Disposition |
|----|-------------|
| OV-0a field matrix | `NOT VERIFIED` → `VERIFIED` when §4–§5 complete |
| OV-0b Marketing create | `DEFERRED_TO_G7a` |
| OV-5 ads-class token fields | `NOT VERIFIED` → `VERIFIED` for **manual** token; FacebookAuth parity → G7a |

---

## 8. Probe completion checklist

- [ ] Isolated test Page confirmed (not seller primary)
- [ ] Manual ads token + expiry recorded
- [ ] All claimed types probed (or dropped from claim)
- [ ] Failures reproduced before type-negative
- [ ] Matrix redacted (no tokens/URLs with tokens)
- [ ] Verdicts written; owner notified if STOP/UNRESOLVED
