# Product Scope

> **Product owner decides scope.** Agents and contributors MUST read this file before any product doc change or product-facing implementation plan.
>
> Companions: [`PRODUCT_DEFINITION.md`](./PRODUCT_DEFINITION.md) · [`DISCOVERY_CHECKLIST.md`](./DISCOVERY_CHECKLIST.md)

**Last updated:** 2026-06-10  
**Status:** MVP wedge **A (post only)** — **Facebook only** for v1.0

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

**Centralized posting for Algerian e-commerce sellers** — publish product content to social channels from one app instead of juggling native apps. **v1.0 starts with Facebook only.**

Long-term vision (multi-platform, inbox, ad boosting, AI, store integration) lives in [`PRODUCT_DEFINITION.md`](./PRODUCT_DEFINITION.md). **This file defines what ships first.**

---

## Target market

| Dimension | Value |
|-----------|-------|
| Geography | Algeria (primary) |
| Customer | E-commerce sellers (fashion, cosmetics, general goods) — solo or small team |
| Problem | Posting product content manually; later cross-posting across platforms |

---

## MVP wedge: A — Post only (tightened)

**v1.0 goal:** Seller connects **Facebook Page** → uploads **video and/or multiple photos** → publishes to their Page from the Android app → sees publish status.

Instagram and TikTok are **v1.0.1 / v1.0.2** — not v1.0. See platform phasing below.

### In scope (MVP / v1.0)

| Item | Notes |
|------|-------|
| User auth (register, login, JWT) | Reuse existing API + Android shell |
| Post draft with **video** and/or **multiple photos** | Facebook Page post + photo upload APIs |
| Facebook Page OAuth connect / disconnect | Meta Graph API; UI **French + Arabic + English** |
| Post types parity with Facebook | Video + multi-photo minimum; text/link — see workshop Q22–Q25 |
| Synchronous **publish now** | No BullMQ scheduler (Phase 3 gate) |
| One `PostTarget` for Facebook | Status: pending → publishing → published / failed |
| Android app: connect Facebook + publish + status UX | Bloc + Dio patterns from v0.2 ([ADR-004](../adr/ADR-004-flutter-state-management-bloc.md)) |
| Meta Graph API — Page video post | Permissions TBD in ADR-004 |

### Out of scope (v1.0)

| Item | Deferred to |
|------|-------------|
| Instagram, TikTok | v1.0.1 / v1.0.2 |
| Messenger + comments in same app (Facebook-level hub) | v1.0.1+ — owner aspiration; not v1.0 |
| WhatsApp, Viber messaging | v1.2+ |
| Ad boosting / publicisation proxy (DZD → Meta ads) | v2+ wedge C |
| AI auto-reply, order extraction | Long-term vision |
| Colis tracking + COD money dashboard | v2+ (owner pain: lost colis / forgotten payments) |
| Mini-store / catalog / delivery | `ecommerce-store-api` — v2+ |
| Scheduled publish, BullMQ workers | v1.1 + Phase 3 |
| Billing, teams, analytics dashboard | v2+ |
| iOS, Flutter web | After Android MVP stable |
| LinkedIn | Wrong prior assumption — not this product |

### Explicit won't (v1.0)

- AI features
- Redis / BullMQ in publish path
- Multi-platform publish in single v1.0 release
- Assuming legal company or USDT payment rails for launch
- Reusing stashed LinkedIn code (discard on rewrite)

---

## Platform phasing (owner 2026-06-10)

| Version | Platform | Notes |
|---------|----------|-------|
| **v1.0** | **Facebook Page** | MVP — OAuth + video + multi-photo publish |
| v1.0.1 | Instagram | Same Meta developer app family |
| v1.0.2 | TikTok | Separate API |
| v1.2+ | WhatsApp, Viber | Messaging APIs |
| — | LinkedIn | Not planned |

No platform moves into v1.0 without updating this table.

---

## Sister repo (future, not MVP)

| Repo | Path | Relationship |
|------|------|--------------|
| `ecommerce-store-api` | `c:\dev\ecommerce-store-api` | Catalog, checkout, delivery — **out of MVP** |

---

## Success criteria (v1.0)

1. **Engineering:** login → attach video → connect Facebook Page → publish → status in API response.
2. **Product validation (TBD numbers):** owner to define in [`DISCOVERY_CHECKLIST.md`](./DISCOVERY_CHECKLIST.md) after seller interviews — e.g. N sellers × M posts/week.

---

## Relationship to learning roadmap

| Product need | Earliest learning phase |
|--------------|-------------------------|
| Sync publish (OAuth + HTTP adapter) | Phase 2 — allowed |
| Scheduled / async publish | Phase 3 |
| Redis idempotency on publish | Phase 3 |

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
