# Feature Catalog — Ideas and Version Mapping

> Living backlog for product ideas. **MVP scope** → [`SCOPE.md`](./SCOPE.md).
> Implementation status for the **current sprint** → [`PRODUCT_ROADMAP.md`](./PRODUCT_ROADMAP.md).

Legend: **Must** (required for version) · **Should** · **Could** · **Won't** (explicitly out of scope)

---

## v0.1 — Baseline (documented)

| Feature                                    | Priority | Status | Notes            |
| ------------------------------------------ | -------- | ------ | ---------------- |
| User registration / login (JWT)            | Must     | Done   | API              |
| Post CRUD (draft / scheduled status in DB) | Must     | Done   | API              |
| Paginated post list                        | Must     | Done   | API              |
| Health check                               | Must     | Done   | API              |
| Flutter app                                | Won't    | —      | Deferred to v0.2 |

---

## v0.2 — Android shell

| Feature                            | Priority | Status      | Notes                                                                               |
| ---------------------------------- | -------- | ----------- | ----------------------------------------------------------------------------------- |
| Android app scaffold               | Must     | In progress | Bloc + feature folders ([ADR-004](../adr/ADR-004-flutter-state-management-bloc.md)) |
| Login / register screens           | Must     | In progress |                                                                                     |
| Post list / create / edit / delete | Must     | In progress | DRAFT only                                                                          |
| Secure token storage               | Must     | In progress |                                                                                     |
| Result + typed errors (API)        | Must     | Done        | ADR-002                                                                             |
| Hexagonal folder rename (API)      | Must     | Done        | ADR-003                                                                             |
| Rate limiting (auth routes)        | Should   | Done        | Phase 2                                                                             |
| Correlation ID logging             | Should   | Done        | Phase 2                                                                             |
| OpenAPI spec                       | Must     | Planned     | Required v0.2 — Flutter `api_client` codegen (ADR-009)                              |

---

## v1.0 — MVP wedge A (Facebook present + receive)

> Aligns with [`SCOPE.md`](./SCOPE.md) (owner 2026-07-20): Facebook Page publish + Messenger inbox. Status reflects SPS-17 prototype (friend-demo), not production Meta App Review.

| Feature                        | Priority      | Status        | Notes                                                                             |
| ------------------------------ | ------------- | ------------- | --------------------------------------------------------------------------------- |
| OAuth: Facebook Page           | Must          | In progress   | Backend-driven OAuth + Connect UI (ADR-010)                                       |
| Publish multi-photo (sync API) | Must          | In progress   | Photos XOR video on create/publish                                                |
| Messenger inbox receive/reply  | Must          | In progress   | Webhook + Flutter inbox                                                           |
| `PostTarget` status in UI      | Must          | In progress   | PUBLISHED / FAILED chips                                                          |
| Disconnect Facebook            | Should        | In progress   | Connect screen                                                                    |
| Publish video now (sync API)   | Must          | Done          | SPS-41; live photo+video smoke PASS 2026-08-08; `platformPostId` = feed `post_id` |
| OAuth: Instagram Business      | Won't in v1.0 | —             | v1.0.1                                                                            |
| OAuth: TikTok                  | Won't in v1.0 | —             | v1.0.2                                                                            |
| Multi-page UI switcher         | Won't in v1.0 | —             | Schema supports N; UI max 1                                                       |
| Unified inbox (IG/WA)          | Won't         | —             | v1.2 wedge B                                                                      |
| WhatsApp / Viber               | Won't         | —             | v1.2+                                                                             |
| Ad boosting proxy (DZD/USDT)   | Won't         | —             | **C3** — SPS-63 legal; not C1                                                             |
| Seller-billed Page post boost  | Should (Pkg C) | Docs Step 0   | **C1** — SPS-81 Package C (not v1.0 Won't list); ADR-014 Proposed; **types pending OV-0a** |
| AI features                    | Won't         | —             | Long-term                                                                         |
| LinkedIn                       | Won't         | —             | Wrong prior assumption                                                            |
| Idempotency on publish (Redis) | Could         | Won't in v1.0 | Phase 3 / v1.1                                                                    |
| Schedule for later             | Won't         | —             | v1.1 + Phase 3                                                                    |

---

## v1.1+

| Feature                                       | Priority | Version | Notes        |
| --------------------------------------------- | -------- | ------- | ------------ |
| Scheduled publish (BullMQ worker)             | Must     | v1.1    | Phase 3 gate |
| Pull-to-refresh / post filters                | Should   | v1.1    | App          |
| Push notification on publish result           | Could    | v1.1    |              |
| Unified inbox (FB, IG, WhatsApp comments/DMs) | Must     | v1.2    | Wedge B      |
| Media resize/transcode per platform           | Should   | v1.3    | Server-side  |
| Post templates                                | Could    | v1.x    |              |
| Multi-account per platform                    | Could    | v2      |              |

---

## v2+ ideas (value-add discussion)

Use this section to capture ideas without committing to a version. Move rows to a version when prioritized in [`SCOPE.md`](./SCOPE.md).

| Idea                                      | Value hypothesis                               | Complexity | Notes                                       |
| ----------------------------------------- | ---------------------------------------------- | ---------- | ------------------------------------------- |
| Colis + COD money dashboard               | Sellers lose track of colis/payments at volume | High       | Yalidine/ZR integration; owner Sétif pain   |
| Ad boosting proxy (DZD/USDT → Meta ads)   | High demand in Algeria                         | High       | **C3** — SPS-63 legal/ops; Volz-style bridge        |
| Seller-billed boost (Marketing API C1)    | Boost from Dellali without publicizer          | High       | **Package C** — SPS-81; seller Meta billing; ADR-014 |
| `ecommerce-store-api` integration         | Catalog + orders + delivery                    | High       | Sister repo at `c:\dev\ecommerce-store-api` |
| Teams / workspaces                        | B2B SaaS revenue                               | High       | Multi-tenant data model                     |
| AI caption / auto-reply                   | Differentiation                                | Medium     | Owner: not MVP                              |
| Analytics dashboard (impressions, clicks) | Retention                                      | High       | Platform APIs                               |
| Billing / subscription                    | Monetization                                   | High       | After validation                            |
| Flutter iOS                               | Market reach                                   | Medium     | After Android stable                        |
| Content calendar view                     | UX                                             | Medium     | App + API                                   |
| Compliance / audit log                    | Enterprise                                     | Medium     | phi-api audit patterns                      |

---

## Explicit Won't (learning plan)

These are **not** on the product roadmap unless the learning roadmap changes:

| Item                          | Reason                 |
| ----------------------------- | ---------------------- |
| Kubernetes / orchestration    | Out of learning plan   |
| Event sourcing                | Out of learning plan   |
| Microservices split           | Modular monolith first |
| Redis caching                 | Phase 3 gate           |
| Message brokers (Kafka, etc.) | Phase 4 awareness only |

---

## How to add an idea

1. Add a row under **v2+ ideas** with value and complexity.
2. If it affects MVP or a near-term version, **product owner** updates [`SCOPE.md`](./SCOPE.md) first.
3. Move row to a version table and update [`PRODUCT_ROADMAP.md`](./PRODUCT_ROADMAP.md).
4. Log architectural decisions in `AGENTS_LOG.md`.
