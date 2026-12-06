# AGENTS LOG

<!-- markdownlint-disable MD024 -->

This log tracks interactions between users and AI agents (assistants) to maintain context and continuity across sessions.

---

## Session: 2026-12-06 — SPS-81 backend verification

### Goal

Resolve the Prettier failure reported while preparing the SPS-81 branch backup.

### Done

- Formatted `backend/test/integration/post-boost-db-invariants.integration-spec.ts` with the backend Prettier configuration.
- `npm run verify:backend` passed: formatting, lint, type-check, architecture, circular-dependency checks, and 26 unit-test suites / 148 tests.
- The database integration suite was not rerun in this session; the latest prior evidence remains 19/19 in the 2026-10-04 Slice 1.1 entry below.
- No Git staging, commit, push, or branch changes were made.

### Next

- Human developer to review/stage/commit and push the SPS-81 branch as a backup, without opening a PR.

---

## Session: 2026-10-04 — SPS-81 Slice 1.1 harness hardening

### Goal

Absorb ChatGPT + Claude Slice 1 review before Slice 2.

### Done

- Removed `CREATE ROLE` / password from product migration; conditional GRANTs if `sps_runtime` exists
- Test harness creates role (env password via `quote_literal`), DB safety guard, honest TRUNCATE + opt-in, SQLSTATE/constraint asserts, admin append-only trigger proof, positive controls, money CHECKs, `progressAt` stale clock (ADR)
- Currency DB CHECK = length-3 shape only (allow-list remains domain/config)
- Evidence: **19/19 PASS** on throwaway `social_post_test` via `DATABASE_URL_TEST` (no `migrate reset` of `social_post`)

### Next

- Slice 2: money pure logic, delivery map, CAS/`progressAt` repository method
- Optional later: Option B to resync edited migration on `social_post` without full reset
- Human: commit Slice 1+1.1 backend separately from docs; revoke Explorer ads token before G7a

---

## Session: 2026-10-04 — SPS-81 Slice 1 (DB guards)

### Goal

Owner: **Slice 1** after docs freeze + ENDED ADR conflict fix.

### Done

- ADR-014: every non-`FAILED` free (incl. delivery `ENDED`) writes `system_reconcile` audit + `freedByAuditId` same txn
- Prisma: `MetaAdAccount`, `PostBoost`, `PostBoostResolutionAudit`, `BoostIdempotencyKey` with explicit `@map` snake_case
- Migration `20261004150000_sps81_c1_post_boost_guards`: partial uniques, CHECKs, composite free-proof FK, no-reoccupy + append-only triggers (role password removed in 1.1)
- Integration: harness + invariants as `sps_runtime` on throwaway `DATABASE_URL_TEST` (`RUN_DB_INTEGRATION=1`)
- **Never `prisma db push`** for this schema (documented in testing.md + schema comment)

### Next

- Slice 1.1 hardening then Slice 2
- Human: revoke Explorer ads token (`R-PROBE-TOKEN`) before G7a
- CREATE stays off until G7

---

## Session: 2026-10-04 — SPS-81 G3 Accept

### Goal

Owner **G3 Accept** after OV-0a + P-TYPES + P-SPS-34.

### Done

- ADR-014 → **Accepted** (2026-10-04)
- Ledger G3 = **PASS**; probe OV-0a VERIFIED; P-TYPES text/multi-photo/video; P-SPS-34 local accept
- Product docs + CHANGELOG updated
- Post-Accept amend (Claude): Page-token eligibility + User Marketing; `allowed_advertising_objectives` absent = neither pass/fail; P-TYPES caveats; G7a R-G7a-PAGE-ADV (verify advertising authority — no invented Page-task name); probe token revoke pending owner
- Page-token auth failures → `META_REAUTH_REQUIRED` (not `META_POST_NOT_ELIGIBLE`); fake-adapter test required (Claude)
- **Corrected:** transport/5xx → `META_UNAVAILABLE`; rate → `META_RATE_LIMITED`; permission (#10-class) → `META_PERMISSION_DENIED` / G7a may refine to `META_PAGE_ADVERTISING_NOT_AUTHORIZED` — not reauth (ChatGPT+Claude)
- Unclassified Meta error → `META_UNAVAILABLE` + log code/subcode/fbtrace_id; ledger notes preflight vs create-chain phase for shared codes (Claude)
- Mid-chain User auth → `UNKNOWN`/`CLEANUP_REQUIRED` + reauth hint (not bare reauth); **`occupies_slot`** boolean for partial unique; impl plan [`docs/ai/SPS-81-c1-implementation-plan.md`](docs/ai/SPS-81-c1-implementation-plan.md)
- Restored ledger Probe + Decision owner headers; first-create auth → `FAILED`+free; DB CHECKs on `occupies_slot` / `freedByAuditId` (ChatGPT+Claude)
- **Cap B freeze absorb:** composite audit FK + evidenceRef; no re-occupy trigger; `onDelete: Restrict` + refuse hard-delete with boosts; definitive first-create auth = explicit Meta auth body (timeout → UNKNOWN); Prisma `@map` snake_case note

### Next

- **Human:** Commit this **final docs freeze** absorb
- **Human:** Revoke Explorer ads token this week if possible (G7a only)
- **Impl:** Say **Slice 1** → Prisma + raw SQL + constraint tests (no more dual-LLM docs review unless ADR conflict)

---

## Session: 2026-10-01 — SPS-81 Step 0 docs start

### Goal

Owner approved plan pack + decision owner: **Approve plan / start docs**; Aymen Hamani owns all-types-fail / UNRESOLVED. Begin docs-only Package C / C1 (no `src/`).

### Done

- Probe evidence template + runbook: [`docs/ai/SPS-81-ov0-probe-evidence.md`](docs/ai/SPS-81-ov0-probe-evidence.md) (G0 SHA `199f750…`)
- ADR-014 **Proposed** (expanded): [`docs/adr/ADR-014-meta-marketing-seller-billed-boost.md`](docs/adr/ADR-014-meta-marketing-seller-billed-boost.md) — `P-PREMETA`, `P-REOCCUPY`, full `deliveryStatus`, UNKNOWN reconcile table, idempotency scope
- Verification ledger (full G3 ticks + chip matrix draft): [`docs/ai/SPS-81-ads-publicisation-verification.md`](docs/ai/SPS-81-ads-publicisation-verification.md)
- Product deltas: SCOPE (C→B→A, C1 vs C3), PRODUCT_DEFINITION (restored 2026-06-10 DISCOVERY row), PRODUCT_ROADMAP, FEATURE_CATALOG (Should Pkg C), WORKSHOP Q47–54, DISCOVERY 5.5, integrations.md C1 API draft
- Review absorb: pre-Meta ≠ FAILED; publication-path column; ledger G3 parity with plan
- Post-landing absorb: slot claim = `PENDING` + partial unique; G3 tick OV-7 early / R-FUNDED; probe `id form` + `absent` recording rules (ChatGPT/Claude)
- Stale `PENDING`/`CREATING` → `UNKNOWN` + name-tag reconcile (crash/restart); G3 ticks + crash mid-chain test requirement
- CAS on all `provisioningStatus` transitions; late handler after stale flip must not activate (Claude)
- CAS before every Meta mutation + `updatedAt` progress bump; per-step activation CAS; R-CAS-WINDOW residual (Claude)
- Reconcile read-only w.r.t. activation (R-RECONCILE-RO); zero activate calls on half-activated hierarchy (Claude)
- **OV-7 early PASS:** owner A — ≥1 friend-beta funded ad account; payment is seller↔Meta (RedotPay/Pysera/Wiz typical); Dellali out of payment onboarding (optional later: count only)

### Next

- ~~Commit / G3 Accept / no src until Accepted~~ — **done 2026-10-04** (see session above)
- Historical Step 0 complete; do not treat this Next block as current

---

## Session: 2026-10-01 — SPS-76 G11 Jira disposition

### Goal

Apply Plan 00 G11: Done only for ACs that are PASS or `OWNER-APPROVED SCOPE CHANGE`.

### Done

- Found all of SPS-46/47/48/49/50/76/77–80 already Done (premature for several)
- **Kept Done:** SPS-76, SPS-50, SPS-48, SPS-46 (D-46 trim)
- **Reopened To Do:** SPS-47 (10222), SPS-49 (badge NOT VERIFIED), SPS-77/78/79/80 (not in PR #22)
- Comments 10262–10271; ledger G11 PASS

### Next

- Human: pull `develop`, commit ledger/AGENTS_LOG/CHANGELOG G10–G11 notes
- Owner: 10222 for SPS-47; badge smoke or scope for SPS-49; Start work SPS-77+ as needed

---

## Session: 2026-10-01 — SPS-76 G10 merge recorded

### Goal

Record PR #22 merge to `develop` (G9/G10 PASS); feature branch deleted on origin.

### Done

- Ledger current snapshot + evidence log: merge `3cfd46b…`, head `2331c58…`, CI SUCCESS
- G11 left `PARTIAL` — 10222 / SPS-49-01 / SPS-77–80 still open

### Next

- Human: checkout/pull `develop`; commit this ledger note if desired
- G11: Done SPS-76 / children only for ACs that are PASS or scope-changed

---

## Session: 2026-09-30 — CodeRabbit SPS-76 review absorb

### Goal

Absorb CodeRabbit PR findings: gateway disconnect race, docs “plans”→implemented, OAuth pending refetch, videoPublish failure mapping, suspend dispose, connect-pending, `_postIsVideo` publish context.

### Done

- Nest `InboxRealtimeGateway`: `client.connected` checks after verify + join
- Flutter: OAuth pending refetch; `appFailure` videoPublish + preserve badResponse messages; suspend `dispose`; `_connectPending`; post editor `_postIsVideo`
- Docs: integrations / backend-nestjs / frontend-flutter SPS-76 wording
- Tests: oauth coalesce→follow-up; app_failure videoPublish + server message preserve
- Ledger APP-FAILURE-EDIT → PASS; CHANGELOG

### Next

- Human: commit; re-run G6 Flutter slice if opening PR

---

## Session: 2026-09-30 — SPS-76 G8 evidence reconciliation

### Goal

Run Plan 00/07 **G8** — reconcile canonical matrix, residual trackers, draft G9 PR body. No `src/` changes.

### Done

- Ledger: G8 `PASS` @ tip `c365841`; SPS-46-A/B, CREATE-XOR, CLEAR-MEDIA create → honest PASS; SPS-49-01 → `NOT VERIFIED`; WS suite → `NOT VERIFIED`; residual keys (SPS-77–80, R1, 10222)
- § G9 PR draft ready for human open
- CHANGELOG `[Unreleased]` evidence note

### Next

- Human: commit this docs delta → open PR (G9) → CI (G10) → G11 Jira Done rules

---

## Session: 2026-09-29 — SPS-80 AC rewrite (post_id + ENV + UX)

### Goal

Owner rejected “maybe published” UX; rewrite SPS-80 to fix underlying feed `post_id` resolve, env budgets, phase UX.

### Done

- [SPS-80](https://hamaniaymen123.atlassian.net/browse/SPS-80) summary + description/AC rewritten; comment 10261
- `technical-debt.md` A4; SPS-76 residual #15

### Next

- Implement on Start work / own branch (not this pass)

---

## Session: 2026-09-29 — SPS-79 Facebook Login disconnect ticket

### Goal

Jira + debt for missing Disconnect Facebook Login (`FacebookAuth`), distinct from Page disconnect.

### Done

- Created [SPS-79](https://hamaniaymen123.atlassian.net/browse/SPS-79) (Story, To Do): revoke + clear `FacebookAuth` + cascade Pages + Flutter CTA
- Relates SPS-76 ↔ SPS-79; SPS-76 comment 10260
- `technical-debt.md` A3; SPS-76 residual #14

### Next

- Implement on Start work / own branch; no `src/` this pass

---

## Session: 2026-09-29 — Human commit + push (router + G7 evidence)

### Goal

Record tip after human committed and pushed pre-commit absorb (dellali-scoped router + ledger/docs).

### Done

- Origin tip `fbfc752…` (router in `e959a6a…`); working tree clean
- Ledger current snapshot + evidence log updated

### Next

- G8–G11 / open PR when owner ready; optional friend-beta APK rebuild for router fix

---

## Session: 2026-09-29 — Pre-commit review absorb (ChatGPT+Claude)

### Goal

Absorb CHANGES REQUIRED before commit/PR: stale G6 SHA wording, OAUTH-I3 drift, SPS-46-C ghost honesty, CHANGELOG Batch 07 restore, scope router recovery to `dellali://` only.

### Done

- `errorBuilder` + `routerRecoveryLocation` → `String?` (dellali only; else visible page-not-found)
- Ledger: G6 last-verified vs WT; OAUTH-I3 cites SPS-50-01 PASS; SPS-46-C + SPS-80 ghost clause; evidence log
- CHANGELOG: restore Batch 07; keep Android toolchain bullet; OAuth fix wording
- `frontend-flutter.md` OAuth note aligned
- G6 Flutter reconfirm: `flutter analyze` clean; `flutter test` **55 passed**

### Next

- Human commit/push of WT; optional APK rebuild if friend-beta needs this binary; G8–G11 PR gate

---

## Session: 2026-09-29 — SPS-50-01 A1 go_router deep-link fix

### Goal

adb OAuth deep link showed go_router "no routes for location: dellali://…". Prefer `flutter run` for DX (not release rebuild).

### Done

- `GoRouter.errorBuilder` → `routerRecoveryLocation` (`dellali` → `/account` or `/login`; non-dellali visible error)
- Unit: `test/oauth_router_recovery_test.dart`
- Docs: `frontend-flutter.md`, SPS-76 ledger SPS-50-01 evidence

### Next

- Human: `flutter run` on device → re-run A1 adb; continue A2+

---

## Session: 2026-09-29 — Session 401 disposition A (docs + Jira)

### Goal

Owner locked disposition **A**: force-logout on authenticated HTTP 401 now; access/refresh tokens later. Document + open Jira; no `src/` this pass. Resume SPS-50-01 smoke after.

### Done

- Docs: `docs/features/auth.md` § Session expiry / 401; `technical-debt.md` A1/A2; SPS-76 residual #13 + evidence log
- Jira (To Do): [SPS-77](https://hamaniaymen123.atlassian.net/browse/SPS-77) Bug (force-logout); [SPS-78](https://hamaniaymen123.atlassian.net/browse/SPS-78) Story (refresh); link **Blocks** (77 → 78); SPS-76 comment 10255
- CHANGELOG `[Unreleased]` decision note

### Next

- Human commit docs; implement SPS-77 on its own branch when Start work
- Resume G7 SPS-50-01 at A0 (Connect state)

---

## Session: 2026-09-29 — SPS-76 Batch 07 evidence review absorb

### Goal

Absorb ChatGPT+Claude Batch 07 CHANGES REQUIRED (evidence integrity; no silent PASS).

### Done

- P1: Realtime matrix `G1 dependency` → Status `NOT VERIFIED` (no PASS-shaped wording)
- Gate position: keep dated Batch-01 historical block; add **Current snapshot** (Nest 148; Flutter unit/widget list; full Flutter gate still PENDING; PR body NOT REVIEWED)
- Claude ADR overclaim: REPO already had `resumed` skip when `connected`/`connecting` (`d1c59861` / lines 164–172); closed Batch-04 residual with unit `WS-RESUME-SKIP`; ADR sentence kept
- P2: `backend-nestjs.md` documents actual `infrastructure/` / `presentation/` (+ deferred rename note)
- P2: `frontend-flutter.md` cites `test/arb_parity_test.dart` (+ optional CLI tool)
- Re-review: ChatGPT **APPROVED / PASS**; Claude cite request → ledger pins `inbox_realtime_service.dart:164-172` + commit `d1c59861`

### Next

- Human commit / G6–G11 when owner ready; G1/G6/G7/D-47 unchanged

---

## Session: 2026-09-29 — SPS-76 human commit + push recorded

### Goal

Record that Batches 02–07 land on remote after owner commit/push.

### Done

- Confirmed clean tree; tip `0bb93fc` synced with `origin/feature/SPS-76-w1-enrich-first-seller-product-enrichment-oauth`
- Ledger current snapshot + evidence log updated (no longer “agents have NOT committed”)

### Next

- PR / G6 full Flutter / G1 / G7 / D-47 as owner chooses

---

## Session: 2026-09-29 — SPS-76 G6 PASS (human)

### Goal

Record human G6 evidence after Nest + Flutter + release APK.

### Done

- tip `6f9cb386…`: Nest 148 PASS; analyze clean; Flutter 52 PASS; `app-release.apk` 56.0MB
- Ledger: G6 automated → **PASS**; G1/G7 still open; PR still deferred

### Next

- G1 runtime topology; G7 smokes; then PR

---

## Session: 2026-09-29 — SPS-76 G1 PASS (local)

### Goal

Record local single-instance Nest topology + health evidence.

### Done

- Sole `dist/src/main` PID 19148; health `ok` on `APP_PORT=3001`
- Ledger: G1 → **PASS** (local); G7 still open

### Next

- G7 smokes (SPS-50-01, SPS-48-02, WS-05, video Graph)

---

## Session: 2026-09-29 — SPS-76 G7 WS-05 smoke PASS

### Goal

Record live inbox realtime after tunnel; note mark_seen residual.

### Done

- Correct local tunnel entrypoint: `cd backend && npm run start:dev:tunnel` (wraps Nest + ngrok)
- WS-05: live Messenger DM → Inbox instant update → **PASS**; screenshots `flutter_01/02.png`
- Residual #12: Facebook/Messenger customer “seen” not set — D-49 / SPS-49-02 (intentional this pass)

### Next

- Remaining G7: SPS-48-02 RTL, SPS-50-01 OAuth, video Graph (optional)

---

## Session: 2026-09-29 — SPS-76 Batch 06 i18n review absorb

### Goal

Absorb ChatGPT+Claude Batch 06 reviews; close unused-`unreadCount` a11y gap and P2 comment drift.

### Done

- Disposition **APPROVED / PASS** (boundaries: `SPS-48 keys/parity` → G6; `SPS-48-02` → G7)
- P2: `AppFailure` doc comment — publish/media only (no OAuth variants)
- Wire `Semantics(label: l10n.unreadCount(...), excludeSemantics: true)` on unread `Badge`
- Tests: `western_digits_test.dart` (`Intl.defaultLocale = 'ar'`), `arb_parity_test.dart`
- Ledger: `D-DIGITS` + `UNREAD-A11Y` PASS; copy polish / FR NBSP noted non-blocking
- ChatGPT: no Batch 06 re-export; proceed Batch 07

### Next

- Batch 07 evidence/PR file list (no export until asked)

---

## Session: 2026-09-27 — SPS-76 Batch 04 realtime P1/P2 fixes

### Goal

Absorb ChatGPT+Claude Batch 04 CHANGES REQUIRED; fix Prettier on OAuth URI spec.

### Done

- Prettier: single-line `expect(...).toBe(...)` in `dellali-oauth-callback.uri.spec.ts`
- P1-1: `socket.on('error')` handles `realtime_disabled` / `auth_failed` (not only `connect_error`)
- P1-2: disable Socket.IO auto-reconnect; service reconnects via `TokenStorage` current token
- P1-3: `_sessionGeneration` + in-flight guard; logout aborts pending connect
- P2: banner Close (not Retry); resume only on `resumed`; no double REST reload; clear connection callback on dispose
- Tests: disabled signal + logout generation race

### Next

- Re-export Batch 04 for re-review

---

## Session: 2026-09-29 — SPS-76 Batch 05 APPROVED + gen-guard widget test

### Goal

Record Batch 05 PASS; close Claude “fixed without evidence” gap for thread load generation.

### Done

- Disposition **APPROVED / PASS** (`SPS-49-01` remains `PENDING` for G6 full AC)
- Widget: `conversation_thread_load_generation_test.dart` — slow then fast via `reloadOpenThread`
- Ledger: `THREAD-LOAD-GEN` = `PASS` (widget)

### Next

- Batch 06 i18n/RTL

---

## Session: 2026-09-29 — SPS-76 Batch 05 mark-read review fixes

### Goal

Absorb ChatGPT P1 + Claude findings for SPS-49 Architecture A.

### Done

- P1: `PrismaConversationRepository.markRead` clears `unreadCount` only (no force `OPEN` / un-archive)
- Thread `_load` generation guard (parity with InboxCubit WS-04h)
- `reloadOpenThread` dispose uses `identical` ownership
- Ledger Architecture A sequence: markRead before messages (intentional); DTO/Swagger text updated

### Next

- Re-export Batch 05 when owner asks; G6 widget coverage for SPS-49-01

---

## Session: 2026-09-28 — SPS-76 Batch 04 APPROVED

### Goal

Record ChatGPT+Claude Batch 04 PASS; absorb Claude non-blocking residuals.

### Done

- Disposition **APPROVED / PASS** (G1/G6/G7 WS live rows remain deferred)
- Resume: skip `connect()` when already `connected`/`connecting`
- ADR: exhaustion budget resets only on successful `connected` (not per-resume)
- Ledger: live drop→reconnect `NOT VERIFIED` until G7
- Unit: `markReconnectExhausted` only flips `connecting` → `disconnected`

### Next

- Batch 05 mark-read export/review

---

## Session: 2026-09-27 — SPS-76 Batch 03 video re-review fixes

### Goal

Absorb ChatGPT P1 (tautological pins) + P2s and Claude ARB/ledger notes.

### Done

- Message tests use independent Nest literals (not `kBackend*`); constants asserted to match those literals
- FR/AR: `liveUpdatesUnavailable`, `connectingRealtime` translated
- Clear-media confirm action uses `l10n.clearMedia` (not `saveDraft`)
- Ledger: APP-FAILURE-MSG REPO cites; APP-FAILURE-EDIT `KNOWN LIMITATION`

### Next

- Batch 03 re-export for approval; then Batch 04

---

## Session: 2026-09-27 — SPS-76 Batch 03 video review fixes

### Goal

Absorb ChatGPT (CHANGES REQUIRED) + Claude Batch 03 findings.

### Done

- **P1:** `DioFailureContext` on `appFailureFromDio` / `userMessageFromDio`; post editor passes video vs photo at upload/publish catch sites — no `/media`/`/publish` URL heuristics for video-specific failures
- **P2:** Removed unreachable switch-with-confirm branches; XOR = disabled opposing buttons + Clear media confirm
- Unit tests: timeout context matrix + pinned Nest message strings (XOR / Video exceeds / unsupported video)
- Ledger: CLEAR-MEDIA create UX independent of D-47; APP-FAILURE-CTX / APP-FAILURE-MSG rows; ARB keys already in EN/FR/AR (parity remains G6)

### Next

- Re-export Batch 03 for re-review
- Batch 04+ after 03 PASS

---

## Session: 2026-09-27 — SPS-76 Batch 02 OAuth review PASS + P2 evidence

### Goal

Absorb ChatGPT + Claude Batch 02 re-review; close P2 encoding evidence-quality gap; record ledger notes.

### Done

- Batch 02 disposition **PASS** (device smoke stays `SPS-50-01` `PENDING` / G7)
- Encoding: production `buildDellaliOAuthCallbackUri` exact query asserts; URLSearchParams reserved-char case renamed as platform defense-in-depth (not production-builder input) → ledger `OAUTH-URI` + `OAUTH-I7`
- Ledger: `OAUTH-I3` contract note on `resolveSessionNotifier` await body; G9 note that `InboxRealtimeService.bindSession` co-locates with OAuth DI under D-PR
- Export hygiene: `tmp/` gitignored; auto-classify Export-Batch (no manual tracked/untracked swap)

### Next

- Batch 03 video export + LLM review
- Owner: Jira 10222; G1 runtime; G7 smokes

---

## Session: 2026-09-27 — SPS-76 batch-01 doc review fixes

### Goal

Absorb ChatGPT P0/P1 + Claude SPS-47 Gate B findings into verification ledger / ADR-013 before Batch 02 code review.

### Done

- G1 → `NOT VERIFIED` + runtime evidence template (repo config ≠ process proof)
- Vocabulary: Plan 00 statuses only; Evidence vs Status columns; no `REPO PASS` / `PENDING(staging)`
- SPS-47-MUTATION-DISCOVERY = Gate B; SPS-47-01 → D-47 `OWNER-APPROVED SCOPE CHANGE` path; Jira D-47 instantiation comment
- Clear-media: out of scope with E-MEDIA-011 reason
- CORS freeze evidence in ADR-013 + ledger

### Owner

- Confirm D-47 scope change on SPS-76 comment
- Supply G1 runtime artifact (PM2 / process count) for target environment

---

## Session: 2026-09-26 — SPS-76 first-seller enrichment (execute)

### Goal

Execute SPS-76 Plans 00–07 package after G3 APPROVED: ADR-013 + verification ledger, then Nest + Flutter implementation (D-PR one branch).

### Done

- **Step 0:** ADR-013 Accepted; [`SPS-76-first-seller-enrichment-verification.md`](docs/ai/SPS-76-first-seller-enrichment-verification.md) G0/G1; living doc deltas; R1 tracker note
- **Backend:** `AuthJwtVerifier`; inbox gateway `/inbox` + port/adapters; emit after `messageRepository.save` with retained `page.userId`; `INBOX_REALTIME_ENABLED`; OAuth URI builder + HTML A; `VIDEO_PUBLISH_DISABLED`; Nest WS packages **10.4.22**
- **Flutter:** OAuth deep link; video XOR create; Socket.IO client; Cubit generation guard; Architecture A (thread GetMessages→markRead; pop→`InboxCubit.load` only); ARB + Western digits
- **Tests:** Nest unit (receive emit, OAuth URI, AuthJwtVerifier, kill-switch env); Flutter analyze + test (agent) green

### Pending (owner)

- `npm run verify:backend` green on final tree; device smoke (OAuth adb, live WS, video Graph)
- Human commit/push (agents do not commit)

---

## Session: 2026-09-26 — SPS-76 Flutter first-seller enrichment

### Goal

Implement frozen Plans 02–06 Flutter client (OAuth deep link, video XOR create, inbox realtime, mark-read nav, i18n).

### Done

- `app_links` + Android intent-filter; `parseDellaliOAuthCallbackUri` mirror; `OAuthDeepLinkService` + `ActivePageCubit.refresh()` (no causal success UX)
- `socket_io_client` `/inbox` with ADR-013 reconnect; kill switch banner; lifecycle suspend/resume; logout disconnect
- Post editor: single video pick, photos XOR video, `AppFailure` → ARB publish/upload codes
- Inbox: generation guard on `InboxCubit.load`; await `push` then reload; Western count badges
- Tests: OAuth parser, cubit guard, `VIDEO_PUBLISH_DISABLED` mapping; `flutter analyze` + `flutter test` green

### Pending (smoke)

- Device: cold/warm OAuth adb deep link; live WS + `realtime_disabled`; video publish E2E with backend branch

---

## Session: 2026-09-24 — SPS-42 implement auto subscribed_apps

### Goal

Implement W1-6 auto `subscribed_apps` on Page connect per locked verification contract (Step 0 already complete).

### Done

- Port `subscribePageMessages`; fake no-op; real form POST + strict success predicate + sanitized attempt/success/fail logs
- Network-fail log hardened to fixed `network_error` marker (no `error.message`); adapter rethrows sanitized `subscribePageMessages network failure` (never raw transport message); rejected-promise sanitization test
- P2002 helper duck-typed (`code === 'P2002'`) — removed `@prisma/client` from application (depcruise does not ban Prisma in app; closed Claude layering note without repo rewrite)
- `ConnectPageUseCase` canonical flow (reconcile before max-1); STABLE / SAVE_ERROR; P2002 classify → reload-verify; use-case `userId`+`branch` logs; `subscribe_ok_save_failed`
- Tests: connect matrix + adapter success/error/network; `npm run verify:backend` green
- Ops/ADR/integrations flipped to **auto preferred / manual fallback**

### Next (owner)

- ~~Real smoke §9~~ **PASS 2026-09-24** — connect + auto-subscribe; inbound DM without manual curl; Dellali reply → Messenger OK. Reconcile/token-unchanged deferred (R5). Local disconnect optional when finished testing.

- Commit remaining docs (verification §9 + this log) when ready: `docs(ai): record SPS-42 smoke PASS`

---

## Session: 2026-08-09 — SPS-42 Step 0 (R1/R5 ack + verification docs)

### Goal

Close Step 0 for W1-6 auto `subscribed_apps` on Page connect: record owner R1/R5 acknowledgements and future product directions; ship verification + ops/ADR deltas **before** `backend/src/` implementation.

### Done

- Owner **acked R1** (cross-tenant same Meta Page / arbitrary `findFirst`) with future direction: **fan-out** inbound to all CONNECTED local pages (Messenger-like: all get / all can reply)
- Owner **acked R5** (read-only reconcile does not persist fresh Page token) with future direction: **best-practice reconnect/refresh UX** (follow-up ticket; not silent mutate in SPS-42)
- Wrote [`docs/ai/SPS-42-w1-6-subscribed-apps-verification.md`](docs/ai/SPS-42-w1-6-subscribed-apps-verification.md) (contract only; P2002≠R1; probe template)
- Doc deltas: `integrations.md`, ADR-010, runbook, meta-api process, app-review script, `technical-debt.md` R1/R5
- Owner Meta probe **PASS** 2026-08-09: POST×2 `{"success":true}`; GET listed Dellali app with `subscribed_fields=["messages"]` (App ID match YES)

### Next

- Implement port/adapters/ConnectPageUseCase + tests + `verify:backend`
- On code merge: flip ops docs from “manual required” → “auto preferred / curl fallback”

### Note

- Pre-existing dirty `backend/src` files on branch are unrelated to this Step 0 docs pass — do not mix into SPS-42 subscribe commits without owner review

---

## Session: 2026-08-08 — SPS-41 PR readiness (CodeRabbit + smoke)

### Goal

Close CodeRabbit / review findings for Graph HTTP + video PR; record live Meta smoke; harden env/validation; feed `post_id` as `platformPostId`.

### Done

- Live photo + video smoke **PASS** on Page Dellali (multipart `july22-global-fetch`); merge-blocker checked in SPS-41 verification (smoke saw video **id** before `post_id` fix — unit specs cover fail-closed `post_id`)
- GraphHttpClient shutdown clears drain timer; `graphNetworkError` formats non-Error causes
- Strict `APP_PORT` / `VIDEO_PUBLISH_ENABLED` / `FACEBOOK_ADAPTER` normalize; `load-env` main-only; `db:migrate:*` scripts
- Video: resolve feed `post_id` after poll; finite offset parse; `ftyp` compatible brands
- Removed accidental smoke binaries from tree; product docs XOR wording; resilience/timeout note

### Note

- History rewrite for binary blobs remains owner-only; `api_config.dart` LAN IP left per owner

---

## Session: 2026-08-05 — GraphHttpClient review fixes (shutdown/deadline/transport/tests)

### Goal

Address pre-merge review: enableShutdownHooks + 503, shared photo retry deadline, name July-22 transport, tighten test boundaries.

### Done

- `app.enableShutdownHooks()`; `GraphHttpUnavailableError` → HTTP 503
- Photo multipart: one outer AbortSignal for attempts + backoff
- `fetchJuly22Multipart` / `JULY22_MULTIPART_TRANSPORT`; docs state Agent 60s is JSON/form only; video smoke merge blocker
- Adapter specs mock `GraphHttpClient`; client specs cover shutdown, shared deadline, fetch restore, logger token redaction

---

## Session: 2026-08-05 — GraphHttpClient (ADR-012) tactical stabilize

### Goal

Ship scoped Meta Graph HTTP client: no `setGlobalDispatcher`, July 22 multipart, photo-only connect retry, SPS-41 single-instance banner, scale-out Jira follow-up.

### Done

- ADR-012 + postmortem `docs/ai/postmortem-2026-08-graph-photo-324.md`
- `GraphHttpClient` (`common/http/graph-http.client.ts`): owned Agent 60s connect, AbortSignal profiles, in-flight shutdown, multipart builder; wired into RealFacebookAdapter + OAuth callback
- Wire multipart contract tests; dep-cruise `no-undici-outside-graph-http-client`
- resilience.md, CONTRIBUTING Graph gate, SPS-41 verification banner

### Note

- Owner: live photo+video smoke (or PR waiver) before Graph HTTP PR close
- Scale-out follow-up: [SPS-68](https://hamaniaymen123.atlassian.net/browse/SPS-68) (Aymen Hamani, To Do)

### Learning

- Undici Agent `connect.timeout` is Agent-level only; shorter AbortSignal ≠ `UND_ERR_CONNECT_TIMEOUT`

---

## Session: 2026-08-05 — Restore July 22 photo upload (global fetch)

### Goal

Meta `(#324) Requires upload file` on photo publish after routing photos through undici `graphFetch`.

### Done

- `uploadUnpublishedPhoto` uses Node global `fetch` + FormData/Blob + form `access_token` (July 22 shape); undici kept for OAuth/video/other Graph
- Specs + resilience.md + CHANGELOG

### Note

- Owner: re-smoke fresh photo draft on Dellali 2 after Nest reload

---

## Session: 2026-08-05 — Remove deprecated tsconfig baseUrl

### Goal

Clear TS 6 deprecation: `Option 'baseUrl' is deprecated and will stop functioning in TypeScript 7.0`.

### Done

- `backend/tsconfig.json`: removed `baseUrl`; added `paths` for `common/*`, `database/*`, and `@prisma/client` (paths relative to tsconfig)
- Verified with `npm run typecheck`

### Note

- Jest already resolves bare imports via `moduleDirectories` + `rootDir: src`; no Jest change needed

---

## Session: 2026-08-05 — OAuth callback graphFetch + common/http move

### Goal

Facebook OAuth callback returned 500 `TypeError: fetch failed` (raw global fetch, 10s connect); reconnect never stored Page token.

### Done

- Moved `graph-http` / `graph-network-error` to `common/http/` (application layer may import)
- OAuth token exchange uses `graphFetch` + cause-aware errors (HTML error page, not 500)
- Docs path update in resilience.md

### Note

- Run only one Nest on :3001; OAuth `code` is single-use — start Connect flow again after failed callback

---

## Session: 2026-08-04 — Graph photo UND_ERR_CONNECT_TIMEOUT (undici Agent)

### Goal

Nest photo publish failed with `UND_ERR_CONNECT_TIMEOUT` (10s) while video publish and interactive Node Graph calls succeeded; Flutter retries showed `Publish already in progress`.

### Done

- Added `undici` + `graphFetch`/`graphHttpAgent` (60s connect) for all RealFacebookAdapter Graph calls
- Photo upload: one retry on connect timeout
- Tests + `docs/reference/resilience.md` Graph client table; AGENTS_LOG + CHANGELOG

### Note

- Restart Nest and re-smoke photo; wait for error before re-tapping Publish (avoids stuck `publishing` target)

---

## Session: 2026-08-04 — Graph fetch failed: surface error.cause

### Goal

Publish to Meta returned opaque `fetch failed`; interactive Node GET to Graph worked. Surface undici `error.cause` on Graph network failures.

### Done

- Added `graphNetworkError` / `throwGraphFetchFailure`; wrapped Graph `fetch` in RealFacebookAdapter (GET/form/multipart/photo/sendMessage); AbortError rethrown so video `withDeadline` still maps to `VIDEO_PROCESSING_TIMEOUT`
- Unit tests for cause code, abort passthrough, and publish path
- AGENTS_LOG + CHANGELOG

### Note

- Re-smoke photo/video publish after Nest restart; new message should include UND*ERR*\* / DNS / TLS detail

---

## Session: 2026-08-04 — CodeRabbit deep fixes (env, webhook, video AbortController, media)

### Goal

Implement verified CodeRabbit/ChatGPT/Claude fix plan: APP_PORT typing, dotenv preload, real-adapter HMAC fail-closed (boot+runtime), video Graph `withDeadline`, stricter ftyp + magic-first media routing. Skip media ownership.

### Done

- `APP_PORT` as int 1–65535; property-named validate errors; validate merges undeclared keys for ConfigService
- `load-env.ts` first import in `app.module` / `main`; ConversationsModule comment updated
- `@ValidateIf` requires `FACEBOOK_APP_SECRET` when `FACEBOOK_ADAPTER=real`; webhook runtime 503/Forbidden
- Video Graph path uses `withDeadline` + AbortController (timer cleared); photo/`sendMessage` still unprotected (documented residual)
- Stricter `detectVideoFormat`; media upload routes magic-bytes-first
- Docs: SPS-41 verification residual, backend-nestjs, ADR-010, integrations; AGENTS_LOG + CHANGELOG

### Note

- Ownership / IDOR bind remains SPS-41 locked non-goal
- Human smoke: ~25 MiB + real iPhone/Android clips recommended pre-merge

---

## Session: 2026-08-04 — Backend env ConfigService + boot validation

### Goal

Nest best-practice env: validate at boot (`class-validator`), migrate injectable `process.env` reads to `ConfigService`.

### Done

- Added [`backend/src/config/env.validation.ts`](backend/src/config/env.validation.ts); wired `ConfigModule.forRoot({ validate })`
- Migrated `main.ts`, publish kill switch, OAuth, webhook, `RealFacebookAdapter` to `ConfigService`
- Documented ConversationsModule `APP_ENV` decorator exception in [`docs/reference/backend-nestjs.md`](docs/reference/backend-nestjs.md)

### Note

- Optional Meta vars still allow fake-adapter boot
- Kill switch still requires process restart

---

## Session: 2026-08-04 — SPS-40 + SPS-41 Step 0 approved; video Graph path

### Goal

Owner-approved Step 0 for SPS-41 video publish (chunked Page Videos) + SPS-40 Gate 11 closeout on the same branch. Keep simple: single instance, local uploads, no reconciler/ownership/cleanup.

### Done

- Added [`docs/ai/SPS-41-w1-1-video-verification.md`](docs/ai/SPS-41-w1-1-video-verification.md)
- Deltas: SCOPE, ADR-010, PRODUCT_ROADMAP, FEATURE_CATALOG, DISCOVERY_CHECKLIST, integrations.md, resilience.md (Phase-2 video timeout exception), ci-cd-architecture.md (26m body / 120s read rationale)
- Implementation: Prisma `VIDEO`, Nest media video path, chunked Graph upload, kill switch, Dio overrides, `ghost_publish_suspected` log
- `npm run verify:backend` green (76 tests)

### Note

- Kill switch: `VIDEO_PUBLISH_ENABLED` (restart-based)
- Tokens-at-rest encrypt remains SPS-34 (parked)
- Recommended pre-merge: constrained-network ~25 MiB upload smoke
- Apply migration `20260804120000_post_media_type_video` before exercising video on a live DB
- Human: stage/commit/push/PR; Jira HANDOFF on-branch until merge
- Post-impl fix: `ghost_publish_suspected` only when timeout `phase === 'poll'` (not transfer); hung-fetch AbortSignal deferred as named residual

---

## Session: 2026-07-27 — Hosting catalog expanded (owner feedback)

### Goal

Stop limiting the matrix: include DigitalOcean, Algerian VPS (ICOSNET, Octenium, Hostarts, IWAA, …), tunnels, PaaS, serverless **Compromise** paths, home lab.

### Done

- Rewrote [`docs/operational/prod-hosting-options.md`](docs/operational/prod-hosting-options.md) as full catalog (Fit / Compromise / Poor) — not a short preferred-only list

### Note

- Owner may compromise code/ops for a free path if worth it; document case-by-case
- SPS-67 still parked

---

## Session: 2026-07-27 — Hosting fit criteria (cross-station)

### Goal

Name and document what Dellali can / cannot host on (Firebase vs VPS vs PaaS) so both PCs share the same decision matrix.

### Done

- Added [`docs/operational/prod-hosting-options.md`](docs/operational/prod-hosting-options.md) — hard conditions (Nest, Postgres, HTTPS, raw body, DZ payment) + platform matrix
- Linked from `wave-0-parking.md`; CHANGELOG entry

### Note

- Firebase Hosting ≠ Nest host; Firestore ≠ our Prisma Postgres
- Preferred when un-parked: Oracle Always Free → Hetzner/Contabo → friend VPS

---

## Session: 2026-07-27 — Wave 0 parking sync (home PC)

### Goal

Keep work PC + home PC aligned: write parked-ticket decisions into git; create a surviving Jira key for deferred VPS so merging `feature/SPS-28-…` does not lose compute AC.

### Done

- Added [`docs/operational/wave-0-parking.md`](docs/operational/wave-0-parking.md) — two-station rule, board table, un-park criteria, Oracle avenues summary
- Pointer from `meta-api-operating-process.md` Process D / compute deferral
- Jira **[SPS-67](https://hamaniaymen123.atlassian.net/browse/SPS-67)** `[W0-5] Prod compute / deploy host — deferred` under epic SPS-19 (To Do, parked)
- Links: SPS-28 **Relates** SPS-67; SPS-67 **Blocks** SPS-31; comments on SPS-28 + SPS-67
- CHANGELOG `[Unreleased]` + this log entry

### Decisions (owner)

- No Oracle/Hetzner/friend VPS until near prod or real need for owned HTTPS
- Until then: Nest + ngrok + Standard Access + Testers
- SPS-26 / SPS-27 stay parked; next cheap META optional = SPS-66

### Verify

- Owner: stage/commit on `feature/SPS-28-…`, push, pull on other PC; open PR when ready
- Suggested commit message body: `docs(ops): wave-0 parking + SPS-67 compute carry-forward`

---

## Session: 2026-07-27 — SPS-25 App Review screencast script

### Goal

Write W0-4script beat sheet for Meta App Review (photo path only); no recording.

### Done

- Added [`docs/operational/app-review-screencast-script.md`](docs/operational/app-review-screencast-script.md): five beats, Tester self-sufficiency, timestamp→permission map, what not to show
- Linked from `meta-api-operating-process.md` Process D
- CHANGELOG / AGENTS_LOG; Jira SPS-25 → Done
- Docs on `feature/SPS-28-…` (owner active branch)

### Verify

- Owner: Start work / commit with SPS-25 key if preferred; SPS-29 records later

---

## Session: 2026-07-27 — SPS-24 Standard Access / BV deferred

### Goal

Close SPS-24 (W0-2 Meta Business Verification) without formal Algerian business docs; record Standard Access strategy; seed data-deletion Wave 0 ticket.

### Done

- `meta-api-operating-process.md`: Standard vs Advanced table; Dellali = Standard + Testers now; BV deferred; data deletion URL called out as separate Live prerequisite
- ADR-010 permission track + PRODUCT_ROADMAP BV line updated for deferral
- Jira SPS-24 → Done (HANDOFF); new [SPS-66](https://hamaniaymen123.atlassian.net/browse/SPS-66) `[W0-deletion]` under SPS-18
- Docs landed on `feature/SPS-28-…` (owner active branch; no SPS-24 branch switch)

### Verify

- Owner: keep friend demos on App Testers; revisit BV when first non-role seller is required
- Next cheap META: SPS-66 data-deletion.html in `dellali-legal` + paste into Meta Basic

---

## Session: 2026-07-27 — SPS-23 Account legal links

### Goal

Close remaining SPS-23 AC after Meta Privacy/Terms paste: link hosted legal pages on Dellali Account screen; document URLs for two-PC / Meta handoff.

### Done

- Account screen Legal section — Privacy + Terms `ListTile`s → `url_launcher` external browser
- URLs: `https://hamani-aymen.github.io/dellali-legal/privacy.html` + `terms.html` (repo `Hamani-Aymen/dellali-legal`)
- l10n EN/FR/AR: `legalSection`, `privacyPolicy`, `termsOfService`; `flutter gen-l10n` + arb parity OK
- Docs: Privacy/ToS table + Account note in `docs/operational/meta-api-operating-process.md`
- Work landed on branch `feature/SPS-28-w0-5-prod-compute-oracle-or-hetzner-contabo` (owner choice — no SPS-23 branch switch)

### Verify

- `dart run tool/check_arb_parity.dart` — OK
- Owner: hot-restart app → Account → Legal → both links open Pages

### Handoff (two-PC)

- Push this branch before leaving the PC; Jira SPS-23 comment with Meta pasted + Account links done

---

## Session: 2026-07-25 — SPS-17 prototype merge cleanup

### Goal

Make `feature/SPS-17-v1-prototype` honest and mergeable as a friend-demo prototype: two webhook correctness fixes, track `.env.example`, align stale discovery/catalog docs, verification evidence.

### Done

- Webhook GET verify: throw `ForbiddenException` (HTTP 403) on bad token; unit tests for challenge + 403
- Receive path: always run `metaMessageId` dedupe (removed redundant truthy `if`); empty-string + non-empty-text unit test
- `backend/.gitignore`: `!.env.example` so example is trackable; `.env` remains ignored
- Doc drift: `DISCOVERY_CHECKLIST` Gate 3.3/11 + Implementation row; `FEATURE_CATALOG` present+receive
- CHANGELOG/AGENTS_LOG reconcile for `.env.example` trackability overclaim; verification doc with raw pastes

### Note

- HMAC on POST still only when `FACEBOOK_APP_SECRET` is set (ADR-010 L56) — tracking `.env.example` with commented secret does **not** enable HMAC
- Owner: stage/commit (no agent git mutate); open PR to `develop` as prototype

### Verify

- `npm run verify:backend` — **passed** (17 suites / 64 tests; format, lint, typecheck, arch, circular)
- See [`docs/ai/SPS-17-v1-prototype-verification.md`](docs/ai/SPS-17-v1-prototype-verification.md)

---

## Session: 2026-07-25 — Dev tunnel script (Nest + ngrok)

### Goal

Stop running ngrok in a separate terminal every time the API starts for Meta OAuth / Messenger.

### Done

- Added `backend/scripts/start-dev-with-tunnel.js` and `npm run start:dev:tunnel`
- Domain from `NGROK_DOMAIN` or hostname of `FACEBOOK_OAUTH_REDIRECT_URI`
- Expanded `backend/.env.example` on disk (was gitignored by `backend/.gitignore` `.env.*` until prototype merge cleanup un-ignored it); updated messenger OAuth runbook + Meta operating process
- Cleartext LAN allowlist: `172.16.2.61` for current Wi‑Fi friend-test IP

### Note

- This machine did not have `ngrok` on PATH when scripting; install CLI + authtoken before `start:dev:tunnel` works
- Keep `npm run start:dev` for LAN-only (no Meta tunnel)

### Verify

- With ngrok installed: `cd backend && npm run start:dev:tunnel` → Nest on :3000 + https://$NGROK_DOMAIN
- Flutter: `flutter run -d BIBAAYXW5DAY7XGY --dart-define=API_BASE_URL=http://172.16.2.61:3000/api/v1`

---

## Session: 2026-07-22 — Pre-commit quality align (Batch B)

### Goal

Align docs + CodeRabbit fixes before human commit/push of SPS-17 prototype.

### Done

- Media: WebP RIFF+WEBP detection; `assertSafeExistingUploadPath` (resolve + uploads prefix + uuid filename + exists)
- Create post: validate paths via MediaStorage; `PostRepository.saveWithMedia` + Prisma `$transaction` (post+media only)
- Publish: app-level claim (`publishing`|`published`); failed allows retry; catch only around Meta call; post-Meta DB failure logs, does not mark `failed`
- Conversations: reject ARCHIVED + markRead together
- Swagger: `PublishPostResponseDto` on publish endpoint
- Flutter: pass `customerName` via go_router `extra` into thread screen
- Docs: PRODUCT_ROADMAP/SCOPE (prior), CHANGELOG, gitignore `/flutter_0*.png`

### Deferred (owner-locked)

- Reply queue/worker (Phase 3 BullMQ)
- Media `userId` ownership table
- DB unique publish index / P2002

### Verify

- Run `npm run verify:backend`; Flutter analyze + arb/color gates

---

## Session: 2026-07-20 — Meta API operating process (docs)

### Goal

Turn common Meta API “war stories” into a Dellali-specific process aligned with official docs.

### Done

- Added [`docs/operational/meta-api-operating-process.md`](docs/operational/meta-api-operating-process.md): myth vs reality table, credential map, Processes A–D (first-time / daily / messaging rules / App Review later)
- Linked from runbook, ADR-010, integrations.md, CHANGELOG

### Key corrections vs viral tips

- Verify token ≠ Page access token
- `pages_messaging` works in Development for **role users**; Advanced Access is for non-role customers
- Page tokens from long-lived user tokens normally do not time-expire; user long-lived ≈ 60 days
- Queues/rate-limit backoff deferred to Phase 3

---

## Session: 2026-07-20 — Real Messenger receive + reply + OAuth

### Goal

Close the Meta loop: signed webhook → inbox, real reply path polish, Facebook OAuth so Page connect works without hand-pasted tokens.

### Done

- Webhook: Nest `rawBody: true`, HMAC verify, `ReceiveIncomingMessageUseCase`, payload parse (ignore echoes), dedupe, `PageRepository.findByPlatformPageId`
- Reply: map 24h RESPONSE-window Graph errors in `RealFacebookAdapter`
- OAuth: `FacebookAuth` Prisma model/migration; oauth/url + oauth/callback; long-lived exchange; list/connect use stored token
- Flutter: `url_launcher`, Connect with Facebook button, FR/AR/EN l10n
- Env placeholders + [`docs/operational/messenger-oauth-runbook.md`](docs/operational/messenger-oauth-runbook.md)
- Docs: ADR-010, integrations.md, CHANGELOG, frontend README

### Owner next (manual)

Follow the runbook: static ngrok → Meta webhook + Login redirect → tester account → message Page → reply from Dellali.

### Out of scope

App Review / Live, friend’s Page, attachments, token refresh beyond ~60-day long-lived exchange.

---

## Session: 2026-07-20 — RealFacebookAdapter (solo env credentials)

### Goal

Wire Meta Graph behind existing `FacebookPort` after owner verified Graph publish in Explorer.

### Done

- `RealFacebookAdapter`: list pages (env Page or `/me/accounts`), text + multi-photo publish (`/me/feed` + unpublished photos), `sendMessage`
- `FACEBOOK_ADAPTER=real` factory in `IntegrationsModule`
- Unit tests with mocked `fetch`
- `.env.example` placeholders; ADR-010 + integrations.md updated

### Owner next

1. Put Page id + token from `me/accounts` into `backend/.env`
2. Set `FACEBOOK_ADAPTER=real`
3. Restart Nest → Connect Page in Dellali → Publish

### Deferred

- OAuth Facebook Login in the app
- Messenger webhook + ngrok
- App Review / Live for other users

---

## Session: 2026-07-20 — Dellali production polish sweep

### Goal

Rebrand and polish the Flutter client for friend testing: design system, i18n, logging, release gates.

### Done

- Brand: Dellali logo, launcher icons, splash; `applicationId` → `app.dellali.mobile` (hard break)
- Design system: `app_colors.dart` (only color literals), `AppTheme` light/dark, spacing, `AppLayout` breakpoints
- Enforcement: `tool/check_color_literals.dart`, `tool/check_arb_parity.dart`, Flutter job in `pr-checks.yml`
- i18n FR/AR/EN + RTL; Account language/theme pickers; Arabic ICU plurals for counts
- Logger + structural Dio interceptor (no conversation body logging)
- Shared AppLoading/Empty/Error + AppAlerts; Posts/Inbox Dio error mapping + offline state
- Screen polish: login, posts, inbox, thread, account/connect, adaptive shell (rail on tablet)
- `build_release.ps1` default-off simulator; `-IncludeSimulator` for friend-demo receive loop
- Env-gated CORS (`shouldEnableCors`); ADR-011; network_security_config scoped to LAN IPs
- `flutter analyze` clean; `flutter test` green

### Owner follow-ups

- Device smoke on tablet (uninstall old `com.example` app first)
- Create + back up upload keystore (`android/key.properties.example`)
- Friend APK: `cd frontend; .\tool\build_release.ps1 -IncludeSimulator`
- Commit/push on `feature/SPS-17-v1-prototype`

### Deferred (ADR-011)

- Cert pinning, golden tests, flavors, Crashlytics/App Distribution, fvm pin

---

## Session: 2026-07-20 — SPS-17 backend + docs (v1 prototype one-sweep)

### Goal

Ship backend half of the present+receive prototype and codify owner scope decisions.

### Done

- Prisma migration `20260720120000_v1_prototype_pages_inbox_media`
- Modules: `integrations` (FakeFacebookAdapter), `media`, `conversations` (+ webhook stub, APP_ENV-gated DevSimulatorController)
- `PublishPostUseCase` + PostTarget/PostMedia wiring
- Docs: ADR-010, SCOPE.md, PRODUCT_ROADMAP.md, integrations.md, .env.example
- Backend gates: format, lint, typecheck, arch, circular, unit tests green

### Key decisions

- Fake adapter first; real Graph behind same port
- Max-1 Page enforced in ConnectPageUseCase, not schema
- Dev simulate endpoint absent from module graph unless APP_ENV=development

### Follow-ups

- Owner device smoke + commit/push
- Meta Business Verification + pages_messaging Advanced Access (human)
- Real Facebook adapter + OAuth; video; i18n

---

## Session: 2026-07-20 — SPS-17 Flutter v1 prototype (integrations, posts media, inbox)

### Summary

Implemented Flutter client for SPS-17 prototype against existing backend endpoints: extended hand-maintained `packages/api_client` (integrations, media multipart, conversations, publish); added `integrations` + `inbox` features; upgraded posts for multi-photo upload + publish; shell bottom nav Posts / Inbox / Account; DI wiring; `image_picker` dependency.

### Changes Made

- **api_client**: New DTOs + `IntegrationsApi`, `MediaApi`, `ConversationsApi`; `PostsApi.createPost` mediaPaths; `publishPost`
- **integrations**: domain/data/presentation (`ConnectScreen`, `ActivePageCubit`, `AccountScreen`)
- **inbox**: list, thread reply, archive, kDebugMode simulate incoming
- **posts**: media/targets on entity; editor upload + publish; status chips
- **routing**: `AppShell` + `StatefulShellRoute` tabs
- **docs**: `frontend-flutter.md` routes; `CHANGELOG` / this log

### Decisions

- Domain Page entity named `ConnectedPage` to avoid clash with Flutter `Page`
- Simulate-incoming lives on `ConversationsApi` (dev path) and is UI-gated with `kDebugMode`

### Next Steps

- Manual device smoke: connect fake page → upload photos → publish → inbox simulate
- Owner: commit / PR when ready

---

## Session: 2026-07-16 — SPS-9 review findings (OpenAPI, validation, session)

### Summary

Applied review fixes: UsersController `ApiOkResponse`, CreatePostDto RFC3339 validation + DTO tests, PostsController `ApiBadRequestResponse`, README physical-device `cd frontend`, AuthCubit provider dedupe, session clear only on 401 (docs §4.4 updated), logout failure handling, hand-maintained `UpdatePostDto` omit/null/present (annotations 7.0.0 has no `useOptional`), Post mapper date fields, auth/widget test strengthenings.

### Skipped

- Verification scope bullet already said login→posts; no rename needed.
- `DioProperties.useOptional` — not in `openapi_generator_annotations` 7.0.0; used hand-maintained DTO + `nullableFields: true` instead.

---

## Session: 2026-07-16 — SPS-9 verification checklist tests

### Summary

Closed Flutter verification gaps on SPS-9: `LoginUseCase` + `SessionNotifier` unit tests, `AuthRepositoryImpl` clear-token-on-DioException coverage, strengthened Register partial-fail assertions, and widget test for login → posts happy path (get_it reset + mocked use cases). `npm run verify:backend` and `flutter test` / `flutter analyze` green. Manual device APK demo + PR/push remain owner-owned (no agent git).

### Changes Made

- **Added**: `frontend/test/session_notifier_test.dart`, `frontend/test/auth_repository_test.dart`
- **Updated**: `frontend/test/auth_use_cases_test.dart`, `frontend/test/widget_test.dart`, `docs/ai/SPS-9-v02-apk-demo-verification.md` §6 notes

### Key Context for Future Agents

- Widget login→posts uses `getIt.reset()` + register mocked use cases before `createAppRouter` (see `docs/reference/testing.md`).
- Owner still must run §5 device demo before checking PRODUCT_ROADMAP v0.2 APK exit; force-with-lease if local/remote diverge after commit redo.
- Draft PR: https://github.com/Hamani-Aymen/social-post-saas/pull/16 — push local test/doc commits before marking ready.

---

## Session: 2026-07-11 — SPS-9 APK demo (OpenAPI + ADR-009 migration)

### Summary

Implemented full v0.2 path on `feature/SPS-9-apk-demo-auth-posts-crud-end-to-end`: backend OpenAPI export, hand-maintained `packages/api_client` (codegen blocked: no Java, Dart 3.10 build_runner hooks), ADR-009 Flutter migration (get_it, go_router, domain/use-cases, SessionNotifier cold-launch bootstrap), unit + widget tests. APK build runbook added; manual device verification left to owner.

### Changes Made

- **Added**: `docs/ai/SPS-9-v02-apk-demo-verification.md`, `backend/openapi/openapi.json`, OpenAPI response DTOs, `packages/api_client/`, ADR-009 auth/posts layers, E2E tests for `/auth/me`, GET/DELETE posts
- **Updated**: `docs/features/auth.md` (register does not return JWT), `frontend/README.md`, `PRODUCT_ROADMAP.md`, `backend-nestjs.md`
- **Removed**: ADR-005 prototype repos (`auth_repository.dart`, `posts_repository.dart`), unused `post_detail_screen.dart`

### Key Context for Future Agents

- **Register flow**: `RegisterUseCase` chains register → login; partial failure → *"Account created — please log in"*
- **Cold launch**: `await setupServiceLocator()` resolves session via `/auth/me` before `runApp`; offline = clear token (v0.2 accepted limitation)
- **api_client**: hand-maintained until Java or build_runner codegen works; keep in sync with `openapi.json`
- **APK exit criteria**: implementation done; owner runs manual script in verification doc

---

## Session: 2026-07-05 — ADR-009 Flutter stack (Wave 1 docs)

### Summary

Owner approved v1.0-ready Flutter foundation: **get_it**, **go_router**, required **domain** layer, **OpenAPI** client. **ADR-009** supersedes ADR-005 (body frozen). SPS-8 prototype (RepositoryProvider, Navigator 1.0) merges as-is; migration is phased (auth → posts) after OpenAPI export.

### Changes Made

- **Added**: `docs/adr/ADR-009-flutter-client-stack-v1-ready.md`, `docs/learning/flutter-architecture.md`
- **Superseded**: ADR-005 (status + pointer only)
- **Light edit**: ADR-004 (Cubits → use cases; get_it per ADR-009)
- **Updated**: `frontend-flutter.md`, `GOVERNANCE.md` (ADR governance rules), `testing.md`, `coding-standards.md`, `PRODUCT_ROADMAP.md`, `FEATURE_CATALOG.md`, `jira-backlog-seed.md`, `docs/README.md`, `CHANGELOG.md`

### Key Context for Future Agents

- **Stack authority**: ADR-004 (Bloc) + **ADR-009** (DI, routing, domain, OpenAPI). ADR-005 is historical only.
- **Do not extend SPS-8 patterns** (`RepositoryProvider`, Navigator 1.0, hand-rolled Dio).
- **SessionNotifier**: `await setupServiceLocator()` before `runApp()`; token read try/catch; `refreshListenable` for redirects.
- **OpenAPI**: required v0.2; check Jira `SPS-9` before duplicate ticket.
- **ADR-006–008 reserved** for theme, i18n, analyze gate — not stack.

---

## Session: 2026-06-20 — SPS-8 Flutter docs-first + Bloc ADRs

### Summary

User rejected agent-assumed **Riverpod**; chose **Bloc** and asked for the same docs-first / ADR discipline as the API. Created ADR-004 (state management) and ADR-005 (v0.2 client stack), rewrote `frontend-flutter.md`, restored Flutter shell from stash, migrated code to Bloc, stripped v1.0 LinkedIn/publish UI for v0.2 scope.

### Changes Made

- **Added**: `docs/adr/ADR-004-flutter-state-management-bloc.md`, `ADR-005-flutter-v02-client-stack.md`
- **Updated**: `docs/reference/frontend-flutter.md`, `GOVERNANCE.md`, product docs, `coding-standards.md`, `README.md`
- **Added**: `frontend/` (Bloc, Dio, auth + posts CRUD), `backend/.env.example`
- **Removed**: broken empty Prisma migration folder `20260531220000_phase2_indexes_and_social_account`

### Key Context for Future Agents

- **No Riverpod** — owner decision; ADR required for any new frontend library.
- **Deferred without ADR**: i18n (ADR-007 planned); see ADR-009 for accepted stack. ADR-005 deferrals are historical.
- **Physical device**: `--dart-define=API_BASE_URL=http://<LAN_IP>:3000/api/v1` + cleartext traffic flag on Android.

---

## Session: 2026-06-16 — Jira PR status automation (In Review / Done)

### Summary

User reported Jira tickets not moving to **In Review** on PR open or **Done** on merge. Root cause: GitHub for Jira links PRs/commits but status transitions require **Jira Automation** rules (Phase 2b), which were not documented as mandatory. SPS workflow has all four statuses; SPS-6 stuck at In Progress with zero tickets in In Review.

### Changes Made

- **Updated**: `docs/operational/jira-integration.md` — Phase 2b automation runbook, architecture diagram, troubleshooting
- **Updated**: `docs/operational/release-management.md`, `git-workflow.md` — correct lifecycle sync wording

### Human action required

Create two Jira Automation rules in SPS project settings (see Phase 2b in jira-integration.md).

---

## Session: 2026-06-15 — Jira Start work branch prefixes + To Do policy

### Summary

User reported SPS-6 was In Progress before using **Start work**; extension created branch without `feature/` prefix. Configured atlascode branch template/prefixes in `.vscode/settings.json`, narrowed Start work JQL to To Do only, documented status handoff (MCP seed → To Do; extension Start work → In Progress).

### Changes Made

- **Updated**: `.vscode/settings.json` — `startWorkBranchTemplate` + customPrefixes; Start work JQL `status = "To Do"`
- **Updated**: `docs/operational/jira-integration.md`, `jira-backlog-seed.md`, `git-workflow.md`, `.cursor/rules/jira-mcp.mdc`, `.cursor/commands/jira-seed-backlog.md`

---

## Session: 2026-06-15 — SPS backlog seeded via MCP

### Summary

User created SPS project (board 34). Agent seeded 16 issues: 4 epics, 3 Sprint 1 items, 3 v0.2 tasks, 6 v1.0 stories/tasks — all linked to parent epics.

### Jira keys created

SPS-1..SPS-16 (see docs/operational/jira-integration.md backlog table)

---

### Summary

Original SPS project was lost; default Atlassian onboarding project `SCRUM` is wrong. Rewrote Jira docs for full from-scratch setup: company-managed Scrum project with key **SPS**, GitHub for Jira, MCP, backlog seed. MCP cannot create projects — human must complete Phase 1 in Jira UI.

### Changes Made

- **Rewrote**: `docs/operational/jira-integration.md` — Phase 1–5 setup runbook
- **Added**: `docs/operational/jira-backlog-seed.md`, `.cursor/commands/jira-seed-backlog.md`
- **Updated**: `.cursor/rules/jira-mcp.mdc` (SPS only), reverted SCRUM references in PR template, commitlint, git-workflow, CURSOR_WORKFLOW, CONTRIBUTING

### Decisions

- **SPS** is the canonical project key (matches all repo hooks).
- Archive/disregard **SCRUM** onboarding project.
- Backlog seed runs via `/jira-seed-backlog` after human creates SPS project.

---

## Session: 2026-06-15 — Jira MCP full integration (read/write)

### Summary

Verified Atlassian Rovo MCP connected to `hamaniaymen123.atlassian.net`. Live project key is **SCRUM** (not historical `SPS` placeholder). Set up agent rules, project MCP config, operational doc, and seeded initial backlog.

### Changes Made

- **Added**: `.cursor/mcp.json`, `.cursor/rules/jira-mcp.mdc`, `docs/operational/jira-integration.md`
- **Updated**: `docs/ai/CURSOR_WORKFLOW.md` (MCP section), `.github/pull_request_template.md` (SCRUM-XXX), `commitlint.config.js` (SCRUM- prefix)
- **Jira (via MCP)**: enriched SCRUM-1, created SCRUM-2 (Gate 11 story), SCRUM-3 (Facebook MVP epic), verification comment on SCRUM-1

### Decisions

- Project key **SCRUM** is source of truth; `SPS` kept as legacy prefix in commitlint only.
- Sprint start/close remains human-only (MCP has no sprint lifecycle tools).

---

### Summary

GitHub Actions `validate:all` failed on `tsc` because `@prisma/client` is generated locally but not committed — fresh `npm ci` had no Prisma types.

### Changes Made

- **Added**: `db:generate`, `postinstall` in `backend/package.json`
- **Changed**: `validate:all` prepends `db:generate`; CI adds explicit Generate Prisma Client step
- **Updated**: `docs/reference/database.md`

---

## Session: 2026-06-14 — Fix pre-commit ESLint (lint-staged cwd)

### Summary

Pre-commit failed because lint-staged invoked root `eslint` with no config. ESLint config and plugins live in `backend/`.

### Changes Made

- **Added**: `lint-staged.config.mjs`, `scripts/lint-staged-backend-eslint.mjs`
- **Removed**: `lint-staged` key from root `package.json`
- **Updated**: `.husky/pre-commit` comment, git-workflow, coding-standards

---

## Session: 2026-06-11 — Zero-issues automation policy (SPS-19)

### Summary

Unified pre-push and CI on `backend` `validate:all` with a zero-issues policy: no lint/TS/arch/circular/test failures; architecture baseline file must remain `[]`.

### Changes Made

- **Added**: `assert-zero-known-violations.js`, `typecheck`, `validate:all`, root `verify:backend`
- **Changed**: pre-push, CI, madge (`--ts-config`), dep-cruiser (`--no-ignore-known`), docs and `.cursor` rules/commands
- **Added**: `.cursor/rules/commit-message.mdc`

### Key Context for Future Agents

- Run **`npm run verify:backend`** before handoff; do not add known-violations to baseline.
- `validate:arch:update-baseline` is disabled — fix violations instead.

---

## Session: 2026-06-11 — Fix architecture baseline violation (posts domain)

### Summary

Removed `PaginationParams` import from `PostRepository` domain interface; repository now takes `page` and `limit` as primitives. Cleared `.dependency-cruiser-known-violations.json` (zero baselined debt).

### Changes Made

- **Updated**: `post.repository.ts`, use case, Prisma/in-memory repos, spec
- **Cleared**: architecture known-violations baseline

---

## Session: 2026-06-11 — SPS-19 dev automation stack

### Summary

Implemented portable Cursor config, architecture tooling (dependency-cruiser + madge), expanded Husky/CI gates, and doc drift fixes on `feature/SPS-19-dev-automation-stack`.

### Changes Made

- **PR 1**: SPS- prefix in git-workflow/CONTRIBUTING; README Facebook-only MVP; coding-standards commit format + link fix; `.vscode/extensions.json`; root `package-lock.json` tracking; AGENTS.md stale learned facts
- **PR 2**: `.cursor/rules/` (4 rules), `.cursor/commands/` (preflight, start-ticket, implement-ticket, ship-pr), `docs/ai/CURSOR_WORKFLOW.md`
- **PR 3–5**: `dependency-cruiser` + madge, `.dependency-cruiser-known-violations.json` baseline (1 known violation), pre-push arch gates, CI arch + graph artifact, `docs/architecture/`

### Key Context for Future Agents

- Architecture validate: zero violations (`--no-ignore-known`); baseline file must be `[]`.
- Code folders are `presentation/` / `infrastructure/` today; dep-cruiser rules match current paths.
- `/ship-pr` is drafting assist only — human opens PR via GitHub extension.

---

## Session: 2026-06-11 — Reconcile git rule (read-only allowed)

### Summary

Owner clarified that agents may run **read-only** git commands (`git status`, `git diff`, `git log`, etc.) but not mutating ones. Reconciled `AGENTS.md` §2 with the Continual Learning learned preference; removed duplicate bullet from learned section.

### Changes Made

- **Updated**: `AGENTS.md` §2 — replaced "NEVER run ANY git commands" with read-only vs mutating split.

### Key Context for Future Agents

- Read-only git is allowed for inspection; staging, commits, pushes, checkout, stash, reset remain forbidden.

---

## Session: 2026-06-10 (continued) — Workshop paused; ask-when-blocked protocol

### Summary

Owner paused full workshop Q&A (Q1–Q85) — overwhelming. Agreed protocol: **continue build/docs; agents ask only when a decision blocks progress** (1–2 questions, with why). Question bank remains in `WORKSHOP_QUESTIONS.md` for later. Resume trigger: owner says "continue product workshop".

### Key Context for Future Agents

- Do NOT re-paste all 85 questions.
- DO ask before coding when scope is ambiguous (e.g. text-only posts, multi-Page v1.0, Messenger in v1.0.1).
- Owner validation: ship to Sétif e-commerce friend, iterate.

---

## Session: 2026-06-10 (continued) — Discovery checklist, Facebook-only MVP

### Summary

Tightened MVP to **Facebook Page video post only** (v1.0); Instagram/TikTok → v1.0.1/v1.0.2. Added [`DISCOVERY_CHECKLIST.md`](docs/product/DISCOVERY_CHECKLIST.md) — 11 pre-code gates, assumptions log, honest gap list (no seller interviews yet, no ADR-004, etc.). Owner feedback: first workshop skipped many discovery steps.

### Changes Made

- **New**: `docs/product/DISCOVERY_CHECKLIST.md`
- **Updated**: `SCOPE.md`, `PRODUCT_DEFINITION.md`, `PRODUCT_ROADMAP.md`, `FEATURE_CATALOG.md`, `integrations.md`, `docs/README.md`, `AGENTS.md`

### Key Context for Future Agents

- **Do not start code** until Gate 11 in `DISCOVERY_CHECKLIST.md` or explicit owner override.
- **v1.0 = Facebook Page + video only** — ask owner about Page vs Group, UI language, photo vs video.

---

## Session: 2026-06-10 (Product definition workshop — Algeria e-commerce, MVP wedge A)

### Summary

Product definition workshop: owner vision documented (Algeria e-commerce sellers, centralized multi-platform posting). MVP wedge **A (post only)** locked — one video to Facebook, Instagram, TikTok. Hard **no-assumption** rule in `SCOPE.md`. Neutralized LinkedIn/wrong v1 assumptions across product docs, ADRs, features, reference, learning, governance. ADR-001 superseded. Sister repo `c:\dev\ecommerce-store-api` noted for future integration (not MVP).

### Changes Made

- **New**: `docs/product/SCOPE.md`, `docs/product/PRODUCT_DEFINITION.md`
- **Reset**: `PRODUCT_ROADMAP.md`, `FEATURE_CATALOG.md`, `VERSIONING.md` for MVP wedge A
- **Superseded**: `ADR-001` (LinkedIn)
- **Sweep**: `integrations.md`, `auth.md`, `posts.md`, `learning-roadmap.md`, `docs/README.md`, `README.md`, reference + learning docs, `GOVERNANCE.md`, `technical-debt.md`, `AGENTS.md`, `CONTRIBUTING.md`

### Key Context for Future Agents

- **Read `SCOPE.md` first** — no product assumptions without owner update.
- **MVP v1.0**: sync publish video to Facebook + Instagram + TikTok; no inbox, no ads proxy, no AI.
- **Stashed LinkedIn code**: discardable spike; rewrite integrations on later branch.
- **ecommerce-store-api**: `c:\dev\ecommerce-store-api` — future catalog/orders; not MVP.
- **No git operations** from agents (user handles all staging/commits).

---

## Session: 2026-06-01 (Product roadmap, refactors, integrations, Flutter shell)

### Summary

Implemented the full "Documentation, product roadmap, and pre-v1 refactors" plan: product docs (PRODUCT_ROADMAP, FEATURE_CATALOG, ADRs), Result/AppError refactor, hexagonal folder renames, Phase 2 API polish (rate limit, correlation IDs, status index), LinkedIn integrations module with sync publish, and Flutter v0.2 Android shell.

### Changes Made

- **Docs**: `docs/product/`, `docs/adr/` (ADR-001 LinkedIn, ADR-002 Result, ADR-003 folders), `docs/ai/GOVERNANCE.md`, `docs/features/auth.md`, `docs/features/integrations.md`, `docs/learning/ecosystem-lessons.md`, postmortem template; updated `docs/README.md`, `README.md`, `CONTRIBUTING.md`, `AGENTS.md`, learning-roadmap, backend-nestjs, frontend-flutter, posts feature, technical-debt.
- **Backend**: `common/domain/result.ts`, `AppError` hierarchy, `unwrapResult()`, `CommonModule` (correlation + request logging), `AuthRateLimitGuard`, module folders `primary-adapters` / `secondary-adapters`, `integrations/` module, `SocialAccount` Prisma model, `POST /posts/:id/publish`, `.env.example`.
- **Frontend**: `frontend/` Flutter app (Riverpod, Dio, auth + posts + publish UI).

### Key Context for Future Agents

- **v1.0 LinkedIn**: use `LINKEDIN_USE_MOCK=true` for local demo without LinkedIn developer app.
- **OAuth state**: in-memory `Map` in `LinkedInOAuthService` — not multi-instance safe (Phase 3).
- **Flutter**: run `flutter create . --platforms=android` in `frontend/` if `android/` folder missing; API via `--dart-define=API_BASE_URL=...`.
- **Import Result**: use `common/domain/result` (`ok`/`fail` or `Result.ok`/`Result.fail`); avoid duplicate type/value export in `common/types/result.ts`.

---

## Session: 2026-05-31 (Add "build" Commit Type)

### Summary

Added "build" to the allowed commit types in commitlint.config.js to support build system and dependency changes. Also updated documentation to reflect this change.

### Changes Made

- **`commitlint.config.js`**: Added "build" to ALLOWED_TYPES array (comment: "build system or external dependencies").
- **`docs/operational/git-workflow.md`**: Updated allowed types list to include "build".

### Key Context for Future Agents

- "build" is now an allowed commit type for changes related to build system or external dependencies.

---

## Session: 2026-05-09 (Doc Fixes Pass)

### Summary

Fixed multiple documentation issues across reference, learning, and roadmaps docs. Verified each finding against current code, fixing only still-valid issues. Also cleaned up root package.json.

### Changes Made

- **`docs/reference/background-jobs.md`**: Fixed misleading `removeOnFail` comment (was "Keep DLQ entries for 7 days", corrected to "Keep last 100 failed jobs (count-based; time-based DLQ retention handled separately)"). Added AGENTS_LOG entry for this reference doc.
- **`docs/roadmaps/chaos-engineering.md`**: Added AGENTS_LOG entry — roadmap doc exists but was never logged.
- **`docs/reference/coding-standards.md`**: Fixed incorrect doc paths — changed `docs/backend-nestjs.md` to `docs/reference/backend-nestjs.md` (line 40) and `docs/frontend-flutter.md` to `docs/reference/frontend-flutter.md` (line 89).
- **`docs/reference/frontend-flutter.md`**: Fixed folder path — changed `feature/presentation` to `features/<feature>/presentation` (line 59).
- **`docs/learning/resilience.md`**: Clarified p-limit ESM status — changed "v4+ switched to ESM-only" to "v4+ (including v5) switched to ESM-only".
- **`docs/reference/resilience.md`**: (1) Removed "DB query timeout (5s)" from Timeout Hierarchy — now explicitly applies to external calls only. (2) Added explicit time window to Volume Threshold — "10 calls in 60-second rolling window" and "5 calls in 60-second rolling window", plus note explaining rolling window.
- **`docs/reference/domain-patterns.md`**: Added link to Result type definition near use case signature — points to `backend/src/common/core/Result.ts`.
- **`docs/reference/security.md`**: Separated Phase 2 vs Phase 3 rate limiting guidance — Phase 2 now explicitly states in-memory, per-IP; Phase 3 states Redis-backed, per-user with Rate Limiter Factory.
- **`docs/roadmaps/technical-debt.md`**: Replaced 3 Windows absolute file URIs (file:///c:/dev/...) with relative paths — update-post.use-case.ts, prisma-post.repository.ts, posts.controller.ts now use relative links.
- **`package.json`**: (1) Removed unused devDependencies `@commitlint/config-conventional` and `commitlint-plugin-jira-rules` (no longer referenced in commitlint.config.js). (2) Added `eslint` ^9.0.0 and `prettier` ^3.0.0 to root devDependencies so lint-staged can find the binaries.

### Key Context for Future Agents

- **Phase 2 active** — DB indexing, rate limiting, request logging in progress. Phase 3 will bring Redis caching and BullMQ.
- **lint-staged at root** — now has its own eslint/prettier in root devDependencies (Option A chosen over JS config).
- **All docs use relative paths** — no more `file:///` or absolute Windows paths in markdown.

---

## Session: 2026-04-04 (Documentation Perfection Pass)

### Summary

Full documentation restructuring and review pass. Transitioned all docs to the trio pattern (`learning/` theory + sources, `reference/` rules, `roadmaps/` phase-gated plans). Addressed all findings from an external documentation review (11 issues, ranging from broken paths to version mismatches).

### Changes Made

- **New `docs/README.md`**: Master documentation index — all agents read this before anything else.
- **New `docs/learning/` documents** (each with `📚 Sources & References` and `📌 Version Snapshot`):
  - `ddd.md`, `background-jobs.md`, `caching.md`, `database.md`, `resilience.md`
- **Rewrote all `reference/` docs**: Rules-only, trio-nav headers, Phase 2 status callouts, stale paths fixed.
- **Rewrote all `roadmaps/`**: Phase gate alerts, current-phase markers, linked sources, step-by-step plans.
- **`CONTRIBUTING.md`**: Fixed 5 broken doc paths in agent pre-flight section (was pointing to flat paths).
- **`docs/roadmaps/learning-roadmap.md`**: Fixed duplicate Goal line, marked pagination ✅ as complete, clarified phase gate table ambiguity.
- **`docs/roadmaps/database-roadmap.md`**: Corrected Prisma version v6 → **v7** (matches codebase).
- **`docs/operational/ci-cd-architecture.md`**: Corrected Node.js version v20 → **v22** (matches CI per 2026-03-17 session).
- **`docs/roadmaps/caching-roadmap.md`**: Rewrote stale sections 2–3; now matches tone and structure of other roadmaps.
- **`docs/roadmaps/ci-cd-roadmap.md`**: Replaced sparse duplicate content with a proper current-state table + Phase 2 checklist + Phase 3 plan.
- **`docs/reference/performance.md`**: Fixed orphaned list items in section 2.1.
- **`docs/operational/release-management.md`**: Added explicit agent git-ban callout.
- **Root `package.json`**: Replaced 282-line bloated file (250 transitive deps) with clean 40-line monorepo manifest. Added `"prepare": "husky"`, proper scripts, `lint-staged` config at root. Version corrected `1.0.0` → `0.1.0`. Resolves AGENTS_LOG outstanding issue #1.
- **`backend/package.json`**: Removed `lint-staged` config (it was never read from here; the pre-commit hook runs from root).
- **`.husky/pre-commit`, `.husky/commit-msg`, `.husky/pre-push`**: Updated from Husky v8 format to **Husky v9 format** (removed deprecated `_/husky.sh` sourcing).
- **`commitlint.config.js`**: Replaced incompatible `commitlint-plugin-jira-rules` external plugin with an inline `header-format` rule and custom `headerPattern` parser preset. Resolves AGENTS_LOG outstanding issue #2.
- **`docs/operational/git-workflow.md`**: Updated to reflect Husky v9, inline commitlint plugin, correct `npm run` commands.
- **`docs/roadmaps/technical-debt.md`**: Marked root `package.json` item (ℙ4) as ✅ resolved.

### Outstanding Issues (Carried Forward)

1. ~~**🔴 Root `package.json` is broken**~~ — ✅ **Resolved 2026-04-04**
   - Replaced with clean 40-line manifest. Husky, commitlint, commitizen, lint-staged all correctly wired.

2. ~~**🟠 `commitlint.config.js` decision (external vs. inline plugin)**~~ — ✅ **Resolved 2026-04-04**
   - Decision: **inline plugin wins**. External `commitlint-plugin-jira-rules` v1.6 is incompatible with `@commitlint/cli` v20.
   - Inline `header-format` rule validates the complete `<JIRA-KEY> <type>(<scope>): <description>` pattern using a single regex.
   - Custom `headerPattern` parser preset added so commitlint correctly extracts `type` from the prefixed format.

3. **🟡 Husky hooks improvements** (original Outstanding Issue #3):
   - Auto-prefix Jira key from branch name — ✅ **Done** (`.husky/commit-msg.js` was already implemented).
   - Branch protection in `pre-commit` — ✅ **Done** (already in place).
   - Merge commit handling — ✅ **Done** (handled in `commit-msg.js` line 37).
   - **Status**: All three sub-items were already implemented. The original issue was a false alarm — the hooks weren’t running because Husky wasn’t initialized, not because the hooks were missing.

### Key Context for Future Agents

- **All doc paths are now hierarchical**. Never reference flat paths like `docs/architecture.md`. Always use `docs/learning/architecture.md`, `docs/reference/backend-nestjs.md`, etc.
- **Every `learning/` doc has a `📌 Version Snapshot`**. When a major library version changes, check the relevant learning doc and update it.
- **The Phase 2 checklist** in `learning-roadmap.md` is the canonical progress tracker. Mark items `[x]` when completed.
- **Node.js is v22 in CI** (not v20). Prisma is v7 (not v6). Both are now correct in docs.
- **Husky v9 is in use**. The `"prepare": "husky"` script in root `package.json` is all that’s needed. Do NOT suggest `husky install` — it is deprecated in v9.
- **commitlint uses an inline plugin** (`commitlint.config.js`). Do NOT add or reference `commitlint-plugin-jira-rules` — it is incompatible with `@commitlint/cli` v20.
- **lint-staged config is in root `package.json`** (not in `backend/package.json`). The pre-commit hook runs `npx lint-staged` from the repo root.

---

## Session: 2026-04-03 (Code Review & Doc Regression Recovery)

### Summary

The agent reviewed all uncommitted UpdatePost CRUD changes and conducted a full code review. During the review, a doc regression was discovered — several files had reverted to older committed versions, losing uncommitted improvements from the 2026-03-30 session. The 2026-03-30 session entry (below) was re-added during this session.

### Major Interactions & Decisions

- **Code Review (UpdatePost CRUD)**:
  - All 14 modified/new files reviewed across domain, infrastructure, application, and presentation layers.
  - **Verdict: Ready to commit.** All changes follow existing patterns, architecture is respected, 26 tests pass, lint clean.
  - 3 minor non-blocking observations noted:
    1. `updatedAt` is set in both use case and repository (harmless ms diff — consider letting DB handle it via `@updatedAt` later).
    2. String-based error matching in controller (`'Post not found'`) — works but fragile. Consider typed error classes in Phase 2.
    3. Status recalculation may override `PUBLISHED` status when that flow exists — revisit when publishing is implemented.

- **Doc Regression Discovery**:
  - Between two `git status` runs, 4 files reverted to their committed versions (losing uncommitted improvements).
  - Affected files: `AGENTS_LOG.md`, `package.json`, `commitlint.config.js`, `docs/git-workflow.md`.
  - Root cause: uncommitted changes from the 2026-03-30 session were lost (possibly `git restore` or file sync issue).

- **Husky Hooks Comparison**:
  - Compared current hooks with reference hooks from another project.
  - Identified 3 improvements to adopt: auto-prefix Jira key from branch name, block commits on protected branches in pre-commit, handle merge commits gracefully.
  - Our pre-push (lint + test gates) is already stronger than the reference.

### Outstanding Issues Requiring Action

> **These items were discovered during today's review and need to be addressed before or alongside the next commit:**

1. **🔴 ROOT `package.json` is broken (committed version)**:
   - Currently 282 lines with 250+ transitive dependencies dumped into `dependencies`.
   - Missing critical scripts: `prepare`, `release`, `lint:backend`, `test:backend`, `build:backend`, `commit`, `lint-staged`.
   - Missing `lint-staged` config (pre-commit hook depends on this).
   - Missing `commitizen` config.
   - Version incorrectly set to `1.0.0` (should be `0.1.0`).
   - **Fix needed**: Restore to the clean 36-line monorepo root package.json with only dev tool dependencies.

2. **🟠 `commitlint.config.js` uses external plugin (committed version)**:
   - Currently uses `commitlint-plugin-jira-rules` external package.
   - The 2026-03-30 session had an improved inline plugin version with `headerPattern` regex, `type-enum` enforcement, and more flexible Jira key matching.
   - **Decision needed**: Keep external plugin or switch to inline plugin approach.

3. **🟡 Husky hooks improvement planned but not yet implemented**:
   - Auto-prefix Jira key from branch name in `commit-msg`.
   - Add branch protection to `pre-commit` (currently only in `pre-push`).
   - Handle merge commits gracefully.

### Key Context for Future Agents

- **Phase 1 is fully complete.** Posts have full CRUD: `POST`, `GET` (list + by ID), `PATCH`, `DELETE`.
- **The root `package.json` is in a broken state** — see Outstanding Issue #1 above. This MUST be fixed before any root-level npm operations.
- **PostRepository now has 5 methods**: `save`, `findById`, `findByUserId`, `update`, `delete`. Any mock of `PostRepository` must include all 5.
- **UpdatePost business rules**: status auto-recalculates (SCHEDULED if `scheduledFor` is set, DRAFT if removed). At least one field must be provided. Content cannot be empty.

---

## Session: 2026-03-30 (Phase 1 Completion — UpdatePost CRUD)

### Summary

The agent identified that Phase 1's "full CRUD" requirement for Posts was incomplete — the `UpdatePost` use case was missing (`PATCH` endpoint). All CRUD operations now exist: Create, Read (by ID + paginated list), Update, Delete.

### Major Interactions & Decisions

- **Gap Analysis**: Posts module had Create, FindById, FindByUser, Delete — but no Update. Phase 1 from `learning-roadmap.md` requires "full CRUD".
- **User Clarification**: Current branch is "Finish Phase 1" (Jira ticket). Phase 2 tickets (DB indexing, centralized logging, rate limiting, input validation) each get their own branch — no overlapping work.

- **Implementation (following existing patterns exactly)**:
  - Added `update(post: Post): Promise<void>` to `PostRepository` domain interface.
  - Implemented `update()` in `PrismaPostRepository` using targeted `prisma.post.update()` (not the existing `upsert` in `save()`).
  - Created `UpdatePostUseCase` with business rules: ownership check, at least one field required, content must not be empty, status auto-recalculates based on `scheduledFor`.
  - Created `UpdatePostDto` with `@IsOptional()` fields matching `CreatePostDto` constraints.
  - Added `@Patch(':id')` endpoint to `PostsController`.
  - Registered `UpdatePostUseCase` in `PostsModule`.

- **Testing**:
  - 7 unit tests for `UpdatePostUseCase` (not found, unauthorized, no fields, empty content, content update, schedule add, schedule removal).
  - 6 E2E tests for `PATCH /api/v1/posts/:id` (content update, schedule toggle on/off, unauth, 404, empty body).
  - Fixed `create-post.use-case.spec.ts` — its `jest.Mocked<PostRepository>` mock needed the new `update` method added.
  - All 7 test suites, 26 unit tests pass. Lint clean.

### Key Context for Future Agents

- **Phase 1 is now fully complete.** Posts have full CRUD: `POST`, `GET` (list + by ID), `PATCH`, `DELETE`.
- **Phase 2 Jira tickets** are: DB indexing, centralized request logging, rate limiting, input validation improvements. Each gets its own branch.
- **UpdatePost business rules**: status auto-recalculates (SCHEDULED if `scheduledFor` is set, DRAFT if removed). At least one field must be provided. Content cannot be empty.
- **PostRepository now has 5 methods**: `save`, `findById`, `findByUserId`, `update`, `delete`. Any mock of `PostRepository` must include all 5.

---

## Session: 2026-03-17 (CI/CD Quality Gates & Agent Restrictions)

### Summary

The agent audited and rewrote the entire quality gate pipeline after PR #6 merged with failing CI. All Husky hooks, GitHub Actions CI, and documentation were updated to enforce code quality at every stage.

### Major Interactions & Decisions

- **Root Cause Analysis**:
  - PR #6 merged despite failing CI because: (1) pre-commit hook used `|| true` on all commands, making it useless, (2) pre-push only ran tests but not lint, (3) GitHub cannot block merge without branch protection (not available on free plan).

- **Husky Hooks Rewritten**:
  - `.husky/pre-commit`: Now uses strict `lint-staged` (no `|| true`). Commits are aborted if lint/format errors are found.
  - `.husky/pre-push`: Now runs 3 gates → branch protection, `npm run lint`, `npm run test` from `backend/`. Push is aborted if any gate fails.
  - `.husky/commit-msg`: Unchanged (already working correctly with commitlint).

- **GitHub Actions CI Upgraded** (`.github/workflows/pr-checks.yml`):
  - Node.js upgraded from 20 to 22 (current LTS, fixes deprecation warning).
  - Added `npm run format:check` step (read-only Prettier check).
  - Added concurrency control to cancel in-flight runs for same PR.
  - Added `--forceExit` to Jest for clean CI shutdown.

- **Agent Git Ban**:
  - `AGENTS.md` updated: agents are **strictly forbidden** from running **any** git commands (`git add`, `git commit`, `git push`, `git checkout`, `git merge`, `git rebase`, `git stash`, etc.) — even if the user asks. Agents may only modify file contents.
  - `docs/git-workflow.md` fully rewritten to document the defense-in-depth pipeline and agent restrictions.

- **Backend `package.json`**: Added `format:check` script (`prettier --check`) for CI use.

### Key Context for Future Agents

- **Defense-in-depth pipeline**: pre-commit (lint-staged) → commit-msg (commitlint) → pre-push (lint + test) → CI (format check + lint + test) → PR template checklist.
- **No GitHub branch protection**: CI is informational only. Husky hooks are the primary enforcement mechanism.
- **CRITICAL**: Agents must NEVER run ANY git commands. No `git add`, `git commit`, `git push`, `git checkout`, or any other git command. Agents may only modify file contents. The human developer handles all version control.
- The human developer must always create a feature branch before making changes. Never work directly on `develop` or `main`.

---

## Session: 2026-03-13 / 2026-03-14 (Phase 2 Pagination Implementation)

### Summary

The agent successfully implemented offset-based pagination (`page` and `limit`) for the `GET /api/v1/posts` endpoint as part of **Phase 2**.

### Major Interactions & Decisions

- **Security Hardening**:
  - Removed **ALL** environment variable fallbacks across the backend (`main.ts`, `AuthModule`, `JwtStrategy`, `PrismaService`).
  - Switched to `config.getOrThrow<T>()` to ensure the application fails immediately if critical configuration is missing.
  - Implemented a negative verification protocol: verified that unsetting `JWT_SECRET` or `DATABASE_URL` causes E2E tests to fail as expected.
- **Test Environment**:
  - Created `.env.test` for E2E tests.
  - Implemented `test/setup-e2e.ts` to load the test environment before the NestJS application bootstraps, ensuring zero reliance on production or dev fallbacks during testing.

### Key Context for Future Agents

- **Pagination Standard**: All future paginated endpoints should use `GetPostsQueryDto`'s pattern and return the `PaginationMeta` shape attached to the response payload.
- **E2E Tests**: Remember that `enableVersioning` must be called on the test NestApplication explicitly, because the test suite does not use `main.ts` for setup.
- **Local Dev Secret Match**: Keep JWT fallback secrets synchronized across the codebase to avoid silent 401 test issues.

---

## Session: 2026-03-07 (Phase 1 Completion & Fixes)

### Summary

The agent successfully completed Phase 1 requirements by fixing architectural boundaries, resolving linter issues, and wiring the NestJS backend according to project standards.

### Major Interactions & Decisions

- **User**: Noticed Phase 1 was incomplete and asked for a completion fix.
- **Agent Response**: Identified several missing pieces:
  - `core/` should be `common/`.
  - `main.ts` was missing global pipes, prefixing, and versioning.
  - `PrismaService` was outdated for Prisma 7.
  - `PostTarget` entity was documented but not in the Prisma schema.
  - Missing unit tests for posts use cases.
- **Decision**: Migrated `core` to `common`, updated `main.ts`, fixed `PrismaService`, added `PostTarget` to `schema.prisma`, and implemented its repository.

- **User**: Reported `␍` (CRLF) linter errors from Prettier.
- **Agent Response**: Identified the mismatch between Windows CRLF and Prettier's default LF.
- **Decision**: Updated `.prettierrc` with `endOfLine: lf`, created `.gitattributes` to enforce LF globally, and reformatted all files.

- **User**: Pointed out persistent `#problems_and_diagnostics` related to `PostTarget` in `PrismaPostTargetRepository`.
- **Agent Response**: Identified that the IDE's Prisma Client types were out of sync.
- **Decision**: Ran `npx prisma generate`, updated imports to use explicit `@prisma/client` types, and verified with `npx tsc --noEmit`.

- **User**: Requested a `CHANGELOG.md` and `AGENTS_LOG.md` to track history and AI decisions.
- **Decision**: Created both files and incorporated them into the project's documentation flow.

### Key Context for Future Agents

- **Phase 1** is now complete. The backend is wired with URI versioning (`v1`) and global prefix (`api`).
- **PostTarget** is now part of the Prisma schema and has a working repository implementation.
- **Line Endings** are enforced as **LF** via `.gitattributes` and `.prettierrc`.
- **Prisma 7** is used, requiring driver adapters in `PrismaService`.
- **Common** utilities are in `src/common/` (formerly `core/`).
