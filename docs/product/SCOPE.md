# Product Scope

> **Product owner decides scope.** Agents and contributors MUST read this file before any product doc change or product-facing implementation plan.
>
> Companions: [`PRODUCT_DEFINITION.md`](./PRODUCT_DEFINITION.md) · [`DISCOVERY_CHECKLIST.md`](./DISCOVERY_CHECKLIST.md)

**Last updated:** 2026-08-08  
**Status:** MVP wedge **present + receive** — **Facebook Page + Messenger** for v1.0 (owner 2026-07-20; video XOR photos re-confirmed owner Step 0 / SPS-41 2026-08-04)

---

## Agent and contributor rule — NO ASSUMPTIONS

From **2026-06-10** onward:

1. Product scope, MVP features, platforms, pricing, and legal posture are defined **only** by the product owner in this file and [`PRODUCT_DEFINITION.md`](./PRODUCT_DEFINITION.md).
2. Agents MUST NOT add, check off, or imply product commitments in roadmaps, ADRs, or feature docs without an explicit owner decision recorded here.
3. Technical learning docs may use generic examples; they MUST NOT name an MVP platform or feature unless this file says so.
4. When uncertain, stop and ask — do not fill gaps with defaults (e.g. LinkedIn, Instagram in v1.0, BullMQ in MVP, AI in v1).
5. **Before code:** ask owner **only when blocked** (1–2 questions). Full Q bank in [`WORKSHOP_QUESTIONS.md`](./WORKSHOP_QUESTIONS.md) is **paused** — owner answers over time, not upfront.

---

## Product in one sentence

**Centralized control for Algerian e-commerce sellers** — publish product content and handle customer Messenger conversations from one app instead of juggling native apps. **v1.0 starts with Facebook Page + Messenger.**

Long-term vision (multi-platform messaging, ad boosting, AI, store integration) lives in [`PRODUCT_DEFINITION.md`](./PRODUCT_DEFINITION.md). **This file defines what ships first.**

**Inspiration (north star):** Bumpa / Catlog (present + receive); POSTFOX (multi-page publish UX for v1.0.1). Design decisions: [`ADR-010`](../adr/ADR-010-facebook-messenger-integration.md).

---

## Target market

| Dimension | Value                                                                       |
| --------- | --------------------------------------------------------------------------- |
| Geography | Algeria (primary)                                                           |
| Customer  | E-commerce sellers (fashion, cosmetics, general goods) — solo or small team |
| Problem   | Switching apps to post and reply to customers across Pages                  |

---

## MVP wedge: present + receive (owner 2026-07-20)

**v1.0 goal:** Seller connects a **Facebook Page** → publishes **multiple photos OR a single video** product posts → **receives customer Messenger messages** → **replies from the app** → sees publish status and conversation state.

Instagram / WhatsApp / TikTok are **v1.0.1 / v1.0.2** — not v1.0. See platform phasing below.

### Multi-page architecture (owner 2026-07-20)

| Layer              | v1.0 behavior                                                                                                |
| ------------------ | ------------------------------------------------------------------------------------------------------------ |
| Schema / API       | Support **N** Pages (`User → Page[]`); `GET /integrations/pages` returns an array; publish requires `pageId` |
| UI / business rule | Exactly **1** connected Page                                                                                 |
| Connect UX         | Auto-select if one available Page; picker if 2+                                                              |
| ADR                | [`ADR-010`](../adr/ADR-010-facebook-messenger-integration.md)                                                |

### In scope (MVP / v1.0)

| Item                                                  | Notes                                                                                                                                                                       |
| ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| User auth (register, login, JWT)                      | Existing API + Android                                                                                                                                                      |
| Post draft with **multiple photos OR a single video** | Media upload + `PostMedia` (`PHOTO` \| `VIDEO`); XOR on create/publish ([SPS-41](https://hamaniaymen123.atlassian.net/browse/SPS-41))                                       |
| Facebook Page connect / disconnect                    | Fake or real Graph via `FACEBOOK_ADAPTER` ([ADR-010](../adr/ADR-010-facebook-messenger-integration.md)); App Review for non-role users                                      |
| Synchronous **publish now**                           | No BullMQ (Phase 3 gate)                                                                                                                                                    |
| `PostTarget` with `pageId`                            | pending → publishing → published / failed                                                                                                                                   |
| Messenger inbox                                       | Conversation list, thread, reply, seller-triggered archive (NEW/OPEN/ARCHIVED)                                                                                              |
| Android: connect + publish + inbox                    | Bloc + Dio ([ADR-004](../adr/ADR-004-flutter-state-management-bloc.md), [ADR-009](../adr/ADR-009-flutter-client-stack-v1-ready.md))                                         |
| FR / AR / EN UI                                       | v1.0 product commitment; scaffolding **shipped** ([ADR-011](../adr/ADR-011-dellali-branding-design-system-i18n.md))                                                         |
| Dev message simulator                                 | Backend registered only when `APP_ENV=development`; Flutter button when **debug build or `SIMULATOR_ENABLED` dart-define** ([frontend/README.md](../../frontend/README.md)) |

### Out of scope (v1.0)

| Item                                               | Deferred to                               |
| -------------------------------------------------- | ----------------------------------------- |
| Multi-page switcher UI                             | v1.0.1 (schema already supports N)        |
| Instagram, TikTok                                  | v1.0.1 / v1.0.2                           |
| WhatsApp Business                                  | v1.0.1+                                   |
| Full order-state machine on conversations          | Later — keep NEW/OPEN/ARCHIVED            |
| Ad boosting / publicisation proxy (DZD → Meta ads) | v2+                                       |
| AI auto-reply, order extraction                    | Long-term vision                          |
| Colis tracking + COD money dashboard               | v2+                                       |
| Mini-store / catalog / delivery                    | Separate catalog API idea — v2+           |
| Scheduled publish, BullMQ workers                  | v1.1 + Phase 3                            |
| Billing, teams, analytics dashboard                | v2+                                       |
| iOS, Flutter web                                   | After Android MVP stable                  |
| LinkedIn                                           | Wrong prior assumption — not this product |

### Explicit won't (v1.0)

- AI features
- Redis / BullMQ in publish or inbox path
- Real Meta production traffic without App Review / Business Verification
- Assuming legal company or USDT payment rails for launch
- Reusing stashed LinkedIn code (discard on rewrite)

---

## Platform phasing (owner 2026-06-10)

| Version  | Platform                      | Notes                                      |
| -------- | ----------------------------- | ------------------------------------------ |
| **v1.0** | **Facebook Page + Messenger** | Publish + inbox; N-page schema / 1-page UI |
| v1.0.1   | Instagram (+ multi-page UI)   | Same Meta family; messaging pattern reuse  |
| v1.0.2   | TikTok                        | Separate API                               |
| v1.0.1+  | WhatsApp Business             | Same Messenger Platform pattern            |
| —        | LinkedIn                      | Not planned                                |

No platform moves into v1.0 without updating this table.

---

## Engineering reference (not a product dependency)

Hexagonal / DDD Nest patterns are studied from the public [ecommerce-store-api](https://github.com/raouf-b-dev/ecommerce-store-api) repository. That project is **not** packaged into this app and is **not** an integration partner for MVP. A future catalog/checkout product idea remains **out of MVP** (see out-of-scope table above).

---

## Success criteria (v1.0)

1. **Engineering:** login → connect Facebook Page → create multi-photo **OR single-video** post → publish → receive simulated message → reply from inbox → statuses visible.
2. **Product validation (TBD numbers):** owner to define in [`DISCOVERY_CHECKLIST.md`](./DISCOVERY_CHECKLIST.md) — e.g. N sellers × M posts/week.

---

## Relationship to learning roadmap

| Product need                        | Earliest learning phase |
| ----------------------------------- | ----------------------- |
| Sync publish (OAuth + HTTP adapter) | Phase 2 — allowed       |
| Scheduled / async publish           | Phase 3                 |
| Redis idempotency on publish        | Phase 3                 |

See [`roadmaps/learning-roadmap.md`](../roadmaps/learning-roadmap.md).

---

## Revenue (owner notes — not implemented in MVP)

- Launch may be **free** to gain traction.
- Monetization model **TBD** — see Gate 4 in [`DISCOVERY_CHECKLIST.md`](./DISCOVERY_CHECKLIST.md).
- Docs MUST NOT assume pricing until owner documents here.

---

## Doc hierarchy

```
DISCOVERY_CHECKLIST.md   ← before-code gates (what's missing)
SCOPE.md (this file)     ← hard rules + MVP in/out
PRODUCT_DEFINITION.md    ← vision, market, competitors
PRODUCT_ROADMAP.md       ← version checklists
FEATURE_CATALOG.md       ← backlog mapping
```

When docs conflict, **SCOPE.md** wins for scope; **DISCOVERY_CHECKLIST.md** wins for readiness-to-build.
