# SPS-81 — OV-0 / OV-5 probe evidence

**Ticket:** [SPS-81](https://hamaniaymen123.atlassian.net/browse/SPS-81)  
**Branch:** `feature/SPS-81-w1-ads-package-c-ads-publicisation-umbrella`  
**API version:** Graph **`v25.0` only**  
**Decision owner (all-fail / UNRESOLVED):** Aymen Hamani  
**Status:** `VERIFIED` (OV-0a 2026-10-04; G3 Accept)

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
| Meta App ID | `2781551812245692` (Dellali) |
| Test Meta user | Aymen Hamani (app-scoped user — label only) |
| App role | **Admin** (not Tester — seller-like results may differ; record as caveat for G3) |
| Test Page id (`pagePlatformId`) | `1298791169975478` |
| Test Page name | **Dellali 2** (isolated / prior smoke Page — not friend-beta seller primary) |
| Cleanup policy | **Leave on isolated test Page only** |
| Manual ads token expiry (`expires_at`) | Was **Never** (Debugger after Extend; issued ~2026-10-01) |
| Data access expires | ~3 months (Debugger `data_access_expires_at` noted; not wall-clock token expiry) |
| Token class | Manual probe token (Graph Explorer / Debugger — **not** `FacebookAuth`) |
| Scopes confirmed | `pages_show_list`, `ads_management`, `ads_read`, `pages_messaging`, `pages_read_engagement`, `pages_manage_metadata`, `pages_manage_posts`, `public_profile` |
| App secret handling | Read from local env at CLI only — never pasted into this file |
| Probe token disposition | **REVOKE NOW** — invalidate / remove Dellali app from test user connected apps after probe (non-expiring ads+pages token). Record done in ledger. G7a uses stored `FacebookAuth`, not this Explorer token |
| §2 status | **COMPLETE** (2026-10-01); token revoke **PENDING owner** |

> **Redaction:** Access token string never stored in this file. Owner confirmed scopes + Expires Never via Debugger paste (2026-10-01). Other Page ids from `/me/accounts` not retained in this file.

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

**3a candidates (Dellali 2, app id match `2781551812245692`):**

| Candidate | Tentative type | platformPostId | created_time | application | Notes |
|-----------|----------------|----------------|--------------|-------------|-------|
| A | text | `1298791169975478_122094619131411610` | 2026-07-22 | Dellali | message "hello" |
| B | photo (smoke; **not confirmed multi**) | `1298791169975478_122104904409411610` | 2026-08-05 | Dellali | "Smoke photo July22 path" — may need separate multi-photo publish |
| C | video | `1298791169975478_122104644321411610` | 2026-08-04 | Dellali | "Smoke video real" — id form feed `{page}_{post}` |
| — | skip | `…_122094604605411610` | 2026-07-22 | **absent** | message "1" — no Dellali `application`; exclude |

| # | type | platformPostId | id form | pagePlatformId | pageName | appRole | publication path | created_time / age | application | is_published | is_eligible_for_promotion | promotable_id | allowed_advertising_objectives | error | probe UTC |
|---|------|----------------|---------|----------------|----------|---------|------------------|-------------------|-------------|--------------|---------------------------|---------------|--------------------------------|-------|-----------|
| 1 | text | `1298791169975478_122094619131411610` | feed `{page}_{post}` | `1298791169975478` | Dellali 2 | Admin | Dellali real adapter | 2026-07-22 | Dellali / `2781551812245692` | true | true | same as id | **absent** | User ads token OAuth #10; **Page token OK** | ~2026-10-01 14:44 UTC |
| 2 | multi-photo | `1298791169975478_122116403415411610` | feed `{page}_{post}` | `1298791169975478` | Dellali 2 | Admin | Dellali real adapter | 2026-10-01T15:19:40Z | Dellali / `2781551812245692` | true | true | same as id | **absent** | Page token OK; Dellali publish M1 | ~2026-10-04 07:27 UTC |
| 2b | photo (single smoke) | `1298791169975478_122104904409411610` | feed `{page}_{post}` | `1298791169975478` | Dellali 2 | Admin | Dellali real adapter | 2026-08-05 | Dellali / `2781551812245692` | true | true | same as id | **absent** | Page token OK | ~2026-10-01 14:45 UTC |
| 3 | video | `1298791169975478_122104644321411610` | feed `{page}_{post}` | `1298791169975478` | Dellali 2 | Admin | Dellali real adapter | 2026-08-04 | Dellali / `2781551812245692` | true | true | same as id | **absent** | Page token OK; feed id form (not bare video id) | ~2026-10-01 14:46 UTC |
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
| text | **ELIGIBLE** | Page-token GET: published + eligible; promotable_id = feed id; objectives **absent** |
| multi-photo | **ELIGIBLE** | M1 Dellali publish `…_122116403415411610` (2026-10-01); same field pattern |
| photo (single) | **ELIGIBLE** (extra) | Smoke `…904409411610` — not required if multi is in P-TYPES |
| video | **ELIGIBLE** | Feed `{page}_{post}` id eligible; objectives **absent** |

**P-TYPES caveats (do not weaken lock):**

- Probe App role was **Admin** — more permissive than typical friend-beta seller. Before `ADS_BOOST_CREATE_ENABLED=true`, **G7b / OV-1** must repeat eligibility GET with a **non-Admin** seller-like account.
- Eligibility is **per post**; runtime preflight remains mandatory even for locked types.
- Video ELIGIBLE used feed `{page}_{post}` form; SPS-80 may store bare video id — preflight rejects unexpected form (`POST_PLATFORM_ID_MISSING`) or normalizes only with proven mapping (G7b case).
- `allowed_advertising_objectives` **absent** on all rows — see ADR eligibility amendment.

**Creative mapping** (`promotionObjectId` → Marketing field): **NOT VERIFIED** (OV-0b → G7a). Do not assert `promotable_id == object_story_id`.

**Probe UTC sitting:** eligibility GETs ~2026-10-01 14:40–14:46 UTC (text/photo/video) + multi ~2026-10-04 07:27 UTC · Page Dellali 2 · App role Admin · User ads token Expires Never.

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
| OV-0a field matrix | `VERIFIED` (text + multi-photo + video ELIGIBLE; Page token) |
| OV-0b Marketing create | `DEFERRED_TO_G7a` |
| OV-5 ads-class token fields | `PARTIAL` — manual User ads token OK; post-node reads need Page token; FacebookAuth parity → G7a |

---

## 8. Probe completion checklist

- [ ] Isolated test Page confirmed (not seller primary)
- [ ] Manual ads token + expiry recorded
- [ ] All claimed types probed (or dropped from claim)
- [ ] Failures reproduced before type-negative
- [ ] Matrix redacted (no tokens/URLs with tokens)
- [ ] Verdicts written; owner notified if STOP/UNRESOLVED
