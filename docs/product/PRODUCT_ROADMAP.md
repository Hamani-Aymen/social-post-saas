# Product Roadmap — API + Android App

> **Trio nav**: You are in `product/` (versioned deliverables).
> **Scope authority** → [`SCOPE.md`](./SCOPE.md) (read first — no assumptions)
> Product vision → [`PRODUCT_DEFINITION.md`](./PRODUCT_DEFINITION.md)
> Learning phase gates → [`roadmaps/learning-roadmap.md`](../roadmaps/learning-roadmap.md)
> Feature backlog → [`FEATURE_CATALOG.md`](./FEATURE_CATALOG.md)
> Semver → [`VERSIONING.md`](./VERSIONING.md)

This document is the **product track**: what we ship in each version so API and app stay balanced. The **learning track** controls _when_ advanced infrastructure (Redis queues, etc.) may be introduced.

---

## How to use this file

- `[ ]` — Not started
- `[/]` — In progress
- `[x]` — Completed
- **Rule**: No new user-facing API endpoint in a version without a matching App task in that version (except `/health` and internal tooling).
- **Rule**: Checklists reflect **product owner scope** in [`SCOPE.md`](./SCOPE.md). Agents must not check items without owner approval.

---

## Dual-track alignment

| Product version | Learning phase        | Notes                                                          |
| --------------- | --------------------- | -------------------------------------------------------------- |
| v0.1            | Phase 1 complete      | API-only baseline                                              |
| v0.2            | Phase 2 (in progress) | API polish + Android shell                                     |
| v1.0            | Phase 2 (allowed)     | **Present + receive:** Facebook Page publish + Messenger inbox |
| v1.0.1          | Phase 2               | + Instagram; multi-page switcher UI                            |
| v1.0.2          | Phase 2               | + TikTok                                                       |
| v1.1+           | Phase 3+              | Scheduled publish, Redis                                       |
| v2.0+           | Product decision      | Ads proxy, store integration, AI                               |

---

## v0.1 — Current baseline (API only)

**Goal**: Document what exists today; honest about missing app.

### API

- [x] `UsersModule` — create user, get by ID
- [x] `AuthModule` — register, login, JWT, `GET /auth/me`
- [x] `PostsModule` — full CRUD, JWT-protected
- [x] Offset pagination on `GET /posts`
- [x] `PostTarget` schema (DB only; no publish flow)
- [x] Global exception filter, health check
- [x] Prisma + PostgreSQL

### App (Android)

- [ ] Not started — see v0.2

### Exit criteria

- [x] Docs describe reality ([`FEATURE_CATALOG.md`](./FEATURE_CATALOG.md), this file)
- [ ] Tag `v0.1.0` when ready (human decision)

---

## v0.2 — API polish + Android shell

**Goal**: Installable Android demo (auth + posts CRUD); codebase ready for v1.0 Meta/TikTok integrations.

### API

- [x] Complete Phase 2 checklist ([`learning-roadmap.md`](../roadmaps/learning-roadmap.md)) _(2026-06-01)_
- [x] **Result pattern** — `AppError`, typed domain errors ([`ADR-002`](../adr/ADR-002-result-pattern.md))
- [x] **Hexagonal folder names** — `primary-adapters` / `secondary-adapters` ([`ADR-003`](../adr/ADR-003-hexagonal-folder-names.md))
- [x] OpenAPI/Swagger — **required** for Flutter contract (`backend/openapi/openapi.json`; see ADR-009) _(2026-07-11, SPS-9)_
- [x] Stack migration to ADR-009 (phased: auth pilot → posts; after SPS-8 merge) _(2026-07-11, SPS-9)_

### App (Android only)

- [x] Flutter project under `frontend/` (SPS-8 prototype — ADR-005 patterns; migrate per [ADR-009](../adr/ADR-009-flutter-client-stack-v1-ready.md))
- [x] Screens: login/register → post list → create/edit post
- [x] JWT interceptor + error mapping
- [x] Run `flutter create` / `flutter pub get` on your machine if platform folders missing _(2026-06-20, SPS-8)_

### Exit criteria

- [x] APK demo: register/login, list/create/edit/delete posts _(SPS-9 merged; device demo 2026-07-19)_
- [x] Backend unit tests pass after refactors
- [x] `CHANGELOG.md` and `AGENTS_LOG.md` updated

---

## v1.0 — MVP: Facebook present + receive (SPS-17 prototype)

**Goal**: End-to-end **publish now** (multiple photos or a single video) **and** Messenger inbox (receive + reply) from Android.

**Scope authority:** [`SCOPE.md`](./SCOPE.md) · **ADR:** [`ADR-010`](../adr/ADR-010-facebook-messenger-integration.md)  
**Platform:** Facebook Page + Messenger (owner 2026-07-20) · `FACEBOOK_ADAPTER=fake|real`; App Review still required for non-role users

> Stashed LinkedIn spike discarded. Real Graph adapter swaps behind `FacebookPort`. Instagram/WhatsApp/TikTok → v1.0.1+.

### API

- [x] `integrations/` — Page connect/select/list/disconnect + Facebook OAuth (`FACEBOOK_ADAPTER=fake|real`)
- [x] `PublishPostUseCase` — sync publish with explicit `pageId` + `PostTarget`
- [x] `media/` — multipart photo upload + static `/uploads`
- [x] `conversations/` — list, messages, reply, archive; signed webhook receive; dedupe; dev simulate endpoint
- [x] Schema: `Page`, `PostMedia`, `Conversation`, `Message`, `PostTarget.pageId`, `FacebookAuth`
- [x] Real Facebook Graph adapter + OAuth callback (backend-driven browser Login)
- [ ] Meta App Review / Business Verification (human, long pole) — **BV deferred** while on Standard Access + Testers ([SPS-24](https://hamaniaymen123.atlassian.net/browse/SPS-24)); required before Advanced Access for non-role users
- [x] Video publish path ([SPS-41](https://hamaniaymen123.atlassian.net/browse/SPS-41) — Graph chunked Page Videos; verification [`docs/ai/SPS-41-w1-1-video-verification.md`](../ai/SPS-41-w1-1-video-verification.md))

### App (Android)

- [x] Connect Page (OAuth + list; auto-select if 1; picker if 2+; v1 max 1 connected)
- [x] Post editor: multiple photos or a single video + publish + status chips
- [x] Inbox: list, thread, reply, archive; simulate when debug or `SIMULATOR_ENABLED`
- [x] Bottom nav: Posts / Inbox / Account
- [x] FR / AR / EN i18n scaffolding ([ADR-011](../adr/ADR-011-dellali-branding-design-system-i18n.md))
- [x] Real Meta OAuth (browser handoff; not native deep-link SDK)

### Explicitly out of v1.0

- Multi-page switcher UI (schema ready; UI Package A / v1.0.1)
- Ad boosting / **publicisation proxy** (C3 / SPS-63 — not C1)
- AI features / order-state machine
- `ecommerce-store-api` integration
- BullMQ / scheduled publish (Phase 3 → v1.1)
- Billing, teams, analytics dashboard
- LinkedIn

### Exit criteria

- [x] Demo: login → connect Page → multiple photos or a single video → publish → real Messenger receive → reply _(owner-verified 2026-07-22; video live smoke 2026-08-08; simulate remains for offline)_
- [ ] [`SCOPE.md`](./SCOPE.md) success criteria met (friend/App Review path still open)

### Package C — C1 seller-billed boost ([SPS-81](https://hamaniaymen123.atlassian.net/browse/SPS-81))

**Goal:** Boost an existing published Facebook Page post via Marketing API; seller’s Meta ad account billed.

- [x] SCOPE / ADR-014 / OV-0a probe (docs Step 0)
- [x] ADR-014 Accepted (G3) — 2026-10-04
- [ ] Backend MetaMarketingPort + boost APIs (`ADS_BOOST_CREATE_ENABLED` default false)
- [ ] Flutter list/history Boost CTA + confirm sheet
- [ ] G7a creative mapping + G7b smoke; enable create only on G7 PASS

**Out of Package C:** C2 DZD display; C3 proxy; Packages B/A; BullMQ.

ADR: [`ADR-014`](../adr/ADR-014-meta-marketing-seller-billed-boost.md) · Ledger: [`SPS-81-ads-publicisation-verification.md`](../ai/SPS-81-ads-publicisation-verification.md)

---

## v1.1+ — Future product milestones (planned)

| Version | Theme                                                   | Depends on                                                                      |
| ------- | ------------------------------------------------------- | ------------------------------------------------------------------------------- |
| v1.1    | Schedule post for later (background worker)             | Phase 3, [`background-jobs-roadmap.md`](../roadmaps/background-jobs-roadmap.md) |
| v1.2    | Expanded messaging channels; richer conversation tags   | WhatsApp / IG DM patterns from ADR-010                                          |
| v1.3    | Media format adaptation (resize/transcode per platform) | Storage + processing decision                                                   |
| C3 / v2.0 | Publicisation proxy; `ecommerce-store-api`; billing   | SPS-63 legal + product review                                                   |

Details in [`FEATURE_CATALOG.md`](./FEATURE_CATALOG.md).

---

## Review in 5 minutes

| What to inspect                                          | Why                              |
| -------------------------------------------------------- | -------------------------------- |
| [`SCOPE.md`](./SCOPE.md)                                 | MVP in/out — **source of truth** |
| [`PRODUCT_DEFINITION.md`](./PRODUCT_DEFINITION.md)       | Vision and market                |
| [`PRODUCT_ROADMAP.md`](./PRODUCT_ROADMAP.md) (this file) | Version checklists               |
| [`learning-roadmap.md`](../roadmaps/learning-roadmap.md) | Phase gates                      |
| `backend/src/modules/posts/`                             | Core domain                      |
| `frontend/lib/features/`                                 | App progress (from v0.2)         |
