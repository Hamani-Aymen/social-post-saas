# Workshop Question Bank — Owner Answers

> Answer in chat or edit the **Answer** column below. Agents update docs from confirmed answers only.
> Validation strategy (owner): **build MVP → give to e-commerce friend → iterate** (not 5 interviews upfront).

**Market anchor:** Sétif (S E T I F) / El Eulma — major commercial hub; wholesale (gros) + retail (détail).

---

## Status: PAUSED (owner 2026-06-10)

**Owner decision:** Question bank is **deferred** — too overwhelming to answer in one session.

**Protocol going forward:**

1. **Do not** dump all Q1–Q85 again unless owner asks.
2. **Do** ask **only when blocked** — one or two questions max, with context on why coding/docs cannot proceed without the answer.
3. **Resume** this file when owner says "continue workshop" or returns to product definition.
4. **Priority block when resuming:** Q30–Q32, Q39–Q41, Q46 (what ships after publish-only v1.0).

**For owner when you return:** Say *"continue product workshop"* or answer any section in `WORKSHOP_QUESTIONS.md` at your pace.

---

## Section A — You and the vision (Q1–Q8)

| # | Question | Answer |
|---|----------|--------|
| Q1 | Product name users will see (Arabic / French / English)? | |
| Q2 | One sentence: why does this app exist? | |
| Q3 | In 12 months, what does success look like? | |
| Q4 | Who is the first real user (name/role, e.g. your friend)? | |
| Q5 | Will you charge money in year 1? If yes, how? | |
| Q6 | Solo dev or team? | |
| Q7 | Android only for year 1? | |
| Q8 | Algeria-only, or North Africa later? | |

---

## Section B — Seller workflow today (Q9–Q18)

| # | Question | Answer |
|---|----------|--------|
| Q9 | Typical seller: one Page per product family — always Page, never Group? | Page — owner confirmed |
| Q10 | How many Pages does a medium seller manage? (1 / 3–5 / 10+) | |
| Q11 | Post format split: % video vs % multi-photo vs text-only? | |
| Q12 | After posting, how often do they boost/sponsor? (always / sometimes / rare) | |
| Q13 | Where do buyer messages arrive? (Messenger / comments / WhatsApp) | |
| Q14 | Average time to reply to a buyer message? | |
| Q15 | How is price + delivery price communicated? (copy-paste / template / mental) | |
| Q16 | How is client name + phone captured? (Messenger / notebook / Excel) | |
| Q17 | Which delivery companies are most used in Sétif? (Yalidine / ZR / other) | |
| Q18 | Biggest daily frustration (one thing)? | |

---

## Section C — Facebook / Meta (Q19–Q28)

| # | Question | Answer |
|---|----------|--------|
| Q19 | Sellers use Meta Business Suite today? (yes / no / don't know) | |
| Q20 | Do they boost from phone or desktop? | |
| Q21 | Who pays for boost — seller cash to publicizer, or own card? | |
| Q22 | Must MVP support **text-only** posts too? | |
| Q23 | Must MVP support **link** posts? | |
| Q24 | Must MVP support **photo album** (many images one post)? | Photos + video — owner confirmed |
| Q25 | Live video / Stories in MVP? (yes / later) | |
| Q26 | One Facebook account → many Pages, or one account one Page? | |
| Q27 | Can sellers grant you Page admin, or only OAuth? | |
| Q28 | Meta Developer account created? (date) | Will create — owner |

---

## Section D — MVP v1.0 boundaries (Q29–Q38)

| # | Question | Answer |
|---|----------|--------|
| Q29 | v1.0 = publish to Page only — enough for friend test? | Yes — owner |
| Q30 | v1.0.1 feature priority: Messenger inbox OR Instagram? | |
| Q31 | v1.0.2: boost/sponsor from app OR TikTok? | |
| Q32 | Minimum post types in v1.0: video + multi-photo + ? | |
| Q33 | Can v1.0 ship without scheduling (post now only)? | |
| Q34 | Can v1.0 ship without analytics (views, reach)? | |
| Q35 | Draft posts — save before publish? | |
| Q36 | Edit/delete post after publish from your app? | |
| Q37 | Multiple Pages per seller in v1.0? | |
| Q38 | If publish fails, retry button enough? | |

---

## Section E — Messages and centralization (Q39–Q46)

| # | Question | Answer |
|---|----------|--------|
| Q39 | Goal: posts + Messenger in one app (Facebook level) — target version? | Aspiration even early — owner |
| Q40 | Read Messenger DMs in app — must-have for friend to keep using? | |
| Q41 | Reply to Messenger from app — same version as read? | |
| Q42 | Comment notifications on Page posts — needed when? | |
| Q43 | Canned replies (price, delivery, wilaya list) — when? | |
| Q44 | Auto-extract phone number from message — AI later? | |
| Q45 | WhatsApp in same inbox — which version? | |
| Q46 | What apps does seller open daily? (list in order) | |

---

## Section F — Sponsorship / publicisation (Q47–Q54)

| # | Question | Answer |
|---|----------|--------|
| Q47 | Boost from your app without publicizer — realistic for v1? | **C1 (2026-10-01):** Yes — seller-billed Marketing boost of published Page posts (SPS-81). Not DZD proxy. |
| Q48 | Show boost budget in DZD in app? | **Not C1** — C2 later. C1 uses ad-account currency + derived lifetime total. |
| Q49 | Partner with publicizers as B2B channel? | Deferred (C3 / ops). |
| Q50 | Track which posts were boosted and spend? | C1: `PostBoost` ledger + on-demand status; no insights poller. |
| Q51 | Minimum boost amount sellers use (DZD)? | N/A for C1 (account currency; Meta mins). |
| Q52 | Seller creates ad in Meta or publicizer does everything? | **C1:** Dellali creates Marketing hierarchy; seller Meta billing. Publicizer = C3. |
| Q53 | Payment to you: DZD transfer, cash, USDT? | **C1:** No — seller pays Meta. C3/SPS-63 for proxy money. |
| Q54 | Legal concern level (1–10) for handling ad money? | C1 avoids custody; C3 remains legal-gated (Discovery 5.5). |

---

## Section G — Colis, money, delivery (Q55–Q62)

| # | Question | Answer |
|---|----------|--------|
| Q55 | Track colis status (created → shipped → delivered → paid)? | Important — owner idea |
| Q56 | Dashboard: colis en attente / argent à encaisser? | |
| Q57 | Integrate Yalidine/ZR APIs or manual entry first? | |
| Q58 | Lost colis alerts — how does friend detect today? | |
| Q59 | Link colis to Facebook conversation/post? | |
| Q60 | COD amount reconciliation with delivery company? | |
| Q61 | Wholesale (gros) sellers different workflow than retail? | |
| Q62 | Which version for colis module? (v1.x / v2) | |

---

## Section H — UI, language, distribution (Q63–Q70)

| # | Question | Answer |
|---|----------|--------|
| Q63 | Languages required: FR + AR + EN all three? | Yes — owner |
| Q64 | Default language from phone locale? | |
| Q65 | RTL layout for Arabic — required v1.0? | |
| Q66 | Dark mode needed? | |
| Q67 | Distribution in Sétif: friend network / Facebook groups / souks? | |
| Q68 | APK sideload OK, or Play Store required? | |
| Q69 | Onboarding: video tutorial language? | |
| Q70 | Support channel for beta users (WhatsApp group)? | |

---

## Section I — Technical and data (Q71–Q78)

| # | Question | Answer |
|---|----------|--------|
| Q71 | Store OAuth tokens on your server — OK for sellers? | |
| Q72 | One seller account = one login email/phone? | |
| Q73 | Offline draft when no network? | |
| Q74 | Max video size sellers upload (MB)? | |
| Q75 | Compress video server-side? | |
| Q76 | Where media stored? (S3 / local / Meta only) | |
| Q77 | Backup if Meta bans app? | |
| Q78 | `ecommerce-store-api` link — when and why? | |

---

## Section J — Success, risks, kill criteria (Q79–Q85)

| # | Question | Answer |
|---|----------|--------|
| Q79 | v1.0 success = 1 friend publishes 1 post to 1 Page? | Yes — owner |
| Q80 | How many friends testing before "real" launch? | |
| Q81 | North-star metric (posts/week? colis? GMV?) | |
| Q82 | Pivot if friend says "I'll keep using Facebook app"? | |
| Q83 | Biggest technical fear? | |
| Q84 | Biggest business fear? | |
| Q85 | Hard deadline for v1.0 demo? | |

---

## Owner-recorded workflow (2026-06-10 — from chat)

1. Seller has **Facebook Page** per product family (kitchen, clothes, etc.).
2. **Post** with multiple images or video.
3. **Sponsor/boost** post for reach.
4. **Messenger** inquiries → give price + delivery price.
5. Collect **name + phone**.
6. Create **colis** → hand to **delivery company** (COD).
7. Delivery company delivers → **cash collected**.

**Pain extension:** high-volume sellers lose track of colis and money when delivery systems drop items.

**Validation plan:** Build → give to close e-commerce friend → "tell me what you need" → iterate.
