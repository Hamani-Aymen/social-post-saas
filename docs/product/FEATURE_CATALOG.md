# Feature Catalog — Ideas and Version Mapping

> Living backlog for product ideas. Update when you add or deprioritize features.
> Implementation status for the **current sprint** → [`PRODUCT_ROADMAP.md`](./PRODUCT_ROADMAP.md).

Legend: **Must** (required for version) · **Should** · **Could** · **Won't** (explicitly out of scope)

---

## v0.1 — Baseline (documented)

| Feature | Priority | Status | Notes |
|---------|----------|--------|-------|
| User registration / login (JWT) | Must | Done | API |
| Post CRUD (draft / scheduled status in DB) | Must | Done | API |
| Paginated post list | Must | Done | API |
| Health check | Must | Done | API |
| Flutter app | Won't | — | Deferred to v0.2 |

---

## v0.2 — Android shell

| Feature | Priority | Status | Notes |
|---------|----------|--------|-------|
| Android app scaffold | Must | Planned | Riverpod + feature folders |
| Login / register screens | Must | Planned | |
| Post list / create / edit / delete | Must | Planned | DRAFT only |
| Secure token storage | Must | Planned | |
| Result + typed errors (API) | Must | Planned | ADR-002 |
| Hexagonal folder rename (API) | Must | Planned | ADR-003 |
| Rate limiting (auth routes) | Should | Planned | Phase 2 |
| Correlation ID logging | Should | Planned | Phase 2 |
| OpenAPI spec | Could | Planned | Helps Flutter |

---

## v1.0 — First shippable demo

| Feature | Priority | Status | Notes |
|---------|----------|--------|-------|
| Connect one social account (OAuth) | Must | Planned | ADR-001 |
| Publish now (sync API) | Must | Planned | Not BullMQ |
| PostTarget status in UI | Must | Planned | PUBLISHED / FAILED |
| Disconnect account | Should | Planned | |
| Idempotency on publish (Redis) | Could | Won't in v1.0 | Phase 3 / v1.1 |
| Schedule for later | Won't | — | v1.1 + Phase 3 |

---

## v1.1+

| Feature | Priority | Version | Notes |
|---------|----------|---------|-------|
| Scheduled publish (BullMQ worker) | Must | v1.1 | Phase 3 gate |
| Pull-to-refresh / post filters | Should | v1.1 | App |
| Push notification on publish result | Could | v1.1 | |
| Second platform (OAuth) | Should | v1.2 | Reuse adapter pattern |
| Image / video attachments | Could | v1.3 | S3 or similar |
| Post templates | Could | v1.x | |
| Multi-account per platform | Could | v2 | |

---

## v2+ ideas (value-add discussion)

Use this section to capture ideas without committing to a version. Move rows to a version when prioritized.

| Idea | Value hypothesis | Complexity | Notes |
|------|------------------|------------|-------|
| Teams / workspaces | B2B SaaS revenue | High | Multi-tenant data model |
| Role-based access (editor vs admin) | Enterprise sales | Medium | Extend auth module |
| Analytics dashboard (impressions, clicks) | Retention | High | Platform APIs + warehousing |
| AI caption suggestions | Differentiation | Medium | External LLM API |
| Approval workflow (draft → review → publish) | Enterprise | High | State machine |
| Billing / Stripe plans | Monetization | High | New bounded context |
| Flutter iOS | Market reach | Medium | After Android stable |
| Flutter web | Desktop users | Medium | |
| LinkedIn + X + Facebook | Coverage | High per platform | One at a time |
| Content calendar view | UX | Medium | App + API |
| Hashtag / mention helpers | UX | Low | |
| Compliance / audit log | Enterprise | Medium | phi-api audit patterns |
| Webhook for publish events | Integrations | Medium | Phase 4 awareness |

---

## Explicit Won't (learning plan)

These are **not** on the product roadmap unless the learning roadmap changes:

| Item | Reason |
|------|--------|
| Kubernetes / orchestration | Out of learning plan |
| Event sourcing | Out of learning plan |
| Microservices split | Modular monolith first |
| Redis caching | Phase 3 gate |
| Message brokers (Kafka, etc.) | Phase 4 awareness only |

---

## How to add an idea

1. Add a row under **v2+ ideas** with value and complexity.
2. If it affects a near-term version, open a discussion and move to **v1.x** table.
3. Update [`PRODUCT_ROADMAP.md`](./PRODUCT_ROADMAP.md) when the idea becomes a committed deliverable.
4. Log agent/human decision in `AGENTS_LOG.md` if architectural.
