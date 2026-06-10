# Product Roadmap — API + Android App

> **Trio nav**: You are in `product/` (versioned deliverables).
> For **learning phase gates** (Redis, BullMQ, etc.) → [`roadmaps/learning-roadmap.md`](../roadmaps/learning-roadmap.md)
> For the full idea backlog → [`FEATURE_CATALOG.md`](./FEATURE_CATALOG.md)
> For semver rules → [`VERSIONING.md`](./VERSIONING.md)

This document is the **product track**: what we ship in each version so API and app stay balanced. The **learning track** still controls *when* advanced infrastructure (Redis queues, etc.) may be introduced.

---

## How to use this file

- `[ ]` — Not started
- `[/]` — In progress
- `[x]` — Completed
- **Rule**: No new user-facing API endpoint in a version without a matching App task in that version (except `/health` and internal tooling).

---

## Dual-track alignment

| Product version | Learning phase | Notes |
|-----------------|----------------|-------|
| v0.1 | Phase 1 complete | API-only baseline |
| v0.2 | Phase 2 (in progress) | API polish + Android shell; structural refactors |
| v1.0 | Phase 2 (allowed) | Sync publish to **one** platform (OAuth); **no** BullMQ scheduler |
| v1.1+ | Phase 3+ | Scheduled/async publish, Redis, multi-platform |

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

**Goal**: Installable Android demo (auth + posts CRUD); codebase ready for v1.0 integrations.

### API

- [x] Complete Phase 2 checklist ([`learning-roadmap.md`](../roadmaps/learning-roadmap.md)) *(2026-06-01)*
- [x] **Result pattern** — `AppError`, typed domain errors ([`ADR-002`](../adr/ADR-002-result-pattern.md))
- [x] **Hexagonal folder names** — `primary-adapters` / `secondary-adapters` ([`ADR-003`](../adr/ADR-003-hexagonal-folder-names.md))
- [ ] OpenAPI/Swagger (optional but recommended for Flutter contract)

### App (Android only)

- [x] Flutter project under `frontend/` (Riverpod, Dio, secure storage)
- [x] Screens: login/register → post list → create/edit post
- [x] JWT interceptor + error mapping
- [ ] Run `flutter create` / `flutter pub get` on your machine if platform folders missing

### Exit criteria

- [ ] APK demo: register/login, list/create/edit/delete posts
- [x] Backend unit tests pass after refactors
- [x] `CHANGELOG.md` and `AGENTS_LOG.md` updated

---

## v1.0 — First real deliverable

**Goal**: End-to-end **publish now** to **one** social platform from Android.

**Platform**: Decided in [`ADR-001`](../adr/ADR-001-v1-social-platform.md) (default recommendation: LinkedIn for B2B demo ergonomics; confirm before coding).

### API

- [x] `integrations/` module — OAuth connect/callback, token storage, disconnect
- [x] `PublishPostUseCase` — **synchronous** (mock LinkedIn when `LINKEDIN_USE_MOCK=true`)
- [x] Endpoints: `GET /integrations/connected`, `POST /integrations/linkedin/connect`, callback, `POST /posts/:id/publish`
- [x] Update `Post` + `PostTarget` status (`PUBLISHING` → `PUBLISHED` / `FAILED`)
- [x] Unit test for `PublishPostUseCase`
- [ ] E2e publish path

### App (Android)

- [x] Connect LinkedIn (URL from API; mock flow in dev)
- [x] Post editor: **Publish** button
- [x] Basic loading/error UX (SnackBars)

### Explicitly out of v1.0

- BullMQ / scheduled publish / recovery scanner (Phase 3 → v1.1)
- Second platform, iOS, Flutter web
- Billing, teams, analytics dashboard

### Exit criteria

- [x] Code path: login → create post → connect (mock) → publish → status in API response
- [x] ADR-001 LinkedIn + [`integrations.md`](../features/integrations.md)

---

## v1.1+ — Future product milestones (planned)

| Version | Theme | Depends on |
|---------|-------|------------|
| v1.1 | Schedule post for later (background worker) | Phase 3, [`background-jobs-roadmap.md`](../roadmaps/background-jobs-roadmap.md) |
| v1.2 | Second social platform | v1.0 patterns |
| v1.3 | Media attachments on posts | Storage decision |
| v2.0 | Teams/workspaces, billing | Product decision |

Details in [`FEATURE_CATALOG.md`](./FEATURE_CATALOG.md).

---

## Review in 5 minutes

| What to inspect | Why |
|-----------------|-----|
| [`PRODUCT_ROADMAP.md`](./PRODUCT_ROADMAP.md) (this file) | Current version focus |
| [`learning-roadmap.md`](../roadmaps/learning-roadmap.md) | Phase gates |
| `backend/src/modules/posts/` | Core domain |
| `frontend/lib/features/` | App progress (from v0.2) |
| [`ADR-001`](../adr/ADR-001-v1-social-platform.md) | v1 platform choice |
