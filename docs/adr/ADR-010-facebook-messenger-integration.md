# ADR-010: Facebook + Messenger Integration (Port/Adapter, N-Page Schema)

**Date**: 2026-07-20  
**Status**: Accepted  
**Deciders**: Product owner (chat decisions 2026-07-20) + engineering  
**Ticket**: SPS-17

---

## Context

v1.0 must deliver the seller **core loop**: present products (publish) **and** receive/reply to customer messages (Messenger inbox) in one Android app. Meta App Review for `pages_messaging` (Advanced Access) can take days to a month, so the build cannot block on real Graph API credentials.

Separately, the product differentiator is centralized control for sellers who manage pages across apps. v1.0 UI constrains to **one** connected Page, but the data model and API must support **N** pages so v1.0.1 multi-page is not a rewrite.

---

## Decision

### 1. Port / adapter pattern (`IFacebookPort` / `FacebookPort`)

| Concern | Choice |
|---------|--------|
| Port | `FacebookPort` in `integrations/domain/ports` — `listAvailablePages`, `publishPost`, `sendMessage`, `resolveCustomerName`, `subscribePageMessages` (SPS-42) |
| Prototype adapter | `FakeFacebookAdapter` (two fake pages; fake publish/send IDs) |
| Selection | `FACEBOOK_ADAPTER=fake` (default) or `real` |
| Real Graph adapter | `RealFacebookAdapter` — OAuth long-lived user token (preferred), else env Page token or user token → `/me/accounts` |
| OAuth | Backend-driven Facebook Login: `GET /integrations/facebook/oauth/url` + public `.../oauth/callback`; stores `FacebookAuth.longLivedUserToken`. **SPS-76:** callback also deep-links to constant `dellali://oauth/callback` (HTML disposition A) — see [ADR-013](./ADR-013-inbox-realtime-websocket.md) companion plans / verification ledger. |

### 2. N-page schema, 1-page business rule

| Layer | Behavior |
|-------|----------|
| Schema | `User` → `Page[]` (one-to-many); `PostTarget.pageId` optional FK |
| API | `GET /integrations/pages` returns an **array**; `POST /posts/:id/publish` requires explicit `pageId` |
| Use case | Max **1** connected Page in v1.0 (`ConnectPageUseCase`) |
| Connect UX | Auto-select when only one available Page; picker when 2+ |

**Negative scope (explicit):** Data model and API support N Pages per seller; v1.0 UI and business rules constrain to exactly 1.

### 3. Permission tracks (for real adapter / Gate 11)

| Permission | Access | Notes |
|------------|--------|-------|
| `pages_manage_posts` | Standard (role users) | Publish; Advanced later for non-role sellers |
| `pages_messaging` (+ related profile access) | Standard for Testers; **Advanced** for non-role users | Advanced needs App Review screencast + Business Verification — **schedule risk** |

Develop/test against own Pages (and App Testers) is allowed under **Standard Access** without Business Verification ([Access Levels](https://developers.facebook.com/docs/graph-api/overview/access-levels#advanced-access)). **SPS-24 (2026-07-27):** BV deferred until the first non-role seller; no formal RC/NIF docs for now.

### 4. Inbox + webhook contract

| Piece | Choice |
|-------|--------|
| Entities | `Conversation` (NEW/OPEN/ARCHIVED), `Message` (IN/OUT); `metaMessageId` unique for webhook dedupe |
| Archive | Seller-triggered button (no auto-archive in v1.0) |
| Webhook | `GET/POST /webhooks/messenger` — handshake + HMAC `X-Hub-Signature-256` (required when `FACEBOOK_ADAPTER=real`; optional verify when secret set on fake) + `ReceiveIncomingMessageUseCase` |
| Page → app subscribe | **SPS-42:** `ConnectPageUseCase` calls `FacebookPort.subscribePageMessages` (form POST `subscribed_fields=messages`) on new connect and on read-only CONNECTED reconcile. Manual runbook curl remains fallback. Contract: [`SPS-42-w1-6-subscribed-apps-verification.md`](../ai/SPS-42-w1-6-subscribed-apps-verification.md). |
| Dev demo | `POST /dev/simulate-incoming-message` registered **only** when `APP_ENV=development` |
| Flutter simulate | `kDebugMode` only — compiled out of release APKs |
| Sync constraint | No Redis/BullMQ; receive → store → 200; reply = one Send API call |
| Reply errors | Real adapter maps 24h RESPONSE-window Graph errors to readable copy |

### 5. Media

Multi-photo (`PostMedia` type `PHOTO`) **or** one video (`VIDEO`) — XOR on create/publish. Uploads via `POST /media`; attach with `mediaPaths` on create post. Video Graph path: Page Videos chunked upload (`v25.0`) per [SPS-41 verification](../ai/SPS-41-w1-1-video-verification.md). **Current deployment assumption:** single Nest instance using local `uploads/` until shared storage.

---

## Consequences

### Positive

- Full core loop demoable on-device today without Meta credentials.
- Real adapter is a port implementation, not a schema/API rewrite.
- N-page foundation ready for v1.0.1 switcher UI.

### Negative / follow-ups

- Fake tokens must never be treated as production secrets.
- App Review / Live still required before production Meta traffic to other users’ Pages.
- Token auto-refresh beyond the ~60-day long-lived exchange is deferred.
- Video: **current deployment assumption** is single-instance local disk; no reconciler / ownership table in Phase 2 (see SPS-41 verification residual risks).
- **SPS-42 residuals (owner-acked):** (R1) cross-tenant same Meta Page — webhook `findFirst` is arbitrary; **future:** fan-out inbound to all CONNECTED local pages (Messenger-like). (R5) CONNECTED reconcile does not persist a fresh Page token; **future:** UX best-practice reconnect/refresh. See verification §7 + [`technical-debt.md`](../roadmaps/technical-debt.md).

---

## References

- [`SCOPE.md`](../product/SCOPE.md) — owner-approved v1.0 scope  
- [`PRODUCT_ROADMAP.md`](../product/PRODUCT_ROADMAP.md) — version checklists  
- [`integrations.md`](../features/integrations.md) — feature blueprint  
- [`messenger-oauth-runbook.md`](../operational/messenger-oauth-runbook.md) — ngrok + Meta webhook + OAuth solo steps  
- [`meta-api-operating-process.md`](../operational/meta-api-operating-process.md) — signatures, 24h window, tokens, Development vs App Review  
- Meta App Review / Advanced Access docs (external)
