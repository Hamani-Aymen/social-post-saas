# Product Definition — Algeria Social-Commerce Hub

> Living document from the product definition workshop (2026-06-10).
> **MVP scope** → [`SCOPE.md`](./SCOPE.md) · **Before-code gates** → [`DISCOVERY_CHECKLIST.md`](./DISCOVERY_CHECKLIST.md)

---

## 1. Problem statement

Algerian e-commerce merchants sell through **Facebook, Instagram, WhatsApp, Viber, and TikTok**. They lose hours every week because:

1. **Cross-posting** — the same product must be posted manually on each platform; formats differ (single image vs carousel vs Reels/video).
2. **Fragmented inbox** — comments and buyer DMs are scattered across apps (deferred from MVP; see §8).
3. **Ad boosting ("publicisation")** — Meta ads require USD-compatible payment; Algeria has no easy legal USD path, so sellers pay informal **publicizers** a markup in DZD/USDT. **C3 / SPS-63** (legal-gated). Separately, **Package C / C1** (SPS-81, 2026-10-01) is **seller-billed** Marketing boost of existing Page posts (no DZD custody) — see [`SCOPE.md`](./SCOPE.md) and [`ADR-014`](../adr/ADR-014-meta-marketing-seller-billed-boost.md).
4. **Repetitive buyer questions** — price, size, color, wilaya, delivery (addressed long-term via store integration or AI; not MVP).

---

## 2. Vision

### Short term (MVP — wedge A, tightened 2026-06-10)

**Post only, Facebook first:** one video → **Facebook Page** from the Android app, with publish status. Instagram and TikTok follow in v1.0.1 / v1.0.2 after Facebook is proven.

### Medium term

- Unified inbox for comments/DMs on connected channels.
- Optional tie-in with [`ecommerce-store-api`](../../../ecommerce-store-api) for product pages, COD, and delivery info (reduce chat back-and-forth).

### Long term

- AI-heavy automation: replies, order extraction, funnel management.
- Merchant handles **only** inventory, packing, and shipping; the platform handles the rest.
- Ad boosting proxy (Volz-style: pay in DZD, platform runs Meta ads) — **high legal/ops complexity**.

---

## 3. Target customer

| Persona | Description | MVP relevance |
|---------|-------------|---------------|
| **Seller** | E-commerce merchant in **Sétif / El Eulma** — gros + détail; often one **Facebook Page per product family** | Primary |
| **Publicizer** | Intermediary who runs Meta ads for cash/USDT fee | Future; not MVP |
| **Buyer** | End consumer on social channels | Indirect |

**Geography:** Sétif wilaya — large commercial hub; owner has direct access to hundreds of sellers.

**Validation (owner):** Build MVP → give to close e-commerce friend → iterate from feedback (not 5 formal interviews first).

---

## 4. Seller workflow (owner-described — Sétif)

```text
Page (per product family) → post (video / multi-photo) → sponsor/boost
  → Messenger inquiries → price + delivery quote
  → client name + phone → create colis → delivery company (COD)
  → cash collected on delivery
```

**Extended pain (future product):** High-volume sellers (10–100+ colis/day) lose track of colis and **money pending** when delivery company systems drop or forget entries.

**Centralization goal:** One app instead of jumping Facebook + Messenger + Meta Business Suite (+ later WhatsApp). Phased: v1.0 publish → v1.0.1+ messages → later boost + colis.

---

## 5. Jobs to be done

| Job | MVP serves? |
|-----|-------------|
| "I filmed one product video; publish it to my Facebook Page without the native app flow" | **Yes (v1.0)** |
| "I filmed one video; put it on FB, IG, and TikTok without opening three apps" | v1.0.1+ |
| "I want all customer messages in one place" | No (v1.2+) |
| "I want to boost my post but I have no Visa/USDT setup" | **C3** (proxy) — not C1; C1 needs seller Meta billing |
| "I want to boost a published Page post from Dellali (seller pays Meta)" | **C1 / Package C** (SPS-81) — types: text, multi-photo, video |
| "Buyers ask the same questions; I want a simple product page" | No (`ecommerce-store-api` later) |

---

## 6. Competitive landscape

### Pakistan (inspiration market)

| Product | Focus | Lesson for us |
|---------|-------|---------------|
| [ShuttlePro](https://shuttlepro.io/) | Omnichannel CRM — WhatsApp + IG + FB inbox | Validates unified inbox demand; WhatsApp-first |
| [Hushes](https://hushes.digital/) | AI auto-reply on social | Long-term; not MVP |
| [GetAutoPostly](https://getautopostly.com/) | IG scheduling, PKR pricing | Local currency + posting wedge |

### Algeria (adjacent competitors)

| Product | What they do | Gap we fill |
|---------|--------------|-------------|
| [COPEX](https://copexx.com/) | AI order extraction from WhatsApp/Messenger/IG | Orders/logistics — not cross-platform **posting** |
| [Watsy](https://watsy.app/ar) | WhatsApp sales OS, store, logistics | WhatsApp-centric |
| [DzStore](https://dzstore.org/), [Zimam](https://getzimam.com/), [YallaCOD](https://yallacod.com/) | Store builder, COD, delivery, pixels | Store layer — we are **social ops** above or beside them |

**Positioning:** Not "another Algerian store builder." A **social operations layer** for posting (MVP), then inbox and ads.

### Global schedulers

PostPlanify, Postmixr — multi-platform scheduling and format adaptation. Useful reference for adapter design; we differentiate with **Algeria market** and eventual ads/inbox depth.

---

## 7. Volz precedent (Algeria)

[Volz](https://play.google.com/store/apps/details?id=app.volz) lets Algerians book flights in **DZD** (CIB/Edahabia, cash-friendly) while Volz pays airlines in foreign currency. Raised ~$5M (2025).

**Relevance:** Payment-bridge pattern for future **ads proxy** wedge — not for MVP posting APIs. Moat = local payment reality.

---

## 8. Payment / ads reality (deferred)

- Meta Ads Manager expects USD-compatible cards; Algerian CIB/Dahabia work for local merchants, not reliably for Meta billing.
- Informal workarounds: publicizers, USDT, virtual USD cards ([EverTry guide](https://evertry.co/blog/how-to-pay-for-facebook-ads-in-africa-even-if-your-local-card-doesnt-work/)).
- Owner note: USDT is widespread in practice but **not officially legal** for this use case. Any ads-proxy feature needs legal review before build.

---

## 9. MVP wedge decision (2026-06-10)

**Chosen: A — Post only** (tightened: **Facebook only** in v1.0)

| Wedge | Description | Decision |
|-------|-------------|----------|
| A0 | One video → **Facebook Page only** | **v1.0 MVP** |
| A1 | + Instagram | v1.0.1 |
| A2 | + TikTok | v1.0.2 |
| B | Post + unified inbox | v1.2+ |
| C1 | Seller-billed Marketing boost of existing Page posts | **Package C — SPS-81** (ADR-014 **Accepted** 2026-10-04; impl next) |
| C | Ads proxy (DZD/USDT → Meta boost) | **C3** — SPS-63 legal; not C1 |
| D | Store lite + delivery info | Partner `ecommerce-store-api` later |

**Rationale:** Smallest provable slice; Facebook is most used in Algeria per owner; one OAuth family (Meta) before TikTok; inbox and ads require more APIs and ops.

**Not done yet:** See [`DISCOVERY_CHECKLIST.md`](./DISCOVERY_CHECKLIST.md) — seller interviews, Page vs Group, UI language, Meta developer account, user stories.

---

## 10. Technical feasibility

| Capability | v1.0 (Facebook) | Later |
|------------|-----------------|-------|
| Facebook Page video post | Feasible via Graph API; App Review for production | — |
| Instagram Reels/video | — | v1.0.1 — container → poll → publish |
| TikTok video post | — | v1.0.2 — separate API |
| One-tap publish UX | One user action → one adapter call in v1.0 | Multi-target in v1.0.1+ |

**Prior wrong spike:** LinkedIn code — discard on rewrite.

**Open (need owner + ADR-004):** Page vs Group vs Profile; required Meta permissions; video codec/size limits.

---

## 11. Sister repo integration (future)

| Repo | Path | Role |
|------|------|------|
| `ecommerce-store-api` | `c:\dev\ecommerce-store-api` | Enterprise e-commerce API (DDD, checkout, Redis, BullMQ). **Not in MVP.** Future: product catalog + order context for social posts or linked store URLs. |

No API coupling in MVP. Document integration intent only.

---

## 12. Risks and open questions

| Risk | Mitigation |
|------|------------|
| Meta App Review delays | Start with dev/test users; mock adapters for local demo |
| TikTok API access tier | Research developer program early; MVP can ship Meta-only first if blocked |
| Format mismatch across platforms | MVP: document supported video specs; v1.1: server-side resize |
| Scope creep (inbox, ads, AI) | [`SCOPE.md`](./SCOPE.md) explicit won't list |
| Stashed LinkedIn code confusion | Supersede ADR-001; rewrite integrations on later branch |

---

## 13. Success metrics

| Metric | Type | Status |
|--------|------|--------|
| E2E demo: video published to Facebook Page with status | Engineering | Defined |
| N sellers × M posts/week on real Pages | Product validation | ❌ N/M TBD — need interviews |
| North-star metric | Product | ❌ not chosen |
| Time saved vs native Facebook app | Qualitative | ❌ not measured |

See Gate 9 in [`DISCOVERY_CHECKLIST.md`](./DISCOVERY_CHECKLIST.md).

---

## 14. Learning sources

- [ShuttlePro — Pakistan omnichannel CRM](https://shuttlepro.io/)
- [Volz / Algeria Tech](https://algeriatech.news/volz-series-a-asf-exit-venture-capital-algeria-2026/)
- [Meta Instagram media_publish](https://developers.facebook.com/docs/instagram-platform/instagram-graph-api/reference/ig-user/media_publish/)
- [Paying for Meta ads in Africa](https://evertry.co/blog/how-to-pay-for-facebook-ads-in-africa-even-if-your-local-card-doesnt-work/)
- [Algeria merchant payments — CIB/Dahabia](https://dzbuild.com/fr/blog/accept-online-payment-algeria)

---

## Changelog (this document)

| Date | Change |
|------|--------|
| 2026-06-10 | Workshop capture; MVP wedge A locked; LinkedIn rejected |
| 2026-06-10 | MVP tightened to Facebook-only v1.0; added `DISCOVERY_CHECKLIST.md` |
| 2026-10-01 | Package C / C1 seller-billed boost (SPS-81); C3 proxy remains SPS-63; cite §1.3 / §8 for informal publicisation |
