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

| Product version | Learning phase        | Notes                                                         |
| --------------- | --------------------- | ------------------------------------------------------------- |
| v0.1            | Phase 1 complete      | API-only baseline                                             |
| v0.2            | Phase 2 (in progress) | API polish + Android shell                                    |
| v1.0            | Phase 2 (allowed)     | **MVP wedge A:** sync publish video to **Facebook Page only** |
| v1.0.1          | Phase 2               | + Instagram                                                   |
| v1.0.2          | Phase 2               | + TikTok                                                      |
| v1.1+           | Phase 3+              | Scheduled publish, Redis; inbox wedge B                       |
| v2.0+           | Product decision      | Ads proxy, store integration, AI                              |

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

- [ ] APK demo: register/login, list/create/edit/delete posts _(APK `assembleRelease` builds; interactive §5 device demo still owner — [`SPS-9-v02-apk-demo-verification.md`](../ai/SPS-9-v02-apk-demo-verification.md))_
- [x] Backend unit tests pass after refactors
- [x] `CHANGELOG.md` and `AGENTS_LOG.md` updated

---

## v1.0 — MVP: Facebook video post (wedge A)

**Goal**: End-to-end **publish now** — one **video** to **Facebook Page** from Android.

**Scope authority:** [`SCOPE.md`](./SCOPE.md) · **Readiness:** [`DISCOVERY_CHECKLIST.md`](./DISCOVERY_CHECKLIST.md) Gate 11  
**Platform:** Facebook Page only (owner 2026-06-10)

> **Note:** Stashed LinkedIn spike superseded ([`ADR-001`](../adr/ADR-001-v1-social-platform.md)). Rewrite `integrations/` for Facebook on implementation branch. Instagram/TikTok → v1.0.1 / v1.0.2.

### API

- [ ] `integrations/` module — Facebook Page OAuth, token storage, disconnect
- [ ] `PublishPostUseCase` — **synchronous** publish to Facebook target
- [ ] Endpoints: `GET /integrations/connected`, `POST /integrations/facebook/connect`, callback, `POST /posts/:id/publish`
- [ ] Update `Post` + `PostTarget` status (`PUBLISHING` → `PUBLISHED` / `FAILED`)
- [ ] Unit tests for `PublishPostUseCase` (mocked Facebook adapter)
- [ ] E2e publish path (Facebook)

### App (Android)

- [ ] Connect Facebook Page (OAuth URL from API)
- [ ] Post editor: attach video + **Publish to Facebook**
- [ ] Publish status / error UX (SnackBars or status chip)

### Explicitly out of v1.0

- Unified inbox (WhatsApp, Viber, DMs) — wedge B
- Ad boosting / publicisation proxy — wedge C
- AI features
- `ecommerce-store-api` integration
- BullMQ / scheduled publish (Phase 3 → v1.1)
- Billing, teams, analytics dashboard
- LinkedIn (wrong prior assumption)

### Exit criteria

- [ ] Demo: login → create post with video → connect Facebook → publish → status in API
- [ ] [`SCOPE.md`](./SCOPE.md) success criteria met (engineering + optional seller validation)

---

## v1.1+ — Future product milestones (planned)

| Version | Theme                                                   | Depends on                                                                      |
| ------- | ------------------------------------------------------- | ------------------------------------------------------------------------------- |
| v1.1    | Schedule post for later (background worker)             | Phase 3, [`background-jobs-roadmap.md`](../roadmaps/background-jobs-roadmap.md) |
| v1.2    | Unified inbox (comments/DMs); WhatsApp/Viber            | Wedge B, platform APIs                                                          |
| v1.3    | Media format adaptation (resize/transcode per platform) | Storage + processing decision                                                   |
| v2.0    | Ad boosting proxy; `ecommerce-store-api` link; billing  | Product + legal review                                                          |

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
