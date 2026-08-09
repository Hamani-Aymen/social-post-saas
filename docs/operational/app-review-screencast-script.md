# App Review screencast script — photo path (SPS-25 / W0-4script)

> **Ticket:** [SPS-25](https://hamaniaymen123.atlassian.net/browse/SPS-25)  
> **Recording:** [SPS-29](https://hamaniaymen123.atlassian.net/browse/SPS-29) (later — Live HTTPS webhook + encrypt/HMAC gates)  
> **Submit:** [SPS-27](https://hamaniaymen123.atlassian.net/browse/SPS-27) Advanced Access (after BV when non-role users are required)  
> **Scope:** Script only. **Photo path** from SPS-17. **No video.** No recording in this ticket.

Meta App Review expects a complete flow from login through account connection to the features that need each permission — not a jump-cut to the API call. This beat sheet matches that shape.

Companion: [`meta-api-operating-process.md`](./meta-api-operating-process.md) · Runbook: [`messenger-oauth-runbook.md`](./messenger-oauth-runbook.md)

---

## Purpose

Demonstrate Dellali (Android) using Facebook Page **publish** and **Messenger inbox reply** so reviewers can approve:

| Permission | What the screencast must show |
| ---------- | ----------------------------- |
| `pages_manage_posts` | Seller connects a Page and publishes a **photo** post to that Page |
| `pages_messaging` | Customer message arrives in Dellali Inbox; seller sends a reply that appears in Messenger |

**Photo only** — do not show video upload (video App Review text is SPS-26 / Wave 1).

### Timestamp → permission map (for SPS-29 / SPS-27)

Meta requires a **separate App Review entry (and screencast upload) per permission**. One continuous recording is fine and commonly reused — cite these approximate ranges when uploading the same file twice:

| Approx. range | Justifies | Beats |
| ------------- | --------- | ----- |
| `0:00` – `~1:30` | `pages_manage_posts` | Login → Connect → Publish photo → confirm Published |
| `~1:30` – end (~3:00–5:00) | `pages_messaging` | Tester DM → Inbox → Reply → confirm in Messenger |

Adjust timestamps after SPS-29 recording; keep this table in sync with the final cut.

---

## Preconditions (before pressing record)

- [ ] Nest API running with Meta tunnel: `cd backend && npm run start:dev:tunnel` (or equivalent Live HTTPS when SPS-29 runs)
- [ ] `FACEBOOK_ADAPTER=real` and App ID / Secret / verify token / OAuth redirect configured ([`messenger-oauth-runbook.md`](./messenger-oauth-runbook.md))
- [ ] Facebook Page subscribed to the Messenger webhook (`messages`) — **manual `subscribed_apps` curl required until SPS-42 merges**; after merge, auto on connect with curl as fallback ([verification](../ai/SPS-42-w1-6-subscribed-apps-verification.md); historical record path SPS-29)
- [ ] Privacy Policy + Terms URLs set in Meta App settings → Basic ([SPS-23](https://hamaniaymen123.atlassian.net/browse/SPS-23))
- [ ] Dellali APK/build pointing at that API base URL
- [ ] **Tester Facebook account** added under Meta App → App Roles → Testers (and can message the Page)

### Tester must be self-sufficient (hard rule)

Meta tests submissions with **its own test accounts**. The script must **never** assume the reviewer (or you) will sign in with a **personal Meta developer / admin** account on camera.

- **Dellali seller account** on device: a demo seller (email/password you control for the demo) — not “log into my personal Facebook as admin.”
- **Messenger customer:** the **Tester** Facebook user sends the DM.
- Do **not** use Page-admin self-DMs as the only proof of inbox (often swallowed as echoes / `is_echo`).
- Do **not** show Meta Developer dashboard login, App Secret, tokens, or `.env`.

Until Advanced Access + Live (SPS-27), friend demos use **Standard Access** + App Testers ([SPS-24](https://hamaniaymen123.atlassian.net/browse/SPS-24) deferral). The **script shape** stays the same for the eventual App Review upload.

---

## Beat sheet (~3–5 minutes)

Narration is suggestive; speak clearly and name UI labels as they appear.

### Beat 1 — Login (~0:00–0:20) — setup

| On screen | Say |
| --------- | --- |
| Dellali splash → Sign in | “This is Dellali, our seller app for Facebook Page publish and Messenger inbox.” |
| Enter demo seller email/password → Log in | “We sign in with a seller account in the app.” |

### Beat 2 — Connect Page (~0:20–0:50) — `pages_manage_posts` setup

| On screen | Say |
| --------- | --- |
| Bottom nav → **Account** | “Sellers connect their Facebook Page from Account.” |
| **Connect with Facebook** → browser OAuth → allow | “We open Facebook Login, then return to the app.” |
| Select Page (or auto-select if one) → Connected | “The Page is now connected for publish and messaging.” |

### Beat 3 — Publish photo (~0:50–1:30) — justifies `pages_manage_posts`

| On screen | Say |
| --------- | --- |
| **Posts** → New post | “Creating a Page post.” |
| Add one or more **photos** + short caption → **Publish** | “We attach photos and publish to the connected Facebook Page.” |
| Show **Published** status in-app (and optionally the Page post briefly) | “The post is published on the Page via the Graph API.” |

Stop including this range when uploading for `pages_messaging` only if Meta asks for a trimmed clip; otherwise leave the continuous file and cite `0:00–~1:30`.

### Beat 4 — Incoming DM (~1:30–2:15) — justifies `pages_messaging`

| On screen | Say |
| --------- | --- |
| Second device / window: **Tester** Facebook user opens Messenger → messages the Page | “A customer with no admin role on our Meta app messages the Page.” |
| Dellali → **Inbox** → thread appears | “The message arrives in Dellali Inbox through our webhook.” |

### Beat 5 — Reply (~2:15–end) — justifies `pages_messaging`

| On screen | Say |
| --------- | --- |
| Open thread → type reply → **Send** | “The seller replies from Dellali.” |
| Messenger (Tester) shows the reply | “The customer receives the reply in Messenger within the 24-hour messaging window.” |

End recording. Optional 2-second hold on Inbox + Messenger side-by-side if you can show both.

---

## What not to show

- App Secret, access tokens, `.env`, ngrok inspector with secrets, database dumps
- Personal Meta **developer/admin** Facebook login as the “customer” or as the only OAuth identity for the reviewer to copy
- Admin self-DM as the sole inbound proof
- **Video** upload or video editor (out of scope for this script)
- Fake adapter / “Simulate message” as the **primary** App Review proof (simulator is fine for internal demos only)
- Unrelated settings (theme, language) beyond a quick pass unless needed for RTL later

---

## After recording (SPS-29 checklist reminder)

- [ ] Save master file; note final timestamps and update the table above
- [ ] Upload same file under `pages_manage_posts` and `pages_messaging` App Review entries with the range callouts
- [ ] Demo Page webhook still subscribed on Live HTTPS host (not only local ngrok)
- [ ] Do not paste secrets into the App Review text box

---

## Related tickets

| Key | Role |
| --- | ---- |
| SPS-25 | This script (Done when file lands) |
| SPS-29 | Record on Live-hardened stack |
| SPS-27 | Submit Advanced Access |
| SPS-26 | Video use-case text (after Wave 1 video ships) |
| SPS-66 | Data deletion instructions URL (before Live) |
