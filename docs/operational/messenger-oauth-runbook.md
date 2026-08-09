# Runbook: Real Messenger + Facebook OAuth (solo/dev)

Manual steps to close the Meta loop on your machine. Code is already wired; this is configuration + a second Facebook tester account.

**Operating rules + myth vs Meta docs:** [`meta-api-operating-process.md`](meta-api-operating-process.md) (signatures, 24h window, tokens, Development vs Advanced Access).

## Prerequisites

- Nest backend on port `3000`:
  - LAN / no Meta: `cd backend && npm run start:dev`
  - Meta OAuth + Messenger webhooks: `cd backend && npm run start:dev:tunnel` (Nest + static ngrok together)
- `FACEBOOK_ADAPTER=real` in `backend/.env`
- Meta App in **Development** mode with you as admin/developer
- A **second Facebook account** added under Meta App → App Roles → Roles → Testers (admin self-messages can be swallowed as echoes)
- [ngrok](https://ngrok.com/download) CLI on PATH + `ngrok config add-authtoken <token>` (required for `start:dev:tunnel`)

## 1. Static ngrok domain

1. Install [ngrok](https://ngrok.com/download) and sign in (`ngrok config add-authtoken …`).
2. Claim a **free static domain** in the ngrok dashboard (survives restarts).
3. Put the hostname in `backend/.env` (no `https://`):

```env
NGROK_DOMAIN=<your-static-domain>.ngrok-free.dev
FACEBOOK_OAUTH_REDIRECT_URI=https://<your-static-domain>.ngrok-free.dev/api/v1/integrations/facebook/oauth/callback
```

4. Start Nest **and** the tunnel with one command:

```bash
cd backend
npm run start:dev:tunnel
```

(`start:dev:tunnel` reads `NGROK_DOMAIN`, or the hostname from `FACEBOOK_OAUTH_REDIRECT_URI` if `NGROK_DOMAIN` is unset.)

Manual equivalent (two terminals):

```bash
npm run start:dev
ngrok http 3000 --domain=<your-static-domain>.ngrok-free.dev
```

Public base: `https://<your-static-domain>.ngrok-free.app` (or `.ngrok-free.dev` — use exactly what ngrok prints).

## 2. Env values (`backend/.env`)

```env
FACEBOOK_ADAPTER=real
FACEBOOK_APP_ID=<from Meta App → Settings → Basic>
FACEBOOK_APP_SECRET=<from Meta App → Settings → Basic>
NGROK_DOMAIN=<your-static-domain>.ngrok-free.dev
FACEBOOK_OAUTH_REDIRECT_URI=https://<your-static-domain>.ngrok-free.dev/api/v1/integrations/facebook/oauth/callback
MESSENGER_VERIFY_TOKEN=<pick-a-long-random-string>
```

Optional fallback (until OAuth succeeds): `FACEBOOK_PAGE_ID` + `FACEBOOK_PAGE_ACCESS_TOKEN` (+ `FACEBOOK_PAGE_NAME`).

Restart with `npm run start:dev:tunnel` after editing `.env`. Apply DB migration if not already:

```bash
cd backend
npx prisma migrate deploy
```

## 3. Meta — Messenger webhook

1. Meta App → **Messenger** → **Webhooks** → Configure / Add Callback URL:
   - Callback URL: `https://<your-static-domain>.ngrok-free.app/api/v1/webhooks/messenger`
   - Verify token: same as `MESSENGER_VERIFY_TOKEN`
2. Subscribe to the **`messages`** field.
3. Subscribe the Page to the app (**required today** — Layer 2). Use a Page access token (never commit it):

```bash
curl -X POST "https://graph.facebook.com/v25.0/<PAGE_ID>/subscribed_apps?subscribed_fields=messages&access_token=<PAGE_ACCESS_TOKEN>"
```

Expect `"success": true`.

> **SPS-42 (not merged yet):** After the auto-subscribe code ships, Dellali **Connect Facebook Page** will call this Graph endpoint for you. Until then, **always run the curl above** (or Graph API Explorer equivalent). Contract / status: [`SPS-42-w1-6-subscribed-apps-verification.md`](../ai/SPS-42-w1-6-subscribed-apps-verification.md). After merge, the curl remains an ops **fallback** if auto-subscribe fails.

## 4. Meta — Facebook Login redirect

1. Meta App → **Facebook Login** → Settings.
2. Add **Valid OAuth Redirect URIs**:
   - `https://<your-static-domain>.ngrok-free.app/api/v1/integrations/facebook/oauth/callback`
3. Save.

## 5. Dellali connect flow

1. Log into Dellali (device or emulator with API reachable).
2. Account → **Connect with Facebook** → finish Login in the browser → HTML says connected.
3. Return to the app → **Connect Facebook Page** → pick your Page.

## 6. Full loop test

1. From the **tester** Facebook account, open Messenger and message your Page.
2. Refresh Dellali Inbox — conversation + inbound text appear.
3. Reply from Dellali — message arrives in Messenger for the tester.
4. If reply fails with “Customer must message first / reply window expired”, the customer must send a new inbound message (24h RESPONSE window).

## Troubleshooting

| Symptom                     | Likely cause                                                          |
| --------------------------- | --------------------------------------------------------------------- |
| Webhook verify fails        | `MESSENGER_VERIFY_TOKEN` mismatch or ngrok not pointing at Nest       |
| POST webhook 403            | Missing/wrong `FACEBOOK_APP_SECRET` (signature)                       |
| Events never arrive         | Page not subscribed via `subscribed_apps` (run manual curl — still required until SPS-42 merges), or wrong callback URL |
| Inbox empty after messaging | Messaging from Page admin (echo) — use tester account                 |
| OAuth “Invalid redirect”    | Redirect URI not listed exactly in Facebook Login settings            |
| Connect lists env page only | No `FacebookAuth` row — complete OAuth first, or rely on env fallback |

## Out of scope (this runbook)

App Review / Live mode, friend’s own Page, message attachments, automatic token refresh beyond the ~60-day long-lived exchange.
