# Meta API operating process (Dellali / SPS)

> Living checklist for Facebook Page publish + Messenger inbox.
> Official sources beat blog posts — re-check Meta docs when something breaks.
> Solo setup steps: [`messenger-oauth-runbook.md`](messenger-oauth-runbook.md) · ADR: [`ADR-010`](../adr/ADR-010-facebook-messenger-integration.md)

Last reviewed against Meta docs: **2026-07-20**.

---

## Reality check on common “3 months of Meta” advice

| Claim                                    | Official / current reality                                                                                                                                                                   | Dellali today                                                                               |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Must verify `X-Hub-Signature-256`        | Meta **strongly recommends** HMAC-SHA256 of the **raw** body with App Secret. App Review / security reviews expect it.                                                                       | Implemented when `FACEBOOK_APP_SECRET` is set; reject 403 on mismatch                       |
| Verify token = Page access token         | **False.** Verify token is a **shared secret you invent** for the GET handshake only                                                                                                         | Use a random `MESSENGER_VERIFY_TOKEN`, never `EAA…` tokens                                  |
| 24h messaging window is strict           | **True.** Standard window = 24h after the person’s last message. Outside → tagged messages only (policy-bound)                                                                               | Replies use `messaging_type: RESPONSE`; Graph window errors mapped to readable copy         |
| `HUMAN_AGENT` → 7 days                   | **True**, but: human agent only (not bots), App Review + Business Verification for the feature, non-promotional                                                                              | **Deferred** — v1 stays inside 24h RESPONSE                                                 |
| Encrypt tokens at rest                   | Expected for production / App Review; not a Graph runtime requirement for solo                                                                                                               | **Deferred** — tokens in Postgres plaintext for prototype; never commit `.env`              |
| Long-lived user token ≈ 60 days          | **True.** Page token obtained via `/me/accounts` from a **long-lived user** token normally **does not time-expire** (invalidated on revoke/password/role loss)                               | OAuth stores long-lived **user** token; connect stores **Page** token on `Page.accessToken` |
| “`pages_messaging` doesn’t work in test” | **Misleading.** In **Development** + **Standard Access**, messaging works for people with an **app role** (admin/dev/tester) on your Page. **Advanced Access** is for customers with no role | Solo path: Development mode + Tester account                                                |
| Rate limits need queues                  | Real (e.g. Graph `613`); production should backoff / queue                                                                                                                                   | **Phase 3** (no Redis/BullMQ yet). Sync HTTP only; surface clear errors                     |

Tag sunset note (Meta Send API docs): effective **2026-04-27**, `CONFIRMED_EVENT_UPDATE`, `ACCOUNT_UPDATE`, and `POST_PURCHASE_UPDATE` return error `100`. Prefer staying inside the 24h window for v1.

---

## Target loop (what “always works” means)

```text
Customer (Tester FB) → Messenger → Meta → ngrok HTTPS → Nest webhook
  → verify signature → upsert Conversation + IN Message
  → Dellali Inbox
  → seller reply → Graph Send API (Page token) → Messenger
```

**Always-on local stack (you keep these running):**

1. Postgres (`npm run db:up`)
2. Nest **+** static ngrok: `cd backend && npm run start:dev:tunnel` with `FACEBOOK_ADAPTER=real`  
   (or `npm run start:dev` plus a separate `ngrok http 3000 --domain=<your-static-domain>` if you prefer two terminals)

One-time Meta config (dashboard) does **not** auto-heal if you change domain/secret — re-run the runbook sections below when those change.

---

## Credential map (do not mix these)

| Env / field                       | What it is                                    | Where from                                                    |
| --------------------------------- | --------------------------------------------- | ------------------------------------------------------------- |
| `FACEBOOK_APP_ID`                 | App identity                                  | Meta App → Settings → Basic                                   |
| `FACEBOOK_APP_SECRET`             | Signs webhooks + OAuth code exchange          | same (Show)                                                   |
| `MESSENGER_VERIFY_TOKEN`          | **Invented** string for GET webhook handshake | you choose; paste into Meta Webhooks UI                       |
| `FACEBOOK_OAUTH_REDIRECT_URI`     | Exact OAuth callback URL                      | `https://<ngrok>/api/v1/integrations/facebook/oauth/callback` |
| `FACEBOOK_PAGE_ACCESS_TOKEN`      | Optional fallback Page token                  | Graph `me/accounts` or Explorer (temporary)                   |
| `Page.accessToken` (DB)           | Long-lived Page token after connect           | `/me/accounts` after OAuth                                    |
| `FacebookAuth.longLivedUserToken` | ~60-day user token                            | OAuth `fb_exchange_token`                                     |

---

## Privacy Policy + Terms of Service (SPS-23 / W0-1)

Hosted on GitHub Pages (separate repo `Hamani-Aymen/dellali-legal`, Algeria-scoped, EN+FR):

| Field (Meta → App settings → Basic) | URL                                                       |
| ----------------------------------- | --------------------------------------------------------- |
| Privacy Policy URL                  | https://hamani-aymen.github.io/dellali-legal/privacy.html |
| Terms of Service URL                | https://hamani-aymen.github.io/dellali-legal/terms.html   |

Same links appear on Dellali **Account** → Legal (opens in external browser).

**Data deletion instructions URL (Wave 0 — required before Live / App Review):** Meta App settings → Basic → **User data deletion** must **not** stay as `https://www.facebook.com/`. Tracked as a dedicated META ticket: static page in `dellali-legal` (same host as Privacy/ToS), e.g. `…/data-deletion.html`, then paste into that field. No Nest callback required for the cheap path.

---

## Standard vs Advanced Access (SPS-24 / W0-2)

Official: [Access Levels](https://developers.facebook.com/docs/graph-api/overview/access-levels#advanced-access). Advanced Access requires [Business Verification](https://developers.facebook.com/docs/development/release/business-verification/).

| Access       | Who can grant / use permissions                               | Business Verification?                             |
| ------------ | ------------------------------------------------------------- | -------------------------------------------------- |
| **Standard** | Only people with an **app role** (admin / developer / tester) | **Not required**                                   |
| **Advanced** | Any app user (no role on the app)                             | **Required** (+ App Review per permission/feature) |

### Dellali choice (owner 2026-07-27)

- **Now:** stay on **Standard Access**. Friend demos = add people as Meta **App Testers** (and Page access as needed). Development mode + role users is enough for the SPS-17 prototype loop.
- **SPS-24 Done as documented deferral:** no Algerian RC / NIF / tax / bank docs for now (owner is employee; formal registration deferred). App Dashboard → Settings → Basic often has **no Verification card** when the app is already linked to a Business (`business_id`); BV UI usually lives in Business Manager → Security Center — not pursued until Advanced Access is needed.
- **Later:** first seller who must connect a Page **without** an app role → pursue Business Verification + Advanced Access (SPS-27) + screencast + live hardened webhook.
- **Owned VPS / Oracle:** **parked** until near prod — carry-forward [SPS-67](https://hamaniaymen123.atlassian.net/browse/SPS-67); see [`wave-0-parking.md`](./wave-0-parking.md).

Soft watch: if Meta’s BV flow later rejects `@gmail.com` for a **business-email** verification step, use a domain email then. Privacy Policy public contact may remain Gmail.

---

## Process A — First-time Meta wiring (manual, once per domain)

Follow [`messenger-oauth-runbook.md`](messenger-oauth-runbook.md) in order:

1. Claim **static** ngrok domain (URL must survive restarts).
2. Fill `.env` (App ID/Secret, invent verify token, OAuth redirect = ngrok callback).
3. Meta → App settings → Basic: paste Privacy + Terms URLs (table above).
4. Meta → Messenger → Webhooks: callback + verify token; subscribe **`messages`**.
5. `POST /{page-id}/subscribed_apps?subscribed_fields=messages` with Page token (**manual — required until SPS-42 code merges**; see [runbook](messenger-oauth-runbook.md)). After merge: auto on Dellali connect; curl remains fallback ([verification](../ai/SPS-42-w1-6-subscribed-apps-verification.md)).
6. Facebook Login → Valid OAuth Redirect URIs = same callback URL.
7. Add a **Tester** Facebook account (App Roles). Do not rely on Page-admin self-DMs (often echoes).

---

## Process B — Daily “keep it alive” (semi-auto)

| Step               | Auto?        | Action                                                                  |
| ------------------ | ------------ | ----------------------------------------------------------------------- |
| DB + Nest + ngrok  | script/habit | `npm run start:dev:tunnel` (same `NGROK_DOMAIN` / redirect URI as Meta) |
| ngrok alone        | optional     | Only if you run Nest via `start:dev` in a second terminal               |
| Webhook GET verify | auto         | Meta pings on save; Nest returns `hub.challenge`                        |
| Webhook POST       | auto         | Signature → parse → store → **200** (even on ignore/dup)                |
| OAuth              | user tap     | Dellali “Connect with Facebook” → browser → callback stores user token  |
| Connect Page       | user tap     | Lists pages via stored user token (or env fallback) → stores Page token. **Layer 2 `subscribed_apps` is still manual until SPS-42 merges.** |
| Inbox receive      | auto         | Tester messages Page → appears in Dellali                               |
| Reply              | auto (API)   | Within 24h of last customer message                                     |

**Smoke test (2 minutes):**

1. Tester sends “ping” to Page.
2. ngrok inspector `http://127.0.0.1:4040` shows POST `/api/v1/webhooks/messenger` → 200.
3. Dellali Inbox shows thread; reply arrives in Messenger.

---

## Process C — Hard rules while messaging

1. **Always reply inside 24h** of the customer’s last inbound message (each inbound resets the window).
2. If Graph returns window-closed / permission-style messaging errors → UI shows _Customer must message first / reply window expired_; ask customer to message again. Do **not** fake `HUMAN_AGENT` for automation.
3. Ignore **echoes** (`is_echo`) — already filtered in payload parse.
4. Dedupe on `metaMessageId` — Meta retries; we must not double-insert.
5. Never paste live tokens into chat, git, or screenshots.

---

## Process D — Before Live / non-role users / App Review (later)

**Not required** for Development + **Standard Access** + app-role / Tester users (current Dellali path).

When you want strangers’ Pages or production (users **without** an app role):

1. **Data deletion instructions URL** live on GitHub Pages + pasted in Meta Basic (Wave 0 deletion ticket) — do this before Live even if BV is still deferred.
2. **Business Verification** (slow; needs formal business docs Meta accepts) — only when requesting **Advanced Access**.
3. App Review screencast for `pages_manage_posts` + `pages_messaging` (+ deps Meta lists) — SPS-27. **Script (photo path):** [`app-review-screencast-script.md`](./app-review-screencast-script.md) (SPS-25). **Record:** SPS-29.
4. Live hardened webhook (prod HTTPS, not only ngrok) — needs owned compute first ([SPS-67](https://hamaniaymen123.atlassian.net/browse/SPS-67); park board: [`wave-0-parking.md`](./wave-0-parking.md)).
5. Encrypt tokens at rest; rotate App Secret procedure documented.
6. Re-auth UX when long-lived **user** token nears expiry (~60 days) even if Page token is still valid for API calls.
7. Rate-limit handling: backoff on `613`; queue outbound when Phase 3 unlocks Redis/BullMQ.
8. Consider `HUMAN_AGENT` only for true human escalation after feature approval.

---

## Troubleshooting quick matrix

| Symptom                | Check                                                                    |
| ---------------------- | ------------------------------------------------------------------------ |
| Webhook verify fails   | `MESSENGER_VERIFY_TOKEN` ≠ Meta UI value; ngrok not on Nest              |
| POST 403               | Wrong/missing `FACEBOOK_APP_SECRET`; body not raw (Nest `rawBody: true`) |
| No inbox events        | Page not `subscribed_apps` (manual curl still required until SPS-42); wrong callback; messaging as admin (echo) |
| OAuth redirect error   | URI must match **character-for-character** including `/api/v1/...`       |
| Reply fails after idle | 24h window; customer must message first                                  |
| Token / `#190`         | Re-run OAuth; reconnect Page; check password/role revoke                 |
| Rate limit `#613`      | Slow down; production needs backoff/queue (Phase 3)                      |

Official refs:

- [Messenger webhooks](https://developers.facebook.com/docs/messenger-platform/webhooks/)
- [Send API / messaging window](https://developers.facebook.com/docs/messenger-platform/send-messages/)
- [Long-lived tokens](https://developers.facebook.com/docs/facebook-login/guides/access-tokens/get-long-lived/)
- [Access levels](https://developers.facebook.com/docs/graph-api/overview/access-levels/)
- [Business Verification](https://developers.facebook.com/docs/development/release/business-verification/)
- [HUMAN_AGENT feature](https://developers.facebook.com/docs/features-reference/human-agent/)
