# SPS-76 — First-seller enrichment verification ledger

**Ticket:** [SPS-76](https://hamaniaymen123.atlassian.net/browse/SPS-76)  
**Branch:** `feature/SPS-76-w1-enrich-first-seller-product-enrichment-oauth`  
**Plans:** 00–07 package APPROVED; G3 decisions on SPS-76  
**ADR:** [ADR-013](../adr/ADR-013-inbox-realtime-websocket.md) — **Accepted** (G3 output)

## Vocabulary (Plan 00 — final AC statuses only)

| Status | Use |
| ------ | --- |
| `PASS` | Requirement met with cited evidence |
| `FAIL` | Requirement not met |
| `NOT VERIFIED` | Insufficient evidence yet |
| `DEFERRED` | Explicitly postponed (with residual) |
| `OWNER-APPROVED SCOPE CHANGE` | Owner waived/changed scope (Jira cited) |
| `KNOWN LIMITATION` | Accepted residual this pass |
| `NOT APPLICABLE` | Requirement does not apply (with reason) |
| `PENDING` | Staging/disposition before a final status — **never** a final Jira disposition |

Evidence source (`REPO-EVIDENCE`, `TEST`, `SMOKE`, `JIRA`, …) is recorded in an **Evidence** column or note — **not** prefixed onto the status (forbidden: `REPO PASS`, `PENDING(staging)`).

---

## Gate position

### Historical snapshot (batch-01 LLM review reconciliation — 2026-09-27)

```text
G3  PASS  (Jira 10181–10189 + ADR-013 Accepted)
 ↓
Implementation  present in working tree (agents have NOT committed)
  ⚠ G1 sequencing deviation: Plan 04 code landed before G1 runtime proof
  (see § G1 sequencing deviation below — aspirational order was G1 → implement)
 ↓
G1  NOT VERIFIED  — runtime single-instance evidence still required
 ↓
G6  PARTIAL — Nest verify:backend PASS (146); Flutter full gate incomplete
G7  NOT VERIFIED — smoke: SPS-50-01, SPS-48-02, WS-05 (+ video Graph E2E)
G8–G11  NOT VERIFIED
```

### Current snapshot (G11 PASS — 2026-10-01; merged to `develop`)

```text
G3  PASS  (Jira 10181–10189 + ADR-013 Accepted)
 ↓
Implementation  MERGED — PR #22 → develop
  merge: 3cfd46bb4a9a599c509d9c3431552a610f21af86
  head:  2331c5827468406fe46cd85523c2adb315374f44
  feature branch deleted on origin
 ↓
G1  PASS — local single Nest app instance (see § G1)
 ↓
G6  Nest verify:backend + Flutter gates — CI SUCCESS on PR #22 @ 2331c58
    (earlier local Nest+APK cite @ 6f9cb386; G10 authority = CI on merge head)
 ↓
G7  PASS (functional smoke) — WS-05, SPS-48-02, SPS-50-01, video Graph (SPS-46-C)
    SPS-46-C = functional smoke PASS once; ghost post_id → residual #15 / SPS-80
 ↓
G8  PASS — evidence reconciled 2026-09-30 (see § G8)
 ↓
G9  PASS — PR #22 reviewed + merged
    https://github.com/Hamani-Aymen/social-post-saas/pull/22
 ↓
G10 PASS — CI green on 2331c58 + merge to develop 2026-10-01
 ↓
G11 PASS (corrected 2026-10-01) — Plan 00 AC rules applied:
    Done kept: SPS-76, SPS-50, SPS-48, SPS-46 (trim = D-46 scope change)
    Reopened To Do: SPS-47 (10222), SPS-49 (badge NOT VERIFIED),
      SPS-77, SPS-78, SPS-79, SPS-80 (follow-ups not in PR #22)
    Comments 10262–10271 on tickets
```

**G3 = PASS. ADR-013 Accepted.**  
**D-47:** Gate B discovered; **SPS-47-01 status = `PENDING`** until owner explicitly approves comment **10222** (then flip to `OWNER-APPROVED SCOPE CHANGE`) or rejects (`FAIL`).

### G1 sequencing deviation (Plan 00)

```text
G1 sequencing deviation:
Plan 04 implementation exists in the working tree before runtime
single-instance evidence was materialized.

Disposition:
No WS topology-dependent AC may reach PASS until G1 is proven.
No additional implementation expansion is permitted until G1 PASS
or an owner-approved topology change/ADR amendment is recorded.
```

### Batch-00/01 review actions absorbed

| Reviewer note | Disposition |
| ------------- | ----------- |
| Batch 00: lock-resolved versions; A10/A8 call-sites; Architecture A wording | Kept |
| **P0-1** G1 needs runtime topology evidence | G1 → **NOT VERIFIED**; template below |
| **P0-2** Forbidden statuses (`REPO PASS`, `PENDING(staging)`) | Vocabulary tightened; matrices split Evidence / Status |
| **P1-1** Duplicate SPS-47 rows | Split `SPS-47-MUTATION-DISCOVERY` / `SPS-47-01` |
| **P1-2** CORS freeze list | ADR-013 + § CORS evidence below |
| Claude: SPS-47 Gate B (not A / NOT APPLICABLE) | Gate B → D-47 path; **SPS-47-01 = PENDING** until 10222 owner sign-off |
| Batch-01 re-check: premature `OWNER-APPROVED SCOPE CHANGE` | Corrected to `PENDING` |
| Batch-01 re-check: G1 sequence vs Plan 04 code | Explicit deviation note above |

---

## G0 — Baseline (captured 2026-09-26)

| Field | Value |
| ----- | ----- |
| HEAD SHA | `dbb6141306e3193b6cfe5bfe93d437efccdf41d8` |
| Branch | `feature/SPS-76-w1-enrich-first-seller-product-enrichment-oauth` |
| Working tree at G0 | clean (tracked); implementation begins after G3 |
| Node | `v24.18.0` |
| Nest `@nestjs/common` range | `^10.0.0` → resolved **10.4.22** |
| Flutter | **3.47.1** / Dart **3.13.1** |
| `backend/package-lock.json` SHA-256 (G0) | `66C3014FD24F6E67AFA2471F2AB11AEFB092E86DCEA1C98825838A7D9DE0F7FF` |
| `frontend/pubspec.lock` SHA-256 (G0) | `1DC2FB123F984462A85677BBF568EDDC3CB79997B1975FE3A9F23840F59B6C94` |
| Selected WS packages (pre-add) | `@nestjs/websockets@10.4.22`, `@nestjs/platform-socket.io@10.4.22`, `socket_io_client@3.1.6`, `app_links@7.2.1` |

### Resolved lock versions (tested tree)

| Package | Manifest | Lock resolved |
| ------- | -------- | ------------- |
| `@nestjs/websockets` | `^10.4.22` | **10.4.22** |
| `@nestjs/platform-socket.io` | `^10.4.22` | **10.4.22** |
| `socket.io` (transitive) | — | **4.8.1** |
| `socket_io_client` | `^3.1.6` | **3.1.6** |
| `app_links` | `^7.2.1` | **7.2.1** |

### Plan 01 A1/A8/A10 call-site evidence

| Claim | Evidence | Status |
| ----- | -------- | ------ |
| OptionBuilder A10 on 3.1.6 | `inbox_realtime_client.dart`: attempts 8, delay 1000, delayMax 5000, randomizationFactor 0.5, timeout 20000 | `PASS` |
| Transport websocket-only | Nest `transports: ['websocket']`; Flutter `setTransports(['websocket'])` | `PASS` |

---

## G1 — Topology

| Claim | Evidence | Status | Gate effect |
| ----- | -------- | ------ | ----------- |
| Single Nest process for this pass’s target environment | **Local 2026-09-29:** `npm run start:dev` → PID 19148 = sole `dist/src/main` (parent PIDs 22276 npm + 28860 Nest CLI watch only). `APP_PORT=3001`. Health `GET /api/v1/health` → `{"status":"ok"}`. Repo: no Redis Socket.IO adapter / no cluster. | `PASS` | WS topology ACs may proceed to G7 smoke; friend-beta/staging/prod need their own G1 row if different deploy |
| Multi-instance WS | Would require Redis/Socket.IO adapter; out of this pass’s architecture | `NOT APPLICABLE` | Plan 04 remains blocked for multi-instance unless owner expands architecture / ADR |
| Nav return → InboxCubit.load | `await context.push` then `InboxCubit.load` — not dispose; not markRead-on-pop (`inbox_screen.dart`) | `PASS` | — |

### G1 runtime evidence (local — 2026-09-29)

```text
G1 topology:

Environment:
  local (Windows; tip 6f9cb3868af6a622e6609a5230ca52fe4c9c3a94)

Runtime evidence:
  start command: cd backend && npm run start:dev
  process tree:
    22276  npm run start:dev
    28860  @nestjs/cli (watch)
    19148  node …/backend/dist/src/main   ← sole Nest HTTP+WS process
  listen: APP_PORT=3001 (IPv6 ::)
  health: Invoke-RestMethod / curl.exe http://localhost:3001/api/v1/health
          → status=ok (2026-09-29T09:50:50Z / 09:51:03Z)
  operator: owner (human)

Observed:
  exactly one Nest main process serves HTTP (+ Socket.IO when enabled);
  no Socket.IO Redis/shared adapter configured.

Conclusion:
  PASS — single-instance topology proven for local this pass.
```

**Note:** Friend-beta / staging / prod remain separate environments — re-run this template there before claiming G1 for those deploys.

**Until G1 is `PASS` for an environment:** Plan 04 WebSocket ACs that depend on single-instance topology must not be marked final `PASS` for that environment (see § G1 sequencing deviation). Local G1 is now `PASS`.

### SPS-49 Architecture A sequence

```text
Thread opens
  → GetMessagesUseCase
  → server markRead (unreadCount=0 only; status unchanged — does not un-archive)
  → then findByConversationId → messages returned
  (mark-before-fetch is intentional: early pop while fetch in flight still
   usually sees cleared unread on Inbox reload; residual: fetch fail after mark)

Return to Inbox (route pop after await push)
  → InboxCubit.load()
  → authoritative unreadCount reconciliation from REST list
```

---

## CORS evidence (Plan 01 A8 — P1-2)

| Item | Observed |
| ---- | -------- |
| HTTP gate symbol | `shouldEnableCors` in `backend/src/common/http/cors.policy.ts` |
| HTTP enable site | `main.ts`: `if (shouldEnableCors(APP_ENV)) app.enableCors()` |
| Development / test / non-production | `APP_ENV !== 'production'` → CORS **enabled** via Nest `enableCors()` **with default options** (reflects request Origin; no explicit allow-list array in repo) |
| Production | `APP_ENV === 'production'` → CORS **not** enabled via this gate |
| Socket.IO | `InboxRealtimeGateway` `@WebSocketGateway({ cors: { origin: true } })` — reflects request origin when handshake CORS applies; transports `['websocket']` only |
| Residual | No frozen explicit origin allow-list string array in repo; behavior is env-gated defaults. Tightening allow-list = follow-up if required |

Also recorded in [ADR-013](../adr/ADR-013-inbox-realtime-websocket.md) § CORS / TLS.

---

## Decisions (G3)

| ID | Disposition | Jira |
| -- | ----------- | ---- |
| D-49 | Graph mark_seen → `OWNER-APPROVED SCOPE CHANGE` (local Architecture A only) | comment 10181 |
| D-46 | Video trim → `OWNER-APPROVED SCOPE CHANGE` / `DEFERRED` | comment 10182 |
| D-DIGITS | Arabic UI Western digits 0–9 | comment 10183 |
| D-PR | One branch / one PR | comment 10184 |
| D-SCHEME | `dellali://oauth/callback`; custom-scheme `KNOWN LIMITATION` | comment 10185 |
| D-R1 | Persist+emit winner = retained `Page.userId`; fan-out N/A | comment 10186 |
| D-47 conditional policy | Approved at G3: instantiate only if Gate B. **Gate B now triggered** (E-MEDIA-011). Instantiation filed; **owner approval still PENDING** | G3: 10187 · instantiate: **10222** |
| ADR-013 design | Accepted | comment 10188 |
| G3 index | Package decisions indexed | comment 10189 |

**G3 result:** `PASS`.

### D-47 instantiation (batch-01 — Gate B discovered)

| Field | Value |
| ----- | ----- |
| Discovery | **Gate B** — no existing media-edit / media-replace mutation path |
| Evidence | E-MEDIA-011: `UpdatePostUseCase` updates content + `scheduledFor` only |
| Create/publish XOR | Separate: Nest create/publish already enforces photos XOR video (Plan 03 create table) — not a substitute for SPS-47 same-type-on-replace |
| Required disposition | `SPS-47-01` cannot `PASS` via UI-only → must become `OWNER-APPROVED SCOPE CHANGE` (D-47) or `FAIL` after owner reply |
| Current `SPS-47-01` status | **`PENDING`** — comment 10222 is a request for approval, not yet owner-approved Jira evidence |
| Clear-media | Out of scope with reason: no update-media mutation path (E-MEDIA-011); create-path clear of unpicked/local picker state remains UX-only |

---

## Security acceptance matrix

| Security property | Evidence | Status |
| ----------------- | -------- | ------ |
| Missing JWT rejected | Nest handshake suite incomplete | `PENDING` |
| Invalid JWT rejected | Nest handshake suite incomplete | `PENDING` |
| Expired JWT at handshake rejected | Nest handshake suite incomplete | `PENDING` |
| Mid-session expiry disconnect | Nest timer suite incomplete | `PENDING` |
| Expiry timer cleared on disconnect | Nest timer suite incomplete | `PENDING` |
| Shared AuthJwtVerifier HTTP + WS | `AuthJwtVerifier` + `JwtStrategy` delegate; unit tests | `PASS` |
| Reconnect rejects stale token | Auto-reconnect off; service re-reads `TokenStorage` before each connect (unit: token A→B on unexpected disconnect) | `PASS` (reread path unit); Nest handshake reject still G6 |
| Room = validated user.id only | — | `PENDING` |
| User A cannot receive User B event | — | `PENDING` |
| Token absent from logs / query | Code review: `auth.token` only | `PASS` |
| Disabled → `realtime_disabled`; REST OK | Handler unit: `_handleServerSignal` → `disabled` + late disconnect suppressed; **REPO:** `socket.on('error')` wired in `connect()`. Live inbound delivery: **WS-05 PASS** (G7) | `PASS` (handler + REPO + WS-05) |
| Flutter no reconnect loop when disabled | Handler unit: unexpected count stays 0 after disabled + simulated late disconnect | `PASS` (handler unit); live disabled-loop on device `NOT VERIFIED` |
| Logout prevents reconnect | `_sessionGeneration` after logout; in-flight `readToken` aborted (unit) | `PASS` (unit) |
| Reconnect uses current token | Library auto-reconnect disabled; service re-reads `TokenStorage`; unit: token A→B + connect→drop→unexpected (flags reset) | `PASS` (unit reread + drop path); live drop→reconnect on device `NOT VERIFIED` |
| auth_failed late-disconnect race | `_manualDisconnect=true` on auth_failed; unit: second simulated disconnect does not double-fire unexpected | `PASS` (unit) |
| Reconnect timing (ADR-013) | Manual scheduler: backo2-compatible delay (base 1s, max 5s, factor 2, jitter 0.5), max 8, single pending Timer; exhaustion → `disconnected` | `PASS` (unit delay + coalesce + exhaustion) |
| WS-RESUME-SKIP — `resumed` must not `connect()` when already `connected`/`connecting` | REPO: `inbox_realtime_service.dart:164-172` (`d1c59861`); unit: `resumed while connected does not tear down socket` | `PASS` (REPO + unit) |

---

## Feature matrices (Plan 07)

### OAuth (SPS-50)

| ID | Claim | Evidence | Status |
| -- | ----- | -------- | ------ |
| SPS-50-01 | Cold/warm/adb deep-link smoke | A1–A3 PASS 2026-09-29 Android (`flutter run` TECNO): adb VIEW + cold after fresh login. A4 2026-09-29: Meta OAuth in **Flutter web Chrome** → Nest interstitial **Open Dellali** (callback OK; pages listed). `dellali://` click **N/A on web** (Android-only); Android deep link already covered by A1–A3. | `PASS` (SMOKE; A4 web return = Nest HTML + manual tab; scheme on Android via A1–A3) |
| SPS-50-02 | Reconnect CTA | Widget test `connect_screen_oauth_cta_test.dart` | `PASS` (widget) |
| OAUTH-HTML-A | Nest HTML disposition A | REPO | `PASS` |
| OAUTH-REPLAY | State replay without jti | REPO | `KNOWN LIMITATION` |
| OAUTH-URI | Builder exact query + round-trip + reject ambiguous | Nest unit calls `buildDellaliOAuthCallbackUri` (exact `?status=&reason=` for all enum reasons) | `PASS` |
| OAUTH-I7 | URLSearchParams reserved-char encoding | Nest unit on same `URL`/`searchParams` stack; **not** production-builder input (enum-finite reasons) — labeled platform defense-in-depth | `PASS` (platform) |
| OAUTH-I3 | AUTH_LOADING / cold-start gate | Service unit + host starts after `onAuthState`; **REPO:** `setupServiceLocator` awaits `resolveSessionNotifier` then builds router; `AuthCubit` constructed later in route builders and seeds from that singleton. **Contract note:** REPO evidence rests on `resolveSessionNotifier` awaiting `CheckSessionUseCase.execute()` / token fallback (`inject_core.dart`) — call-site `await` alone is not storage proof. Device smoke: **SPS-50-01 `PASS`** (2026-09-29 A1–A3). | `PASS` (unit + REPO + SPS-50-01 smoke) |
| OAUTH-I9 | In-flight duplicate coalesce ≤1 refetch | Service unit with pending `refresh()` | `PASS` (unit) |

### Video (SPS-46 / SPS-47)

| ID | Claim | Evidence | Status |
| -- | ----- | -------- | ------ |
| SPS-46-A | Flutter picker + upload | REPO: `post_editor_screen.dart` ImagePicker + `_pickVideo` / photo pick; G7 SPS-46-C exercised real device pick→upload | `PASS` (REPO + SMOKE via SPS-46-C) |
| SPS-46-B | Backend video publish path | SPS-41 path + Nest `publish-post.use-case.spec` video publish; G7 SPS-46-C live Graph | `PASS` (REPO + TEST + SMOKE) |
| SPS-46-C | Live Graph E2E | Local 2026-09-29 Android: chunked `videoTransfer` → finish → `videoPoll` → `read` success (Nest logs ~16:41–16:42). Prior attempt same day hit 60s `transferFinishMs` (`VIDEO_PROCESSING_TIMEOUT`) — uplink/size vs duration. Same-day retry later: finish/poll OK but one-shot feed `post_id` GET failed (Meta still published video; Dellali 400) — tracked residual #15 / [SPS-80](https://hamaniaymen123.atlassian.net/browse/SPS-80); **not** reliable `post_id` resolution. | `PASS` (SMOKE local; functional once — see SPS-80) |
| SPS-46-02 | Trim | D-46 | `OWNER-APPROVED SCOPE CHANGE` (`DEFERRED` residual) |
| SPS-47-MUTATION-DISCOVERY | Classify media-replace path | E-MEDIA-011 → **Gate B** | `PASS` |
| SPS-47-01 | Same-type on media replace | E-MEDIA-011; required final disposition = `OWNER-APPROVED SCOPE CHANGE` via D-47 **or** `FAIL`; Jira **10222** (await owner) | `PENDING` |
| CREATE-XOR | Create photos XOR one video | Nest `create-post.use-case.spec` rejects mixed paths; publish XOR REPO; Flutter opposing pick buttons disabled (`post_editor_screen.dart`); ARB/AppFailure XOR message unit | `PASS` (TEST + REPO) |
| CLEAR-MEDIA | Clear disposition | **Create-picker Clear media** = local draft UX only — REPO shipped (independent of D-47). **Update/replace same-type** on existing posts = E-MEDIA-011 / D-47 / **10222** — still `PENDING` owner disposition | `PASS` (create UX); update path `PENDING` via SPS-47-01 |
| VIDEO_PUBLISH_DISABLED | Typed code + Flutter map | Nest unit + Flutter map test | `PASS` |
| APP-FAILURE-CTX | Video timeout/publish failures require caller `DioFailureContext` (not `/media`/`/publish` URL heuristics) | Flutter unit: photo upload timeout ≠ `videoUploadTimeout`; photo publish timeout ≠ `videoPublishFailed` | `PASS` (unit) |
| APP-FAILURE-MSG | Nest message literals mapped to ARB | Flutter unit uses **independent** Nest string literals (not `kBackend*` imports); REPO sites: `create-post.use-case.ts` XOR; `publish-post.use-case.ts` XOR; `media-storage.service.ts` `Video exceeds` + unsupported video; `real-facebook.adapter.ts` XOR | `PASS` (unit + REPO cite); residual: prefer stable Nest `code`s for XOR/size/format |
| APP-FAILURE-EDIT | Edit→`_publishOnly` uses tracked `_postIsVideo` from create/load (not `/publish` URL) | REPO: `post_editor_screen.dart` sets `_postIsVideo` on create + load; `_publishOnly` selects `videoPublish` vs `photoPublish` | `PASS` (REPO) |
| D-VIDEO-SIZE | No Flutter authoritative max | REPO | `PASS` |
| Duration/codec | No contract limit | — | `KNOWN LIMITATION` (+ NOT SPECIFIED note) |
| Memory buffer | Whole-file buffer | E-MEDIA-008 | `KNOWN LIMITATION` |

### Realtime (ADR-013)

| ID | Claim | Evidence | Status |
| -- | ----- | -------- | ------ |
| WS-01.. | Auth / emit / kill / reconnect suite | Partial Flutter/Nest units in security matrix; Nest handshake suite incomplete | `NOT VERIFIED` (suite) |
| WS-04h | Cubit generation guard | Flutter unit | `PASS` |
| EMIT-SAVE | Emit after save + retained userId | Nest receive unit | `PASS` |
| WS-05 | Smoke T2&lt;T3&lt;T5&lt;T6 | Local 2026-09-29: `npm run start:dev:tunnel` + live Messenger DM → Nest receive + Inbox **instant/auto update** (TECNO KL4; screenshots `frontend/flutter_01.png`, `flutter_02.png`) | `PASS` (SMOKE local) |
| WS-RESUME-SKIP | `resumed` skips `connect()` when already `connected`/`connecting` | REPO `inbox_realtime_service.dart:164-172` (`d1c59861`); unit in `inbox_cubit_test.dart` | `PASS` (REPO + unit) |
| Coalesce | Not implemented | Plan freeze | `KNOWN LIMITATION` |
| G1 dependency | Single-instance topology proven (local) | Runtime: sole `dist/src/main` PID 19148 + health on `:3001` | `PASS` (local) |

### Mark-read (SPS-49)

| ID | Claim | Evidence | Status |
| -- | ----- | -------- | ------ |
| SPS-49-01 | Local read + badge Architecture A | REPO Architecture A sequence + `MARKREAD-STATUS` + `THREAD-LOAD-GEN` widget PASS. Full AC matrix (badge unread 1→0 without pull, multi-conversation isolation, failure modes) **not** device-proven in G7 | `NOT VERIFIED` (Architecture A REPO + gen-guard PASS; badge AC incomplete) |
| SPS-49-02 | Graph customer read/seen (`mark_seen`) | D-49 — **out of this pass**. Confirmed 2026-09-29 smoke: opening thread in Dellali does **not** mark read on Facebook/Messenger; customer still sees unread until Meta-side read. Future ticket if product wants Graph `mark_seen`. | `OWNER-APPROVED SCOPE CHANGE` |
| MARKREAD-STATUS | `markRead` must not force `OPEN` / un-archive | Nest `PrismaConversationRepository.markRead` clears `unreadCount` only | `PASS` (REPO) |
| THREAD-LOAD-GEN | Thread `_load` rejects stale overlapping loads | Widget: `conversation_thread_load_generation_test.dart` (slow then fast via `reloadOpenThread`) | `PASS` (widget) |

### i18n (SPS-48)

| ID | Claim | Evidence | Status |
| -- | ----- | -------- | ------ |
| SPS-48 keys/parity | EN/FR/AR message-key set + non-empty translations | `arb_parity_test.dart` in G6 `flutter test` (55); analyze clean (gen-l10n) | `PASS` (G6) |
| D-DIGITS | Arabic UI Western digits 0–9 for count badges | `western_digits.dart` + `western_digits_test.dart` (`Intl.defaultLocale = 'ar'` then ASCII asserts) | `PASS` (unit) |
| UNREAD-A11Y | Unread badge exposes `l10n.unreadCount` to screen readers | `inbox_screen.dart` `Semantics(label: …, excludeSemantics: true)` | `PASS` (REPO) |
| SPS-48-02 | Arabic RTL device matrix | Owner smoke 2026-09-29: TECNO KL4 (Android 14); locale `ar`; default textScaler; RTL + Western digits on day-1 screens (Login/Posts/Inbox/Thread/Connect). Screenshots `frontend/flutter_01.png`, `flutter_02.png` | `PASS` (SMOKE) |
| Golden screenshots | ADR-011 | — | `DEFERRED` |
| Nest HTML | Disposition A outside Flutter ARB | Plan 02/06 | `NOT APPLICABLE` |

---

## Residuals (canonical)

1. **R1** — single persist/emit winner; D-R1 this pass.  
2. **G1** — **PASS local** (2026-09-29); friend-beta/staging/prod still need own proof if deploy differs.  
3. WebSocket-blocked networks → REST + pull-to-refresh.  
4. Duplicate WS → redundant REST loads (no coalesce).  
5. OAuth state 10m replay without jti.  
6. Custom scheme not exclusive (D-SCHEME).  
7. Video: no client size warning; no duration check; in-memory upload; orphan/ghost (SPS-41).  
8. Kill switch: upload may succeed before publish-time `VIDEO_PUBLISH_DISABLED`.  
9. Nest OAuth HTML outside Flutter ARB (disposition A).  
10. **SPS-47-01 / D-47** — Gate B discovered; owner scope-change disposition **`PENDING`** until Jira comment **10222** is confirmed (then `OWNER-APPROVED SCOPE CHANGE`) or rejected (`FAIL`).  
11. CORS uses Nest defaults + env gate; no explicit origin allow-list array.  
12. **Customer “seen” on Facebook/Messenger** — not updated when seller opens thread in Dellali (no Graph `mark_seen`). **SPS-49-02 / D-49** = `OWNER-APPROVED SCOPE CHANGE` this pass; re-open only with owner + new ticket.  
13. **Stale access JWT → Inbox Nest 401 flood** until manual logout. Owner disposition **A** (2026-09-29): force-logout now = [SPS-77](https://hamaniaymen123.atlassian.net/browse/SPS-77); refresh later = [SPS-78](https://hamaniaymen123.atlassian.net/browse/SPS-78). **Does not** fail G7 OAuth / SPS-50-01 AC. Comment on SPS-76: **10255**.  
14. **No Disconnect Facebook Login** — Page disconnect only; `FacebookAuth` uncleared by client. Follow-up [SPS-79](https://hamaniaymen123.atlassian.net/browse/SPS-79) (revoke + cascade Pages). SPS-76 comment **10260**.  
15. **Video ghost / `post_id`:** finish OK then one-shot `post_id` GET failed; Meta still showed video. Follow-up [SPS-80](https://hamaniaymen123.atlassian.net/browse/SPS-80) (retry + feed fallback + ENV budgets + phase UX). Not closed by “maybe published” copy.

---

## G8 — Evidence reconciliation (2026-09-30)

**Result:** `PASS`  
**Tip reconciled:** `c3658417e4d347373077833a20422cb8450a546c`  
**Base:** `dbb6141306e3193b6cfe5bfe93d437efccdf41d8` (G0 / `origin/develop` merge-base)

### Closure checklist

| Check | Result |
| ----- | ------ |
| Plans 01–07 package APPROVED; G3 D-* Jira 10181–10189 | `PASS` |
| No unresolved product OR in PASS rows | `PASS` |
| Every PASS cites evidence (REPO / TEST / SMOKE / JIRA) | `PASS` |
| Stale PENDING cleaned (SPS-46-A/B, CREATE-XOR, CLEAR-MEDIA create) | `PASS` |
| Stale “until G7” security wording vs WS-05 | `PASS` |
| Open rows honest (`PENDING` / `NOT VERIFIED` / residuals) | `PASS` — listed below |
| Exact residual tracker keys | `PASS` — see § Residual trackers |

### Explicitly not PASS (do not Done without disposition)

| ID | Status | Blocks G11 Done for |
| -- | ------ | ------------------- |
| SPS-47-01 | `PENDING` (10222) | SPS-47 |
| SPS-49-01 | `NOT VERIFIED` (badge AC) | SPS-49 overall (local AC incomplete) |
| SPS-49-02 | `OWNER-APPROVED SCOPE CHANGE` | — (Graph out) |
| Nest JWT handshake / room isolation suite | `PENDING` / `NOT VERIFIED` | Full WS security claim |
| Live drop→reconnect / disabled-loop on device | `NOT VERIFIED` | Optional hardening; WS-05 inbound PASS |

### Residual trackers (exact keys)

| Residual | Tracker |
| -------- | ------- |
| R1 fan-out | [`technical-debt.md` § R1](../roadmaps/technical-debt.md) + D-R1 comment 10186 |
| Graph mark_seen | D-49 / SPS-49-02; reopen only with new ticket |
| SPS-47 / D-47 | Jira comment **10222** |
| Session 401 force-logout | [SPS-77](https://hamaniaymen123.atlassian.net/browse/SPS-77) |
| Access/refresh tokens | [SPS-78](https://hamaniaymen123.atlassian.net/browse/SPS-78) |
| Disconnect Facebook Login | [SPS-79](https://hamaniaymen123.atlassian.net/browse/SPS-79) |
| Video post_id / budgets / UX | [SPS-80](https://hamaniaymen123.atlassian.net/browse/SPS-80) |
| RTL goldens | ADR-011 deferred — **no Jira yet** (create before G11 if SPS-48 Done requires it) |
| App Links | D-SCHEME KNOWN LIMITATION — follow-up when production-hardening |

---

## G9 — PR draft (agent; human opens PR)

```markdown
## Summary
- SPS-76 first-seller enrichment: OAuth `dellali://` return, video XOR create + Graph smoke,
  inbox Socket.IO (ADR-013), mark-read Architecture A, FR/AR/EN + D-DIGITS.
- go_router `errorBuilder` recovers only `dellali://` (visible page-not-found otherwise).
- Follow-ups ticketed: SPS-77/78 (401), SPS-79 (FB Login disconnect), SPS-80 (video post_id).

## Evidence
- Ledger: `docs/ai/SPS-76-first-seller-enrichment-verification.md` (G0–G8)
- G6: Nest `verify:backend` 148 @ `6f9cb386`; Flutter analyze + **55** tests; APK @ `6f9cb386`
- G7 smoke (local): SPS-50-01, SPS-48-02, WS-05, SPS-46-C (functional once; SPS-80 residual)
- Tip: `c365841…` on `feature/SPS-76-w1-enrich-first-seller-product-enrichment-oauth`

## Rollback
- Video-only: `VIDEO_PUBLISH_ENABLED=false`
- WS-only: `INBOX_REALTIME_ENABLED=false`
- OAuth / coupled: revert PR (D-PR)

## Not Done / open
- SPS-47-01 awaits owner on comment 10222
- SPS-49-01 badge AC `NOT VERIFIED`; SPS-49-02 Graph out (D-49)
- Nest JWT handshake suite incomplete
- RTL goldens: no Jira yet (ADR-011 deferred)

## Test plan
- [ ] CI green on PR SHA (G10)
- [ ] Spot-check OAuth deep link + Inbox live on friend-beta APK if shipping that binary
```

**Human:** PR #22 merged to `develop` 2026-10-01 (`3cfd46b…`). G9/G10/G11 PASS (G11 corrected premature Dones on SPS-47/49/77–80).

---

## One-PR packaging (D-PR)

Single feature branch / single PR for Plans 01–07. Agents do not git commit; human stages/commits/pushes.

**G9 scope note (Batch 02 export):** `service_locator.dart` also calls `InboxRealtimeService.bindSession(sessionNotifier)` immediately after OAuth DI registration. That line is Plan 04 / SPS-49 realtime wiring sequenced on the same session singleton — intentional co-location under D-PR, not an OAuth behavior change. Confirmed at Batch 02 review; do not treat as Batch 02 scope creep at G9.

---

## Evidence log

| When | What | Result |
| ---- | ---- | ------ |
| 2026-09-26 | G0 + ADR Accepted | Done |
| 2026-09-26 | `npm run verify:backend` | Nest G6 slice `PASS` (146) |
| 2026-09-26 | Flutter analyze / tests (agent) | Reconfirm at G6 |
| 2026-09-27 | Batch-00 review | Absorbed |
| 2026-09-27 | Batch-01 ChatGPT+Claude | P0/P1 + SPS-47 Gate B / D-47 fix |
| 2026-09-27 | Batch-01 re-check | SPS-47-01 → `PENDING`; D-47 Decisions↔10222; G1 sequencing deviation recorded |
| 2026-09-27 | Batch-01 APPROVED cleanup | CLEAR-MEDIA → `PENDING` (D-47 dep); multi-instance WS Status=`NOT APPLICABLE` + Gate effect; diagram matches deviation |
| 2026-09-27 | Batch-02 ChatGPT+Claude | **PASS**; ChatGPT P2 encoding evidence cleaned (production builder exact strings + renamed platform I7); Claude DI contract note + G9 `bindSession` co-location note |
| 2026-09-27 | Batch-03 ChatGPT+Claude | **CHANGES REQUIRED** absorbed: P1 `DioFailureContext` (no URL video inference); P2 remove unreachable switch-confirm; CLEAR-MEDIA create UX ≠ D-47; message pins + timeout unit tests |
| 2026-09-27 | Batch-03 re-review | Independent Nest message literals in tests; FR/AR `liveUpdatesUnavailable`/`connectingRealtime`; clear-dialog uses `clearMedia`; APP-FAILURE-EDIT + APP-FAILURE-MSG REPO cites |
| 2026-09-27 | Batch-03 ChatGPT | **APPROVED / PASS** (deferred: D-47/10222, G6 ARB/suite, APP-FAILURE-EDIT KNOWN LIMITATION, Nest codes residual) |
| 2026-09-27 | Export hygiene | `FILES_TRACKED` = non-empty delta vs `develop...HEAD` (or dirty WT); not merely “in git index” |
| 2026-09-27 | Batch-04 Claude re-review | auth_failed late-disconnect race fixed (`_manualDisconnect`); disabled/auth handler tests via `_handleServerSignal`; ledger honest (handler PASS, live delivery NOT VERIFIED/G7); ADR-013 reconnect = manual backoff |
| 2026-09-28 | Batch-04 ChatGPT+Claude | Manual reconnect matches ADR backo2 timing (jitter 0.5); single pending Timer; token A→B reread unit; ledger evidence tightened |
| 2026-09-28 | Batch-04 ChatGPT+Claude | **APPROVED / PASS**; ADR exhaustion budget stated; live drop/delivery stays G7; Nest gateway suite still G6. *(Resume-skip residual later closed — see WS-RESUME-SKIP / Batch-07.)* |
| 2026-09-29 | Batch-05 ChatGPT+Claude | **CHANGES REQUIRED** absorbed: `markRead` no longer forces `OPEN`; thread `_load` generation guard; `reloadOpenThread` ownership; Architecture A ledger order corrected |
| 2026-09-29 | Batch-05 ChatGPT+Claude | **APPROVED / PASS**; `SPS-49-01` stays `PENDING` until G6; `THREAD-LOAD-GEN` widget evidence added |
| 2026-09-29 | Batch-06 ChatGPT+Claude | **APPROVED / PASS** after absorb: `AppFailure` comment (no OAuth); wire `unreadCount` Semantics; `western_digits_test` + `arb_parity_test`; `D-DIGITS`/`UNREAD-A11Y` PASS; `SPS-48 keys/parity` + `SPS-48-02` stay PENDING (G6/G7) |
| 2026-09-29 | Batch-06 Claude follow-up | `western_digits_test` sets `Intl.defaultLocale = 'ar'` (tearDown restore) so D-DIGITS proves locale override, not ambient-en coincidence |
| 2026-09-29 | Batch-07 ChatGPT+Claude | **CHANGES REQUIRED** absorbed: G1 matrix row → `NOT VERIFIED`; gate-position current snapshot (Nest 148); `WS-RESUME-SKIP` unit evidence (REPO already had guard; evidence log residual closed); `backend-nestjs.md` folder names match repo; `frontend-flutter.md` cites `arb_parity_test`; PR body **NOT REVIEWED** |
| 2026-09-29 | Batch-07 ChatGPT+Claude re-review | **APPROVED / PASS**; G1 remains `NOT VERIFIED`; G6/G7/D-47 boundaries unchanged; PR body remains NOT REVIEWED; `WS-RESUME-SKIP` REPO cite = `inbox_realtime_service.dart:164-172` (`d1c59861`, 2026-09-28) |
| 2026-09-29 | Human commit + push | Branch tip `0bb93fc` on `origin/feature/SPS-76-w1-enrich-first-seller-product-enrichment-oauth`; working tree clean. G6/G7 still need reconfirm against this SHA if gates run later. |
| 2026-09-29 | G6 human run | tip `6f9cb386…`: Nest verify:backend **PASS** (148); `flutter analyze` clean; `flutter test` **52 passed**; `build_release.ps1` → `app-release.apk` 56.0MB. G6 automated → **PASS**. G1/G7 unchanged. |
| 2026-09-29 | G1 local runtime | tip `6f9cb386…`: sole Nest `dist/src/main` PID **19148**; `APP_PORT=3001`; health `status=ok`. G1 → **PASS** (local). Friend-beta/staging/prod still need own G1 if deployed differently. |
| 2026-09-29 | G7 / WS-05 smoke | `npm run start:dev:tunnel` (not bare `ngrok`); live Messenger → Inbox instant update. **PASS**. Residual: Facebook/Messenger customer “seen” absent — D-49 / SPS-49-02 (no Graph `mark_seen`). Evidence: `frontend/flutter_01.png`, `flutter_02.png`. |
| 2026-09-29 | G7 / SPS-48-02 smoke | Owner: Arabic RTL + D-DIGITS on TECNO KL4 — **PASS**. |
| 2026-09-29 | Session 401 disposition A | Owner: force-logout now ([SPS-77](https://hamaniaymen123.atlassian.net/browse/SPS-77)); refresh later ([SPS-78](https://hamaniaymen123.atlassian.net/browse/SPS-78)). Residual #13; SPS-76 comment 10255. Docs only this pass — no `src/`. |
| 2026-09-29 | SPS-50-01 A1 FAIL → fix | adb deep link → go_router `no routes for location: dellali://…`. Patch `errorBuilder` / `routerRecoveryLocation` (**dellali-only** recovery; other unmatched routes stay visible); unit test; re-smoke via `flutter run`. |
| 2026-09-29 | SPS-50-01 A1–A4 | A1–A3 Android PASS; A4 Meta via Flutter **Chrome web** → Nest Open Dellali interstitial + pages list; `dellali://` click expected no-op on web. **SPS-50-01 → PASS**. OAUTH-I3 device smoke cite updated to PASS. |
| 2026-09-29 | G7 / SPS-46-C video | First try: transfer timeout @ 60s budget. Retry: start→transfer→finish→poll→read **success** (~11s clip) — functional smoke **PASS**. Later same day: finish OK + `post_id` GET fail while Meta published (ghost) → residual #15 / SPS-80. Limit = wall-clock upload budget, not video duration. |
| 2026-09-29 | Pre-commit review absorb | ChatGPT+Claude: G6 snapshot distinguishes last verified `6f9cb386` vs `71669c3`+WT router; OAUTH-I3 PENDING drift fixed; SPS-46-C ghost clause; CHANGELOG Batch 07 restored (+ toolchain bullet); `onException` blanket → dellali-scoped `errorBuilder`. |
| 2026-09-29 | G6 Flutter reconfirm (post-router) | WT on `71669c3` + router fix: `flutter analyze` clean; `flutter test` **55 passed** (oauth_router_recovery ×3). Nest verify + APK still cited @ `6f9cb386` (no backend change this window). |
| 2026-09-29 | Human commit + push | Tip `fbfc752…` on origin (router `e959a6a…` + docs). Working tree clean. G8–G11 still open for PR. |
| 2026-09-30 | G8 evidence reconciliation | Tip `c365841…`: matrix honesty (SPS-46-A/B, CREATE-XOR, CLEAR-MEDIA create → PASS; SPS-49-01 → NOT VERIFIED; WS-01 suite → NOT VERIFIED); residual tracker keys; PR draft for G9. **G8 → PASS**. |
| 2026-10-01 | G9 + G10 | [PR #22](https://github.com/Hamani-Aymen/social-post-saas/pull/22) MERGED to `develop` (`3cfd46b…`); head `2331c58…`; CI Backend + Frontend SUCCESS; feature branch deleted on origin. **G9/G10 → PASS**. G11: linked Done only per Plan 00 (open: 10222, SPS-49-01, SPS-77–80). |
| 2026-10-01 | G11 Jira disposition | Corrected premature Dones: **Done kept** SPS-76/50/48/46; **reopened To Do** SPS-47, SPS-49, SPS-77–80. Comments 10262–10271. **G11 → PASS** (rules applied). |
| — | Owner reply on comment 10222 | Required before SPS-47 Done |
| — | G1 runtime topology artifact | `PASS` (local 2026-09-29) |
| — | G6 Flutter full + `build_release.ps1` | Local Nest+APK @ `6f9cb386`; **G10 CI** Backend + Frontend SUCCESS @ `2331c58` (PR #22) |
| — | G7 smoke SPS-50-01, SPS-48-02, WS-05, video Graph | All pinned G7 smokes `PASS` (SPS-46-C functional once; post_id reliability = SPS-80) |
| — | G8 evidence reconciliation | `PASS` (2026-09-30) |
| — | G9 human PR review | `PASS` — PR #22 merged |
| — | G10 commit + CI + merge | `PASS` — 2026-10-01 |
| — | G11 Jira disposition | `PASS` — 2026-10-01 (corrections applied) |
