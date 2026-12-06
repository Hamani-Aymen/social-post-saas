# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- **SPS-81 Slice 1 / 1.1 (DB):** Prisma models `MetaAdAccount` / `PostBoost` / `PostBoostResolutionAudit` / `BoostIdempotencyKey` with `progressAt` in-flight clock; raw SQL migration with partial uniques, `occupies_slot` CHECKs, money CHECKs, composite audit free-proof FK, no-reoccupy + append-only audit triggers. Migration GRANTs `sps_runtime` only if role already exists (no password in migration). Integration suite `npm run test:integration:db` (`RUN_DB_INTEGRATION=1`; prefer `DATABASE_URL_TEST` with a `*test*` DB name). Currency length CHECK is shape-only. ADR-014: `ENDED` free requires `system_reconcile` audit; stale clock = `progressAt`. **Do not `prisma db push`.**
- **SPS-81 Package C / C1 (docs Step 0 → G3):** Seller-billed Meta Marketing boost of existing published Page posts (not C3 DZD proxy). [ADR-014](docs/adr/ADR-014-meta-marketing-seller-billed-boost.md) **Accepted** 2026-10-04; probe [`docs/ai/SPS-81-ov0-probe-evidence.md`](docs/ai/SPS-81-ov0-probe-evidence.md) (text/multi-photo/video ELIGIBLE); ledger [`docs/ai/SPS-81-ads-publicisation-verification.md`](docs/ai/SPS-81-ads-publicisation-verification.md). SCOPE sequencing **C→B→A**. Product `src/` unlocked; **`ADS_BOOST_CREATE_ENABLED` default false** until G7. Post-G3 amend: eligibility via **Page** token; Marketing via **User** ads token; absent `allowed_advertising_objectives` is neither pass nor fail. Impl plan: [`docs/ai/SPS-81-c1-implementation-plan.md`](docs/ai/SPS-81-c1-implementation-plan.md).
- **Auth session (disposition A):** Documented runtime **401 → force-logout** target ([SPS-77](https://hamaniaymen123.atlassian.net/browse/SPS-77)); access/refresh tokens deferred to [SPS-78](https://hamaniaymen123.atlassian.net/browse/SPS-78). See [`docs/features/auth.md`](docs/features/auth.md) § Session expiry / 401. No client code in this note — implement on SPS-77.
- **Integrations:** Track Disconnect Facebook Login (clear `FacebookAuth` + Graph revoke + cascade Pages) as [SPS-79](https://hamaniaymen123.atlassian.net/browse/SPS-79) — ticket/docs only; not implemented yet.
- **Video publish:** [SPS-80](https://hamaniaymen123.atlassian.net/browse/SPS-80) rewritten — reliable feed `post_id` (retry + Page fallback), move upload budgets to env, phase-specific Flutter UX (no “maybe published” primary copy).
- **SPS-76:** First-seller enrichment package — [ADR-013](docs/adr/ADR-013-inbox-realtime-websocket.md) inbox Socket.IO (`inbox.message.v1`, `AuthJwtVerifier`, `INBOX_REALTIME_ENABLED` → `realtime_disabled`), OAuth return deep link (`dellali://oauth/callback` HTML disposition A), `VIDEO_PUBLISH_DISABLED` typed publish code, Flutter `app_links` + video XOR create + realtime client + mark-read Architecture A + FR/AR/EN (D-DIGITS). Verification: [`docs/ai/SPS-76-first-seller-enrichment-verification.md`](docs/ai/SPS-76-first-seller-enrichment-verification.md).
- **SPS-42:** Auto Page `subscribed_apps` (`messages`) on Facebook Page connect — `FacebookPort.subscribePageMessages`, real/fake adapters, `ConnectPageUseCase` (reconcile read-only + P2002 reload-verify + sanitized `SAVE_ERROR`). Contract: [`docs/ai/SPS-42-w1-6-subscribed-apps-verification.md`](docs/ai/SPS-42-w1-6-subscribed-apps-verification.md). Ops: auto preferred; manual curl fallback.

### Changed

- **SPS-41 / Graph:** After video poll `ready`, `platformPostId` is Meta feed `post_id` (fail closed if missing — never Graph video id). `ftyp` detection accepts allowlisted compatible brands. Env: strict digit `APP_PORT`; canonical `VIDEO_PUBLISH_ENABLED`; `FACEBOOK_ADAPTER` trim/lowercase; dotenv preload **main.ts only**.
- **Tooling:** `npm run db:migrate:status|deploy|dev` in backend; README quickstart uses `db:migrate:deploy` (no auto-migrate on start).
- **Integrations / Graph (ADR-012):** Injectable `GraphHttpClient` owns one undici Agent (60s connect) for JSON/form + AbortSignal profile deadlines; July 22 multipart via named `july22-global-fetch` transport (Agent does not apply); photo-only connect retry within one outer deadline; `enableShutdownHooks` + 503 when draining; no `setGlobalDispatcher`. See [`docs/adr/ADR-012-meta-graph-http-client.md`](docs/adr/ADR-012-meta-graph-http-client.md) and [`docs/ai/postmortem-2026-08-graph-photo-324.md`](docs/ai/postmortem-2026-08-graph-photo-324.md). Scale-out: [SPS-68](https://hamaniaymen123.atlassian.net/browse/SPS-68).

### Fixed

- **SPS-81:** Formatted the DB invariant integration spec; `npm run verify:backend` passes (26 suites, 148 unit tests).
- **SPS-76 / G11:** Plan 00 disposition after PR #22 — Done kept SPS-76/50/48/46; reopened To Do SPS-47, SPS-49, SPS-77–80 (comments 10262–10271).
- **SPS-76 / G10:** [PR #22](https://github.com/Hamani-Aymen/social-post-saas/pull/22) merged to `develop` (`3cfd46b`); CI Backend + Frontend SUCCESS on `2331c58`. See verification ledger § gate position.
- **SPS-76 / CodeRabbit:** Gateway skips expiry timer if socket closed mid-handshake; OAuth in-flight queues one follow-up refetch (no 400 ms post-complete throttle drop); `videoPublish` non-timeout → `videoPublishFailed` (preserve unmatched badResponse messages); `suspendReconnect` disposes socket; connect requests coalesce via `_connectPending`; post editor tracks `_postIsVideo` for publish-retry copy; flatten video-picker `onPressed`; `AuthCubit.logout` no longer calls `getIt` (WS teardown via `SessionNotifier` → `bindSession`). Docs: SPS-76 realtime/OAuth marked implemented.
- **SPS-76 / G8 evidence:** Ledger reconciled (SPS-46-A/B + CREATE-XOR PASS cites; SPS-49-01 `NOT VERIFIED`; residual tracker keys; G9 PR draft). See [`docs/ai/SPS-76-first-seller-enrichment-verification.md`](docs/ai/SPS-76-first-seller-enrichment-verification.md) § G8.
- **SPS-76 / OAuth deep link:** go_router `errorBuilder` recovers only `dellali://…` → `/account` or `/login`; other unmatched routes keep a visible “Page not found” (not a blanket redirect). `OAuthDeepLinkService` remains SoT for refetch. Unit: `oauth_router_recovery_test.dart`.
- **SPS-76 / OAuth evidence (Batch 02):** Nest URI unit now asserts exact `buildDellaliOAuthCallbackUri` query strings; reserved-char encoding case labeled platform defense-in-depth (not production-builder input). `tmp/` gitignored for review dumps.
- **SPS-76 / inbox realtime (Batch 04):** Flutter listens for Nest `error` (`realtime_disabled` / `auth_failed`); Socket.IO auto-reconnect disabled so reconnect always re-reads JWT; session-generation guard blocks post-logout connect; disabled banner uses Close not Retry; manual reconnect scheduler matches ADR-013 backo2 timing (jitter 0.5, max 8, single pending Timer).
- **SPS-76 / mark-read (Batch 05):** `markRead` clears unread only (does not force `OPEN`); thread screen load generation guard + `reloadOpenThread` ownership-safe dispose.
- **SPS-76 / i18n (Batch 06):** Unread badge `Semantics` uses `unreadCount` ARB; `AppFailure` comment corrected; unit evidence for Western digits + EN/FR/AR ARB key parity.
- **SPS-76 / evidence (Batch 07):** Ledger G1 matrix row `NOT VERIFIED`; gate-position current snapshot; `WS-RESUME-SKIP` unit; Nest/Flutter reference docs aligned to repo folder names and `arb_parity_test`.
- **SPS-76 / Android toolchain:** Stay on Flutter **stable 3.47.1** LTS matrix (Gradle **8.14**, AGP **8.11.1**, KGP **2.2.20**). AGP 9 / `newDsl=true` / built-in Kotlin blocked until Flutter finishes [#180137](https://github.com/flutter/flutter/issues/180137) / [#181557](https://github.com/flutter/flutter/issues/181557) (expected around Flutter 3.50); do not use `android.newDsl=false` as a permanent “upgrade”.
- **SPS-76 / video failures (Batch 03):** Flutter `AppFailure` timeout mapping uses explicit `DioFailureContext` (video vs photo) instead of `/media`/`/publish` path heuristics; unreachable media-switch confirm branches removed (Clear media = sole switch path); Nest message mapping tests use independent literals; FR/AR realtime banner strings translated; clear-media confirm uses `clearMedia` label.
- **GraphHttpClient:** Drain timeout cleared/`unref` when in-flight requests settle before the drain window.
- **graphNetworkError:** Non-Error `cause` values (e.g. `'ECONNRESET'`) formatted via `String(cause)`.
- **Hygiene:** Removed accidental `backend/20260804_*` smoke media from the tree.
- **Integrations / Graph:** Photo upload restored to July 22 path — Node **global `fetch`** + FormData/Blob + form `access_token` (undici multipart caused Meta `#324 Requires upload file`).
- **Tooling:** Removed deprecated `compilerOptions.baseUrl` from `backend/tsconfig.json` (TS 6→7); bare `common/*` / `database/*` imports kept via `paths`, and `@prisma/client` remapped relative to the config file.
- **Integrations / Graph:** Nest publish network failures now include undici `error.cause` (e.g. `UND_ERR_CONNECT_TIMEOUT`) instead of opaque `fetch failed` (`graphNetworkError`).
- **Env / webhook / video / media (CodeRabbit):** `APP_PORT` validated as int 1–65535; dotenv preload before module graph so `APP_ENV` from `.env` gates DevSimulator; `FACEBOOK_APP_SECRET` required at boot when `FACEBOOK_ADAPTER=real` + runtime fail-closed HMAC; video Graph fetches abort via `withDeadline`; stricter MP4 `ftyp` + magic-bytes-first media routing (MIME hint only).

### Added

- **Env config:** Boot-time `EnvironmentVariables` validation (`backend/src/config/env.validation.ts`) + `ConfigModule.forRoot({ validate })`; injectable code uses `ConfigService` (see [`docs/reference/backend-nestjs.md`](docs/reference/backend-nestjs.md)).
- **SPS-41 / SPS-40**: Video publish architecture + implementation — [`docs/ai/SPS-41-w1-1-video-verification.md`](docs/ai/SPS-41-w1-1-video-verification.md) (single-instance local `uploads/`, Graph chunked Page Videos, `VIDEO_PROCESSING_TIMEOUT`, residual risks). Gate 11 AC tightened in [`DISCOVERY_CHECKLIST.md`](docs/product/DISCOVERY_CHECKLIST.md).
- **SPS-41**: `PostMediaType.VIDEO`; Nest video upload ≤25 MiB (MP4/MOV magic-byte); Page Videos chunked publish; kill switch `VIDEO_PUBLISH_ENABLED`; Flutter Dio overrides (media ≥60s, publish receive ≥100s, connect ≥30s).
- **SPS-28 / SPS-67**: Hosting options **full catalog** — [`docs/operational/prod-hosting-options.md`](docs/operational/prod-hosting-options.md) (DZ VPS, DigitalOcean, Oracle, PaaS, Firebase/serverless as Compromise/No, tunnels, home lab). Fit vs Compromise vs Poor; owner may trade code for free tier case-by-case.
- **SPS-28 / SPS-67**: Cross-station Wave 0 parking authority — [`docs/operational/wave-0-parking.md`](docs/operational/wave-0-parking.md). Prod compute deferred to [SPS-67](https://hamaniaymen123.atlassian.net/browse/SPS-67) (Oracle→Hetzner/Contabo→friend VPS when near prod); SPS-26/27/29 remain parked; SPS-28 branch merge closes META/docs work only.
- **SPS-25**: App Review screencast script (photo path) — [`docs/operational/app-review-screencast-script.md`](docs/operational/app-review-screencast-script.md) (login → connect → publish photo → DM → reply; Tester self-sufficient; permission timestamp map for SPS-29/27).
- **SPS-24**: Meta Standard vs Advanced Access documented; Business Verification **deferred** (Standard Access + App Testers) until first non-role seller; SPS-24 closed as documented deferral (no RC/NIF for now). See [`docs/operational/meta-api-operating-process.md`](docs/operational/meta-api-operating-process.md). Follow-up: [SPS-66](https://hamaniaymen123.atlassian.net/browse/SPS-66) data-deletion URL.
- **SPS-23**: Dellali Account → Legal links (Privacy Policy + Terms of Service) open GitHub Pages URLs; Meta Basic settings documented in [`docs/operational/meta-api-operating-process.md`](docs/operational/meta-api-operating-process.md).
- **SPS-17**: Tracked [`backend/.env.example`](backend/.env.example) (was on disk but gitignored by `backend/.gitignore` `.env.*`; now un-ignored via `!.env.example`). HMAC still **off until** `FACEBOOK_APP_SECRET` is set (ADR-010).
- **SPS-17**: Messenger webhook verify handshake returns **403** on bad verify token (`ForbiddenException`); controller unit tests.
- **SPS-17**: Verification doc [`docs/ai/SPS-17-v1-prototype-verification.md`](docs/ai/SPS-17-v1-prototype-verification.md).
- **SPS-17**: `npm run start:dev:tunnel` — starts Nest watch + static ngrok from `NGROK_DOMAIN` / `FACEBOOK_OAUTH_REDIRECT_URI` ([`backend/scripts/start-dev-with-tunnel.js`](backend/scripts/start-dev-with-tunnel.js); runbook + Meta process docs updated).

- **SPS-17**: Meta API operating process — [`docs/operational/meta-api-operating-process.md`](docs/operational/meta-api-operating-process.md) (community myths vs official docs; always-on local stack).
- **SPS-17**: Real Messenger webhook receive — `rawBody` + `X-Hub-Signature-256` (when `FACEBOOK_APP_SECRET` set), `ReceiveIncomingMessageUseCase` (always dedupe by `metaMessageId`), customer name via Graph profile.
- **SPS-17**: Facebook Login OAuth (backend-driven) — `FacebookAuth` model, `GET .../oauth/url` + `.../oauth/callback`, long-lived token wired into list/connect Pages; Dellali “Connect with Facebook” (`url_launcher`).
- **SPS-17**: Real reply polish — map Messenger 24h RESPONSE-window Graph errors to readable copy.
- **SPS-17**: Runbook [`docs/operational/messenger-oauth-runbook.md`](docs/operational/messenger-oauth-runbook.md) (ngrok static domain, webhook, page subscription, tester account).
- **SPS-17**: `RealFacebookAdapter` — Meta Graph `listAvailablePages` / `publishPost` / `sendMessage`; select via `FACEBOOK_ADAPTER=real` + Page env credentials (solo/dev).
- **Dellali polish:** Brand identity (logo, launcher icons, splash), design system (`app_colors` / `AppTheme` light+dark / spacing / `AppLayout` breakpoints), FR/AR/EN + RTL l10n, PII-safe structural HTTP logger, shared loading/error/empty widgets, Flutter CI job + color-literal / arb-parity gates, `tool/build_release.ps1` (`-IncludeSimulator` override), ADR-011.
- **SPS-17**: Backend v1 prototype — Prisma models `Page`, `PostMedia`, `Conversation`, `Message`, `PostTarget.pageId`; modules `integrations`, `media`, `conversations`; `PublishPostUseCase`; fake `FacebookPort` adapter; dev-only simulate-incoming endpoint.
- **SPS-17**: ADR-010 Facebook + Messenger integration (port/adapter, N-page negative scope, permission tracks, webhook contract).
- **SPS-17**: Flutter v1 prototype — Facebook Page connect (`integrations`), multi-photo post create/publish, Messenger inbox (list/thread/reply/archive), bottom nav shell (Posts / Inbox / Account).
- **SPS-17**: `packages/api_client` — `IntegrationsApi`, `MediaApi`, `ConversationsApi`; post media/targets DTOs; `publishPost`; multipart media upload.
- **SPS-17**: `image_picker` dependency for multi-photo selection in post editor.
- **SPS-9**: Backend OpenAPI export (`backend/openapi/openapi.json`, `npm run openapi:export`, Swagger UI at `/api/docs`).
- **SPS-9**: Hand-maintained `frontend/packages/api_client` typed Dio client (mirrors OpenAPI spec).
- **SPS-9**: ADR-009 Flutter migration — get_it DI, go_router, domain/use-cases, SessionNotifier cold-launch bootstrap.
- **SPS-9**: Verification doc [`docs/ai/SPS-9-v02-apk-demo-verification.md`](docs/ai/SPS-9-v02-apk-demo-verification.md).
- **SPS-9**: Backend E2E coverage for `GET /auth/me`, `GET /posts/:id`, `DELETE /posts/:id`.
- **SPS-9**: Flutter unit tests (auth use cases, post mapper) + LoginScreen widget test.
- **SPS-9**: Flutter tests for `LoginUseCase`, `SessionNotifier`, `AuthRepositoryImpl` session clear, and login → posts widget happy path.
- **SPS-9**: `CreatePostDto` RFC 3339 `scheduledFor` validation; hand-maintained `UpdatePostDto` omit/null/present PATCH bodies; Users OpenAPI `UserResponseDto` 200 schema.
- **ADR-009**: Flutter client stack (v1.0-ready) — get_it, go_router, required domain layer, OpenAPI client; supersedes ADR-005.
- [`docs/learning/flutter-architecture.md`](docs/learning/flutter-architecture.md) — Flutter layer model and migration notes.
- **SPS-8**: Flutter v0.2 Android shell in `frontend/` (Bloc, Dio, secure storage; ADR-005 prototype).
- ADR-004 (Flutter state management — Bloc/Cubit), ADR-005 (Flutter v0.2 client stack, now superseded).
- `backend/.env.example` for local dev (APP_PORT, DATABASE_URL, JWT_SECRET, JWT_ACCESS_EXPIRATION).

### Changed

- **SPS-41**: SCOPE / ADR-010 / FEATURE_CATALOG / PRODUCT_ROADMAP — video in v1.0 publish path (photos XOR one video). [`resilience.md`](docs/reference/resilience.md) Phase-2 exception for video budgets; [`ci-cd-architecture.md`](docs/operational/ci-cd-architecture.md) nginx `client_max_body_size 26m` + `proxy_read_timeout 120s` rationale.
- **SPS-17**: Prototype merge cleanup — webhook verify fails with HTTP 403 (was string body + 200); receive path always runs `metaMessageId` dedupe (removed redundant truthy guard); `DISCOVERY_CHECKLIST` / `FEATURE_CATALOG` aligned to present+receive.
- **SPS-17**: Pre-commit quality — create-post media path validation (`assertSafeExistingUploadPath`); post+media `$transaction` via `saveWithMedia`; publish claim (`publishing`|`published` only, failed allows retry); Meta-success local-save failures no longer mark target `failed`; reject ARCHIVED+markRead; `PublishPostResponseDto`; WebP magic RIFF+WEBP; inbox thread receives `customerName` via go_router `extra`.
- **SPS-17**: [`SCOPE.md`](docs/product/SCOPE.md) + [`PRODUCT_ROADMAP.md`](docs/product/PRODUCT_ROADMAP.md) — real adapter / OAuth / webhook / i18n marked; simulator gated by env/debug.
- **Dellali:** Android `applicationId`/`namespace` → `app.dellali.mobile` (**hard break** — uninstall prior `com.example.social_post_saas` installs); app label `Dellali`; cleartext via scoped `network_security_config.xml`; release R8 + optional `key.properties` signing.

- **SPS-17**: [`docs/features/integrations.md`](docs/features/integrations.md) rewritten for fake-adapter prototype + inbox endpoints.
- **SPS-9**: Flutter app migrated from ADR-005 (RepositoryProvider, Navigator 1.0) to ADR-009 stack.
- **SPS-9**: `docs/features/auth.md` — register returns user DTO only; session via chained login.
- [`frontend/README.md`](frontend/README.md) — APK build runbook and demo script link.
- [`docs/product/PRODUCT_ROADMAP.md`](docs/product/PRODUCT_ROADMAP.md) — OpenAPI + ADR-009 migration checked; APK demo pending manual verification.
- **ADR-005**: Status → Superseded by ADR-009 (one-line pointer only; body frozen).
- **ADR-004**: Light edit — Cubits call use cases; DI via get_it per ADR-009.
- [`docs/reference/frontend-flutter.md`](docs/reference/frontend-flutter.md) — ADR-009 stack, routes, SessionNotifier, OpenAPI pipeline.
- [`docs/ai/GOVERNANCE.md`](docs/ai/GOVERNANCE.md) — ADR supersede + light-edit rules; Gate B cites ADR-009.
- [`docs/reference/testing.md`](docs/reference/testing.md) — get_it test isolation for Flutter.
- [`docs/product/PRODUCT_ROADMAP.md`](docs/product/PRODUCT_ROADMAP.md) — OpenAPI required; ADR-009 migration milestones.
- [`docs/operational/jira-backlog-seed.md`](docs/operational/jira-backlog-seed.md) — ADR-009 and phased migration tickets.
- Flutter stack: **Riverpod → Bloc** per owner decision; docs-first via ADR-004/005.
- Product docs (`SCOPE`, `PRODUCT_ROADMAP`, `FEATURE_CATALOG`, `auth.md`) — Bloc / ADR-009 references.

### Changed

- `docs/operational/jira-integration.md` — Phase 2b Jira Automation rules (PR → In Review, merge → Done); clarified GitHub for Jira only links dev info.
- `.vscode/settings.json` — Start work branch template (`feature/SPS-XX-...` prefixes); Start work JQL limited to **To Do** tickets.
- Jira docs — agents must not transition seeded issues to In Progress; **Start work** owns To Do → In Progress.

### Added

- `.vscode/settings.json` — Atlassian extension JQL filters for project SPS (`atlascode.jira.jqlList`).
- Architecture gates: dependency-cruiser + madge, [`docs/architecture/`](docs/architecture/) graph and baseline.
- [`.vscode/extensions.json`](.vscode/extensions.json) — recommended GitHub PR, Atlassian, ESLint, Prettier extensions.
- Product discovery: [`docs/product/DISCOVERY_CHECKLIST.md`](docs/product/DISCOVERY_CHECKLIST.md), [`WORKSHOP_QUESTIONS.md`](docs/product/WORKSHOP_QUESTIONS.md) (Q bank paused; ask-when-blocked protocol).
- Product scope authority: [`docs/product/SCOPE.md`](docs/product/SCOPE.md) (no-assumption rule; v1.0 Facebook-only MVP).
- Product definition workshop: [`docs/product/PRODUCT_DEFINITION.md`](docs/product/PRODUCT_DEFINITION.md) (Algeria e-commerce vision, market, feasibility).
- Product documentation: [`docs/product/PRODUCT_ROADMAP.md`](docs/product/PRODUCT_ROADMAP.md), [`FEATURE_CATALOG.md`](docs/product/FEATURE_CATALOG.md), [`VERSIONING.md`](docs/product/VERSIONING.md).
- ADRs: ADR-001 (LinkedIn v1), ADR-002 (Result pattern), ADR-003 (hexagonal folders); [`docs/ai/GOVERNANCE.md`](docs/ai/GOVERNANCE.md).
- `integrations` module: LinkedIn OAuth (mock mode), `SocialAccount` model, sync `POST /posts/:id/publish`.
- Flutter Android app under `frontend/` (auth, posts CRUD, publish button).
- Phase 2: correlation ID middleware, request logging, in-memory auth rate limiting, `Post.status` index.
- `AppError` + typed domain errors; `unwrapResult()` in controllers.
- `backend/.env.example` with LinkedIn mock flags.
- Zero-issues automation: `assert-zero-known-violations.js`, `validate:all`, root `npm run verify:backend`; typecheck in gate chain.
- `.cursor/rules/commit-message.mdc` — commitlint format (Jira key auto-prefixed).

### Changed

- Zero-issues policy: pre-push and CI run `validate:all`; architecture baseline must stay `[]`.
- Husky pre-push and CI: single `validate:all` (format, lint, typecheck, arch, circular, tests).
- Madge: `--ts-config tsconfig.json --warning`; dependency-cruiser: `--no-ignore-known`.
- CI `pr-checks.yml`: architecture validation, mermaid graph artifact.
- Doc drift (SPS-19): `SPS-` prefix, README Facebook-only v1.0, coding-standards commit format.
- `lint-staged`: includes `backend/test/**/*.ts`.
- Root `package-lock.json` tracked for Husky/commitlint pinning.
- `AGENTS.md` §2 — agents may run read-only git (`status`, `diff`, `log`); mutating git commands remain forbidden.
- Product direction: Algeria e-commerce posting; v1.0 Facebook Page video only; Instagram/TikTok deferred; ADR-001 superseded.
- Neutralized LinkedIn-as-v1 assumptions across product, feature, reference, and learning docs.
- `AGENTS.md`, `CONTRIBUTING.md`, `GOVERNANCE.md` — `SCOPE.md` as scope authority.
- Renamed `presentation/` → `primary-adapters/`, `infrastructure/` → `secondary-adapters/` in auth, users, posts modules.
- `docs/README.md`, `README.md`, `CONTRIBUTING.md`, `AGENTS.md` — dual-track (learning + product) navigation.

### Fixed

- CI typecheck: `db:generate` / `postinstall` + explicit CI step before `validate:all` (Prisma client not generated on fresh `npm ci`).
- Pre-commit lint-staged: ESLint runs from `backend/` via `lint-staged.config.mjs` (root had no `eslint.config.*`).
- Architecture: `PostRepository` domain no longer imports `common/types/pagination.types`; known-violations baseline cleared.
- Root `package.json` restored to clean 40-line monorepo manifest: removed 250 transitive dependencies, corrected version to `0.1.0`, added all missing scripts (`prepare`, `commit`, `lint:backend`, `test:backend`, `build:backend`).
- `"prepare": "husky"` script added — Husky v9 now initializes automatically on `npm install`. All three hooks updated from deprecated v8 format to v9 format (removed `_/husky.sh` sourcing).
- `lint-staged` config moved from `backend/package.json` to root `package.json` with correct root-relative paths (`backend/src/**/*.ts`). The pre-commit hook now correctly finds and runs lint-staged.
- `commitlint.config.js`: replaced incompatible external `commitlint-plugin-jira-rules` plugin with an inline `header-format` rule and custom `headerPattern` parser preset. Fully compatible with `@commitlint/cli` v20.

### Changed

- Documentation system restructured to trio pattern (`learning/`, `reference/`, `roadmaps/`). All internal paths updated.
- 5 broken doc paths in `CONTRIBUTING.md` agent pre-flight section corrected.
- Prisma version corrected to v7 in `docs/roadmaps/database-roadmap.md`.
- Node.js version corrected to v22 in `docs/operational/ci-cd-architecture.md`.

---

## [0.1.0] - 2026-04-04

### Added

- FAANG-tier release management playbook (`docs/release-management.md`).
- Integrated Release Management playbook into `docs/git-workflow.md`.

- `UpdatePostUseCase` for updating post content and schedule (Phase 1 — full CRUD completion).
- `UpdatePostDto` with optional `content` and `scheduledFor` fields for partial updates.
- `PATCH /api/v1/posts/:id` endpoint in `PostsController`.
- Unit tests for `UpdatePostUseCase` (7 test cases covering all business rules).
- E2E tests for `PATCH /api/v1/posts/:id` (content update, schedule toggle, auth, not-found, empty body).
- `update()` method on `PostRepository` interface and `PrismaPostRepository`.
- Offset-based pagination (`page` and `limit`) for `GET /api/v1/posts` endpoint (Phase 2).
- `PaginationParams` and `PaginationMeta` common types.
- `GetPostsQueryDto` for strict pagination query validation.
- Composite B-tree index on `Post(userId, createdAt DESC)` to optimize paginated queries.
- `PostTarget` model to Prisma schema for multi-platform publishing support.
- `PostTargetRepository` and `PrismaPostTargetRepository` implementation.
- `AGENTS_LOG.md` to track AI assistant interactions and decisions.
- `.gitattributes` to enforce LF line endings globally.
- Health check e2e tests in `backend/test/health.e2e-spec.ts`.
- Unit tests for `FindPostById`, `FindPostsByUser`, and `DeletePost` use cases.

### Changed

- Removed all environment variable fallbacks in `main.ts`, `AuthModule`, `JwtStrategy`, and `PrismaService` (switched to `getOrThrow`).
- Configured E2E tests to use a dedicated `.env.test` file via `test/setup-e2e.ts`.
- Updated `JwtStrategy` to strictly require `JWT_SECRET` without fallback.
- Migrated `src/core` to `src/common` to align with NestJS conventions.
- Updated `PrismaService` to use Prisma 7 driver adapters and `ConfigService`.
- Configured global prefix `api` and URI versioning `v1` in `main.ts`.
- Updated `JwtStrategy` with a stronger dev fallback secret.
- Migrated ESLint to flat config (`eslint.config.mjs`) for ESLint v9 support.
- Updated `package.json` scripts to include `test/` directory in linting and formatting.

### Fixed

- CRLF vs LF line ending inconsistencies causing Prettier errors.
- Missing `PostTarget` exports in Prisma Client by regenerating the client.
- Implicit `any` types in `PrismaPostTargetRepository`.
- Broken imports after `core` to `common` migration.
