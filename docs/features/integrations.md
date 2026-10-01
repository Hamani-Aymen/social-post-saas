# Feature: Social Integrations (v1.0)

> Facebook Page connect + **synchronous publish** + Messenger inbox (present + receive).
> Scope: [`SCOPE.md`](../product/SCOPE.md) · ADR: [`ADR-010`](../adr/ADR-010-facebook-messenger-integration.md)
> Solo Meta setup: [`messenger-oauth-runbook.md`](../operational/messenger-oauth-runbook.md)  
> Meta quirks + always-on process: [`meta-api-operating-process.md`](../operational/meta-api-operating-process.md)

---

## Scope v1.0

| Capability | In scope |
|------------|----------|
| Facebook Page connect / disconnect | Yes (`FACEBOOK_ADAPTER=fake` or `real`) |
| Auto Page `subscribed_apps` (`messages`) on connect | **SPS-42** — Layer 2 after Layer 1 connect; [verification](../ai/SPS-42-w1-6-subscribed-apps-verification.md) |
| Facebook Login OAuth (backend-driven browser) | Yes — stores long-lived user token on `FacebookAuth` |
| Multi-photo **or one video** publish (`POST /posts/:id/publish` + `pageId`) | Yes, sync HTTP (photos XOR video) |
| Schema supports N Pages; UI/rule max 1 | Yes ([ADR-010](../adr/ADR-010-facebook-messenger-integration.md)) |
| Messenger inbox (list / thread / reply / archive) | Yes |
| Inbox realtime invalidation (Socket.IO) | **Yes (SPS-76 / ADR-013)** — `inbox.message.v1` after persist; REST remains SoT; kill switch `INBOX_REALTIME_ENABLED` |
| OAuth return deep link | **Yes (SPS-76)** — Nest callback redirects to constant `dellali://oauth/callback` (HTML disposition A); Flutter `app_links` + go_router dellali recovery |
| Real Messenger webhook receive (signed) | Yes — text messages; dedupe by `metaMessageId` |
| Dev simulate incoming message | Yes (`APP_ENV=development` only) |
| Instagram / TikTok / WhatsApp | No → v1.0.1+ |
| Scheduled publish (BullMQ) | No → v1.1 / Phase 3 |
| Real Meta Graph adapter | Yes — `RealFacebookAdapter` via `FACEBOOK_ADAPTER=real` |
| LinkedIn | No — ADR-001 superseded |
| Seller-billed Marketing boost (C1) | **Package C / SPS-81** — docs Step 0; [ADR-014](../adr/ADR-014-meta-marketing-seller-billed-boost.md) Proposed; [verification](../ai/SPS-81-ads-publicisation-verification.md); [OV-0 probe](../ai/SPS-81-ov0-probe-evidence.md). **No `src/` until G3.** Kill switch `ADS_BOOST_CREATE_ENABLED` (default false). Port: `MetaMarketingPort` (separate from `FacebookPort`). |
| Publicisation proxy DZD/USDT (C3) | No — SPS-63 legal |

---

## Package C — C1 API (planned; not implemented until G3+)

| Method | Path | Purpose |
|--------|------|---------|
| `GET` | `/api/v1/integrations/ad-accounts` | List Meta ad accounts (user token + ads scopes) |
| `POST` | `/api/v1/integrations/ad-accounts/select` | Select max-1 account (fresh list validation) |
| `POST` | `/api/v1/posts/:id/boost` | Create PAUSED hierarchy + configure; `Idempotency-Key` required; body `dailySpendTargetMinor` + `durationDays` |
| `GET` | `/api/v1/posts/:id/boosts` | List boosts; on-demand Meta refresh (min 60s) |

Flutter: Boost CTA on **published** post list/history; confirm sheet shows daily target, duration, derived lifetime (**configured budget** copy).

---

## API (implemented on SPS-17)

| Method | Path | Purpose |
|--------|------|---------|
| `GET` | `/api/v1/integrations/facebook/oauth/url` | Facebook Login dialog URL (JWT) |
| `GET` | `/api/v1/integrations/facebook/oauth/callback` | OAuth redirect (public; stores long-lived token) |
| `POST` | `/api/v1/integrations/facebook/connect` | List available Pages (OAuth token or env fallback) |
| `POST` | `/api/v1/integrations/facebook/pages` | Select/connect one Page |
| `GET` | `/api/v1/integrations/pages` | Connected Pages (**array**) |
| `DELETE` | `/api/v1/integrations/pages/:id` | Disconnect |
| `POST` | `/api/v1/media` | Upload photo (≤5 MiB) or video (≤25 MiB MP4/MOV); Nest size + magic-byte |
| `POST` | `/api/v1/posts` | Create post (`mediaPaths` optional) |
| `POST` | `/api/v1/posts/:id/publish` | Publish to `pageId` |
| `GET` | `/api/v1/conversations` | Inbox list |
| `GET` | `/api/v1/conversations/:id/messages` | Thread |
| `POST` | `/api/v1/conversations/:id/messages` | Reply (Send API via port) |
| `PATCH` | `/api/v1/conversations/:id` | Archive / mark read |
| `GET/POST` | `/api/v1/webhooks/messenger` | Verify + receive (HMAC required when `FACEBOOK_ADAPTER=real`; when fake, HMAC if secret set) |
| `POST` | `/api/v1/dev/simulate-incoming-message` | Dev-only inbox seed |

---

## Module layout

```
backend/src/modules/integrations/
  domain/
    entities/page.entity.ts
    repositories/page.repository.ts
    repositories/facebook-auth.repository.ts
    ports/facebook.port.ts
  application/use-cases/
  infrastructure/
    prisma-page.repository.ts
    prisma-facebook-auth.repository.ts
    fake-facebook.adapter.ts
    real-facebook.adapter.ts
  presentation/

backend/src/modules/conversations/
  domain/entities Conversation + Message
  application/use-cases/ (incl. ReceiveIncomingMessageUseCase)
  infrastructure/prisma-*.ts + messenger-signature.ts
  presentation/ (webhook + DevSimulatorController when APP_ENV=development)

backend/src/modules/media/
  media.controller.ts + MediaStorageService
```

Posts module owns `PublishPostUseCase`, `PostTarget`, `PostMedia`.

---

## Adapter selection

```
FACEBOOK_ADAPTER=fake   # default prototype
FACEBOOK_ADAPTER=real   # Meta Graph (Development mode / your Pages)
```

Credential precedence for `listAvailablePages`:

1. Stored OAuth long-lived user token (`FacebookAuth`) when present
2. Else `FACEBOOK_PAGE_ID` + `FACEBOOK_PAGE_ACCESS_TOKEN`
3. Else `FACEBOOK_USER_ACCESS_TOKEN`

Same `FacebookPort` methods. No response-shape change required for clients.

### Layer 1 → Layer 2 (Messenger delivery)

| Layer | Responsibility |
| ----- | -------------- |
| **1** | OAuth + connect Page (store Page access token) |
| **2** | `POST /{page-id}/subscribed_apps?subscribed_fields=messages` so Meta delivers webhooks |

**SPS-42:** Layer 2 runs automatically inside `ConnectPageUseCase` (new connect and read-only CONNECTED reconcile). Manual curl in the runbook remains an **ops fallback**. Contract: [`SPS-42-w1-6-subscribed-apps-verification.md`](../ai/SPS-42-w1-6-subscribed-apps-verification.md).

---

## Env

See `backend/.env.example`: `FACEBOOK_ADAPTER`, `FACEBOOK_APP_ID`, `FACEBOOK_APP_SECRET`, `FACEBOOK_OAUTH_REDIRECT_URI`, `MESSENGER_VERIFY_TOKEN`, optional Page/user token fallbacks, `VIDEO_PUBLISH_ENABLED` (default true; restart to apply).

---

## Learning sources

- Meta Graph API / Messenger Platform docs (external)
- NestJS raw body + webhook signature verification patterns
- [`messenger-oauth-runbook.md`](../operational/messenger-oauth-runbook.md)
