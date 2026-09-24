# SPS-42 — W1-6 auto `subscribed_apps` on Page connect (verification)

> **Type:** Non-trivial change verification doc (docs-first workflow, Step 0 gate).
> **Ticket:** [SPS-42](https://hamaniaymen123.atlassian.net/browse/SPS-42)
> **Branch:** `feature/SPS-42-w1-6-auto-subscribed_apps-on-page-connect`
> **Phase:** Phase 2 — sync Graph; no Redis/BullMQ
> **Owner Step 0:** Architecture APPROVED (dual review 9.8/10). **R1 + R5 owner-acked 2026-08-09**. **Meta probe PASS 2026-08-09** (§8). **Implementation landed 2026-09-24** (`subscribePageMessages` + `ConnectPageUseCase`).

This document is the **current contract** for SPS-42. Round-by-round review history lives in the Cursor plan only — do not treat this file as a debate transcript.

---

## 1. Goal

On successful Facebook Page connect (and read-only CONNECTED reconcile), automatically `POST /{page-id}/subscribed_apps?subscribed_fields=messages` so Layer-2 Messenger delivery does not depend on a manual curl after Layer-1 OAuth/connect.

**Out of scope (explicit):** Prometheus, locking, rate limiting, global Page uniqueness, unsubscribe API, error taxonomy expansion, inventing controller suites, production GET for subscription state, token refresh-on-reconcile, webhook fan-out (R1 follow-up), universal reconnect UX (R5 follow-up).

---

## 2. Layer dependency (ops)

| Layer | Meaning | Today |
| ----- | ------- | ----- |
| **Layer 1** | Facebook Login OAuth + connect Page (store Page token locally) | Implemented |
| **Layer 2** | Page `subscribed_apps` for `messages` so Meta POSTs webhooks | **SPS-42 auto on connect**; manual curl = ops fallback |

SPS-42 does **not** replace Layer 1. Without a valid Page access token from connect/list, subscribe cannot run.

Historical App Review path: manual subscribe (SPS-29 era runbook) → **SPS-42 auto** → manual curl remains **fallback** if auto fails or for ops recovery ([`messenger-oauth-runbook.md`](../operational/messenger-oauth-runbook.md)).

---

## 3. Repository evidence (Step 0)

| Item | Evidence | Conclusion |
| ---- | -------- | ---------- |
| DB provider | [`schema.prisma`](../../backend/prisma/schema.prisma) `provider = "postgresql"` | Postgres |
| Page constraints | `@id id`; `@@unique([userId, platformPageId])`; `@@index([userId])`; no field `@unique` | Only composite unique races on create under new UUID |
| `save` | [`prisma-page.repository.ts`](../../backend/src/modules/integrations/infrastructure/prisma-page.repository.ts) `upsert({ where: { id } })` | Concurrent creates with different `id` → P2002 on composite unique |
| Webhook page resolve | `findFirst({ platformPageId, status: 'CONNECTED' })` — **no `orderBy`** | Arbitrary / migration-liable when multiple CONNECTED rows share a Meta Page (R1) |
| Token readers | `publish-post.use-case.ts`; `reply-to-conversation.use-case.ts`; `resolveCustomerName` in receive path | Stored `Page.accessToken` is live for publish / reply / inbound name |
| Stale-token UX | `mapSendMessageError` reconnect copy only for Graph codes `-1`/`1`/`2`; publish raw; name silent; Flutter no “reconnect” string | R5 not universal self-service |
| Connect reload API | `PageRepository.findByUserId` | Used for P2002 verify |
| P2002 helpers | Duck-typed `code === 'P2002'` in application (`page-unique-violation.ts`) — **no** `@prisma/client` import | Minimal helper; never string-match messages; depcruise does not ban Prisma in app (gap); duck-typing closes layering |

**P2002 ≠ R1:** The composite unique includes `userId`, so a P2002 race is **same-user only** (double-tap connect). Cross-tenant same Meta Page never collides on that index and is **not** mitigated by P2002 recovery.

---

## 4. Locked decisions (1–15)

1. **Port:** `subscribePageMessages({ platformPageId, pageAccessToken }): Promise<void>`; adapter hardcodes `subscribed_fields=messages`. Port does **not** take `userId` or branch.
2. **Adapter success:** HTTP OK; `payload !== null && typeof payload === 'object' && !Array.isArray(payload)`; `success === true` (strict boolean); `error` absent or `null`. `success: true` + non-null `error` → failure.
3. **STABLE_MESSAGE** (local const): `Failed to subscribe the Facebook Page for Messenger. Please retry connect.` Never propagate adapter/Graph errors to the client.
4. **CONNECTED reconcile = read-only:** no `save` / `delete`. Fresh `match.accessToken` for Graph only; does not persist newer token/name (R5).
5. **Empty token:** `trim().length === 0` → STABLE; no Graph; do not pass trimmed token.
6. **P2002 recovery (exact sequence):**
   - Detect `PrismaClientKnownRequestError` with `code === 'P2002'`.
   - Classifier `isExpectedPageUniqueViolation(error)` → boolean only (**never** “safe to `ok()`”):
     - Expected: target contains `userId` and/or `platformPageId`, **or** identifies `Page_userId_platformPageId_key`.
     - Clearly unrelated (present, well-formed, neither): → `SAVE_ERROR` (no race treatment). Defensive today (unreachable with current schema); **committed mock test**.
     - Absent / malformed / unknown → ambiguous → reload-verify.
   - Reload-verify: `findByUserId(userId)` → row with `platformPageId === requested` **and** `status === CONNECTED` → `ok(existing)`; miss/wrong → `SAVE_ERROR`; **reload throws → `SAVE_ERROR`** (never leak Prisma/DB).
   - Forbidden: bare `if (isP2002) return ok(existing)`.
7. **SAVE_ERROR:** Stable local persistence-error contract for all save failures (non-P2002, unrelated P2002, reload miss/wrong, reload throw). Never leak Prisma/DB messages. Log `subscribe_ok_save_failed` when subscribe succeeded then save failed.
8. **Logging:**
   - Adapter: attempt / success / fail — `platformPageId` (+ optional status/graphCode on fail). Network fail logs fixed marker `network_error` only (never `error.message`) and rethrows sanitized `subscribePageMessages network failure` (never raw transport message). Never token / Authorization / form / raw body / dump.
   - Use-case: `userId` + `platformPageId` + `branch=new|reconcile`. Duration not required.
9. **Timeout/retry:** existing Graph read 60s; postForm zero retries; SPS-42 adds none.
10. **DISCONNECTED:** no new SPS-42 behavior.
11. **Repeatability:** sequential Step 0 Meta probe only — not Meta idempotency proof; not concurrency proof.
12. **Layer 1 → Layer 2** documented in ops (this doc + runbook + meta process).
13. **API DTO shape unchanged.**
14. **Architecture:** no Graph / no `GraphHttpClient` in application use case.
15. **Max-1 concurrent race** (two requests, `count=0`): pre-existing; out of SPS-42; no locking.

### Canonical flow (summary)

```text
listAvailablePages → match → empty token? STABLE
  → already CONNECTED same user+page?
       yes → subscribe (branch=reconcile) → fail STABLE / ok existing (zero writes)
       no  → countConnected >= 1? max-1 err (no Graph)
            → subscribe (branch=new) → fail STABLE (no write)
            → save → ok | P2002 path | SAVE_ERROR (+ subscribe_ok_save_failed)
```

---

## 5. Tests (committed)

| Case | Expect |
| ---- | ------ |
| New connect subscribe fail | STABLE; no `save` |
| New connect subscribe ok + save ok | `ok` new |
| New connect subscribe ok + save non-P2002 fail | `subscribe_ok_save_failed`; SAVE_ERROR |
| P2002 expected/ambiguous + reload CONNECTED | `ok` existing |
| P2002 + reload miss/wrong | SAVE_ERROR |
| P2002 + reload throws | SAVE_ERROR; no DB message leak |
| P2002 unrelated `meta.target` (mocked) | SAVE_ERROR |
| Reconcile success | never calls `save`/`delete` |
| Empty token | STABLE; no Graph |
| Adapter `success:true` + `error` | fail |
| Adapter logs | no token/Authorization/body |
| Use-case logs | include `userId`, `branch` |

No invented controller suite.

---

## 6. Docs grep (post-implement checklist)

Confirm Layer-1→Layer-2 and auto-subscribe appear in:

- [x] This verification doc
- [x] [`docs/features/integrations.md`](../features/integrations.md) (Step 0 wording; re-check after code)
- [x] [`docs/adr/ADR-010-facebook-messenger-integration.md`](../adr/ADR-010-facebook-messenger-integration.md)
- [x] [`docs/operational/messenger-oauth-runbook.md`](../operational/messenger-oauth-runbook.md)
- [x] [`docs/operational/meta-api-operating-process.md`](../operational/meta-api-operating-process.md)
- [x] [`app-review-screencast-script.md`](../operational/app-review-screencast-script.md) (SPS-29 → SPS-42 → fallback)

---

## 7. Residuals (owner acknowledgements)

### R1 — Cross-tenant same Meta Page — **ACKED 2026-08-09**

- [x] **Owner acknowledges:** Schema allows User A and User B both `CONNECTED` to the same `platformPageId`. Meta subscription is Page/App-scoped. Webhook resolution uses `findFirst` without `orderBy` — selection is arbitrary and may change after migrations/reindexes. SPS-42 does not fix this. Use-case logs (`userId` + `platformPageId`) are a **detection aid only**, not a fix or alerting SLA.

**P2002 does not mitigate R1** (same-user unique only).

#### Future solution (owner direction — **out of SPS-42**; follow-up ticket)

**Product intent:** Behave like Messenger multi-inbox sharing: when multiple Dellali users have the same Meta Page connected, **all of them receive the inbound message**, and **all of them may respond** (subject to Meta Send API / page token rules per connection).

**Engineering sketch (to refine in follow-up ADR/ticket — not implemented here):**

1. Replace single-row `findByPlatformPageId` with **find all** `CONNECTED` pages for `platformPageId`.
2. Fan-out persist: for each local Page row, upsert/open conversation under that `pageId` and store the inbound message (respect `metaMessageId` dedupe **per conversation or globally** — decide in follow-up; Meta id is globally unique today).
3. Reply path already uses the seller’s own `Page.accessToken` — each tenant replies with their connection’s token.
4. Explicitly reject “pick one winner” / sticky routing as the long-term product model unless owner revisits.

Track in [`technical-debt.md`](../roadmaps/technical-debt.md) § Integrations R1.

### R2 — Authenticated connect replay / Graph quota

No rate-limit in SPS-42. `branch=new|reconcile` is ops hygiene only. Future ticket if needed.

### R3 — Rollback / smoke

Code revert does not unsubscribe Meta. After smoke: disconnect local Page; Meta Layer-2 may remain (manual cleanup if needed). **No tokens or credentialed URLs in committed docs.**

### R4 — `FACEBOOK_ADAPTER=fake`

Full `FacebookPort` swap; fake `subscribePageMessages` is no-op.

### R5 — Reconcile does not refresh stored Page token — **ACKED 2026-08-09**

- [x] **Owner acknowledges:** CONNECTED re-POST can subscribe with a fresh `/me/accounts` token and return success **without** updating DB `Page.accessToken`. Publish / reply / inbound name resolution may keep using a stale stored token. Reconnect guidance is **not** universal today (see evidence table).

SPS-42 keeps **read-only** reconcile (subscription-only). Token persistence on reconcile is out of scope.

#### Future solution (owner direction — **out of SPS-42**; follow-up ticket)

**Product intent:** Best-practice UX so sellers are not stranded on stale tokens.

**Engineering / UX sketch (refine in follow-up — not implemented here):**

1. **Detect:** Map Graph auth/token failures on publish and reply to a stable client code (e.g. `PAGE_TOKEN_STALE` / reconnect required) — not only Messenger codes `-1`/`1`/`2`.
2. **Guide:** Flutter surfaces a clear action: Disconnect → Connect again (or a dedicated “Refresh Page connection” that **persists** the new Page token — deliberate mutation, separate from subscribe-only reconcile).
3. **Optional later:** On already-CONNECTED connect, offer explicit “Refresh token” that saves `accessToken` (+ name) after successful Graph list — product must choose subscribe-only vs refresh semantics; do not silently mutate in SPS-42.
4. Align copy FR/AR/EN.

Track in [`technical-debt.md`](../roadmaps/technical-debt.md) § Integrations R5.

---

## 8. Owner Meta probe (step-by-step)

**Purpose:** Confirm this Meta App accepts Page `subscribed_apps` with `messages` and returns the JSON shape our adapter will require. **Do not paste tokens into git, chat, or screenshots.**

### Prerequisites

- Meta App in **Development** mode (or Live) with Messenger product configured
- A Facebook **Page** you admin
- Nest may be stopped — this probe is **Graph-only** (no Dellali code required)
- Graph API version used in this repo: **v25.0**

### A. Get `PAGE_ID` and a Page access token

Pick one path:

**Path 1 — Graph API Explorer (easiest)**

1. Open [Graph API Explorer](https://developers.facebook.com/tools/explorer/).
2. Select **your Meta App** (not “Graph API Explorer” default app).
3. Get User Token → add permissions at least: `pages_show_list`, `pages_messaging`, `pages_manage_metadata` (and whatever Meta lists for Page subscribe).
4. Call `GET /me/accounts` → copy the Page’s `id` (= `PAGE_ID`) and that Page’s `access_token` (= Page token).  
   Or generate a Page token from the token dropdown if Explorer offers Page tokens.

**Path 2 — Already connected in Dellali**

1. After OAuth + Connect Page, your DB `Page.accessToken` / `platformPageId` are the values you need (read via Prisma Studio / SQL locally — **do not commit**).
2. Or use env fallbacks `FACEBOOK_PAGE_ID` + `FACEBOOK_PAGE_ACCESS_TOKEN` from `backend/.env` if you already use them.

### B. POST subscribe (step 1 of probe table)

In PowerShell (replace placeholders; keep tokens out of history if you can):

```powershell
$pageId = "<PAGE_ID>"
$pageToken = "<PAGE_ACCESS_TOKEN>"
curl.exe -s -X POST "https://graph.facebook.com/v25.0/$pageId/subscribed_apps?subscribed_fields=messages&access_token=$pageToken"
```

**Pass criteria:** HTTP success and JSON like:

```json
{ "success": true }
```

**Fail examples (do not treat as pass):** empty body; `{"success":false}`; `{"success":"true"}`; `{"error":{...}}`; `success:true` together with a non-null `error`.

Record privately: POST #1 **PASS / FAIL**.

### C. Repeat POST (step 3 — sequential repeatability)

Run the **same** curl again immediately.

Record: POST #2 **PASS / FAIL** (we expect success again; this is not a concurrency test).

### D. Optional GET — App ID match (step 4)

```powershell
curl.exe -s "https://graph.facebook.com/v25.0/$pageId/subscribed_apps?access_token=$pageToken"
```

Look for your app in the `data` list. Compare `id` to `FACEBOOK_APP_ID` in `backend/.env`.

Record: App ID match **YES / NO**.

### E. Probe result (owner)

```text
Probe: POST1=PASS POST2=PASS AppIdMatch=YES
Date: 2026-08-09
Notes: Sequential POSTs returned {"success":true}. GET subscribed_apps listed app name Dellali, subscribed_fields=["messages"], id matched owner Meta App (private confirm vs FACEBOOK_APP_ID).
```

| Step | Action | Pass? |
| ---- | ------ | ----- |
| 1 | POST `subscribed_apps?subscribed_fields=messages` | **PASS** |
| 2 | Object + `success === true` + `error` null/absent | **PASS** |
| 3 | Repeat POST — still success | **PASS** |
| 4 | Optional GET — App ID matches this app | **YES** |

---

## 9. Smoke + cleanup (after implementation)

| Step | Action | Result (2026-09-24) |
| ---- | ------ | ------------------- |
| 1 | Real adapter: connect Page → inbound DM **without** manual curl | **PASS** — OAuth + Connect Page; Nest `subscribePageMessages` attempt; webhook `POST` 200; conversation + messages persisted; Dellali Inbox shows inbound |
| 2 | Reconcile re-POST while CONNECTED → subscribe ok; DB token unchanged (R5) | **Deferred** — optional; not blocking (R5 residual already named) |
| 3 | Disconnect local Page afterward; Meta Layer-2 cleanup if needed | **Owner optional** — local disconnect when done testing |
| 4 | `npm run verify:backend` green | **PASS** (pre-smoke on implement) |
| — | Outbound reply Dellali → Messenger | **PASS** (owner confirmed) |

---

## 10. Definition of Done

- [x] Decisions 1–15 implemented
- [x] Tests in §5 green; `verify:backend`
- [x] R1 + R5 owner checkboxes above (**done** 2026-08-09)
- [x] Docs grep §6; Layer 1→2 (ops flipped to auto preferred 2026-09-24)
- [x] Meta probe §8 completed by owner
- [x] Smoke §9 (2026-09-24: connect → inbound without manual curl → reply OK; disconnect optional)
- [x] AGENTS_LOG + CHANGELOG; ADR-010 decision note finalized
- [x] No scope creep (R1 fan-out / R5 UX remain follow-ups)
