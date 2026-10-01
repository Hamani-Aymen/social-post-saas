# Product Discovery Checklist — Before First Line of Code

> **Purpose:** Every artifact, decision, and concept needed to turn an idea into a buildable product.
> **Rule:** Gate 11 = owner sign-off. Owner validation strategy: **build MVP → friend beta → iterate** (not mandatory 5 interviews upfront).
>
> Companions: [`SCOPE.md`](./SCOPE.md) · [`PRODUCT_DEFINITION.md`](./PRODUCT_DEFINITION.md)

**Last updated:** 2026-07-25

---

## How to use this file

| Symbol | Meaning                                                   |
| ------ | --------------------------------------------------------- |
| ✅     | Answered / documented (may still need validation)         |
| 🟡     | Partially answered — needs owner input                    |
| ❌     | Not answered — blocker or should be answered before code  |
| ⏭     | Explicitly deferred (documented in `SCOPE.md` won't list) |

**Status key:** This checklist is honest about gaps. Agents MUST NOT mark ✅ without owner confirmation.

---

## The 11 gates (overview)

```mermaid
flowchart TD
  G0[Gate0_IdeaClarity] --> G1[Gate1_ProblemValidation]
  G1 --> G2[Gate2_MarketAndCompetition]
  G2 --> G3[Gate3_SolutionAndPositioning]
  G3 --> G4[Gate4_BusinessModel]
  G4 --> G5[Gate5_LegalRegulatory]
  G5 --> G6[Gate6_TechnicalFeasibility]
  G6 --> G7[Gate7_MVP_Scope]
  G7 --> G8[Gate8_UserJourneyAndRequirements]
  G8 --> G9[Gate9_MetricsAndValidationPlan]
  G9 --> G10[Gate10_ConceptualArchitecture]
  G10 --> G11[Gate11_ReadyToBuild]
  G11 --> Code[First line of code]
```

---

## Gate 0 — Idea clarity

| #   | Question / artifact                  | Document                   | Status                                      |
| --- | ------------------------------------ | -------------------------- | ------------------------------------------- |
| 0.1 | One-sentence product description     | `PRODUCT_DEFINITION.md` §1 | ✅                                          |
| 0.2 | Who is it for? (primary persona)     | `PRODUCT_DEFINITION.md` §3 | ✅ Sétif/El Eulma e-commerce; gros + détail |
| 0.3 | What pain does it solve? (ranked)    | `PRODUCT_DEFINITION.md` §1 | ✅                                          |
| 0.4 | What is the 5-year vision?           | `PRODUCT_DEFINITION.md` §2 | ✅                                          |
| 0.5 | What is explicitly NOT this product? | `SCOPE.md` won't list      | ✅                                          |
| 0.6 | Why now? Why you?                    | —                          | ❌                                          |
| 0.7 | Assumptions log (with test plan)     | § Assumptions below        | 🟡                                          |

---

## Gate 1 — Problem validation

| #   | Question / artifact          | Document                         | Status                               |
| --- | ---------------------------- | -------------------------------- | ------------------------------------ |
| 1.1 | Seller workflow documented   | `WORKSHOP_QUESTIONS.md` workflow | ✅ owner 2026-06-10                  |
| 1.2 | Validation plan              | Owner override                   | ✅ build → friend beta → iterate     |
| 1.3 | First beta tester identified | Q4 in workshop                   | 🟡 close e-commerce friend           |
| 1.4 | Market geography             | Sétif / El Eulma                 | ✅                                   |
| 1.5 | Formal interviews ≥5         | —                                | ⏭ owner declined — use beta instead |
| 1.6 | Remaining Q9–Q85             | `WORKSHOP_QUESTIONS.md`          | 🟡 in progress                       |

> **Owner rule:** Universal/simple workflow; learn from shipping to friends in Sétif, not pre-build interviews.

---

## Gate 2 — Market and competition

| #   | Question / artifact                                            | Document                     | Status                  |
| --- | -------------------------------------------------------------- | ---------------------------- | ----------------------- |
| 2.1 | Direct competitors listed                                      | `PRODUCT_DEFINITION.md` §5   | ✅                      |
| 2.2 | Indirect substitutes (manual, publicizers, native apps)        | §5                           | 🟡                      |
| 2.3 | Positioning statement ("For X who Y, we Z unlike W")           | —                            | ❌                      |
| 2.4 | Differentiation — why not COPEX / Watsy / Meta Business Suite? | §5                           | 🟡                      |
| 2.5 | TAM / SAM / SOM (rough numbers for Algeria)                    | —                            | ❌                      |
| 2.6 | Market entry wedge (smallest valuable slice)                   | `SCOPE.md`                   | ✅ — Facebook-only post |
| 2.7 | Inspiration products (Pakistan, Volz)                          | `PRODUCT_DEFINITION.md` §5–6 | ✅                      |

---

## Gate 3 — Solution and positioning

| #   | Question / artifact                    | Document                                | Status                                                                 |
| --- | -------------------------------------- | --------------------------------------- | ---------------------------------------------------------------------- |
| 3.1 | Core value proposition (one paragraph) | —                                       | 🟡 — implied, not written as pitch                                     |
| 3.2 | Jobs-to-be-done table                  | `PRODUCT_DEFINITION.md` §4              | ✅                                                                     |
| 3.3 | MVP wedge choice (A/B/C/D)             | `PRODUCT_DEFINITION.md` §8 / `SCOPE.md` | ✅ — A present + receive (Facebook Page + Messenger; owner 2026-07-20) |
| 3.4 | Platform rollout order                 | `SCOPE.md`                              | ✅ — v1.0 Facebook only                                                |
| 3.5 | UI language                            | Owner 2026-06-10                        | ✅ **French + Arabic + English** (all three)                           |
| 3.6 | Mobile-only vs web later               | `SCOPE.md`                              | ✅ — Android first                                                     |

---

## Gate 4 — Business model

| #   | Question / artifact                                         | Document             | Status                  |
| --- | ----------------------------------------------------------- | -------------------- | ----------------------- |
| 4.1 | Revenue model (subscription / per-post / ads margin / free) | `SCOPE.md` § Revenue | 🟡 — "maybe free first" |
| 4.2 | Pricing tiers and limits                                    | —                    | ❌                      |
| 4.3 | Who pays in MVP? (seller vs publicizer)                     | —                    | ❌                      |
| 4.4 | Unit economics sketch (API costs, hosting, support)         | —                    | ❌                      |
| 4.5 | Free tier limits to control cost                            | —                    | ❌                      |
| 4.6 | Path to revenue (month 3 / 6 / 12)                          | —                    | ❌                      |

---

## Gate 5 — Legal and regulatory

| #   | Question / artifact                                           | Document                   | Status                             |
| --- | ------------------------------------------------------------- | -------------------------- | ---------------------------------- |
| 5.1 | Launch without company (owner intent)                         | `SCOPE.md`                 | ✅ — informal launch OK for owner  |
| 5.2 | When to register RC / SARL?                                   | —                          | ❌                                 |
| 5.3 | Meta Platform Terms / Developer Policy compliance             | —                          | ❌ — need review before production |
| 5.4 | User data (OAuth tokens) — storage, retention, deletion       | —                          | ❌                                 |
| 5.5 | USDT / ads **proxy** legality (**C3**, not C1)              | `PRODUCT_DEFINITION.md` §8; SPS-63 | 🟡 — acknowledged, not reviewed; **C1 does not greenlight USDT** |
| 5.6 | Consumer protection / refund policy (if handling money later) | —                          | ⏭                                 |
| 5.7 | Privacy policy + terms of service (app store)                 | —                          | ❌                                 |

---

## Gate 6 — Technical feasibility

| #   | Question / artifact                                    | Document                    | Status                                                       |
| --- | ------------------------------------------------------ | --------------------------- | ------------------------------------------------------------ |
| 6.1 | Facebook Page video publish via Graph API              | `PRODUCT_DEFINITION.md` §9  | ✅ — feasible                                                |
| 6.2 | Meta Developer App + App Review timeline               | § Meta onboarding           | 🟡 — owner needs help; steps documented                      |
| 6.3 | Required permissions list (`pages_manage_posts`, etc.) | —                           | ❌                                                           |
| 6.4 | Facebook Page vs Profile — which do sellers use?       | Owner answers §1            | ✅ Page                                                      |
| 6.5 | Video + photo format constraints                       | SPS-41 verification         | ✅ — photos ≤5 MiB JPEG/PNG/WebP; video ≤25 MiB MP4/MOV; XOR |
| 6.6 | Rate limits and error handling                         | reference docs              | 🟡 — generic patterns exist                                  |
| 6.7 | Instagram / TikTok feasibility (deferred platforms)    | §9                          | ✅ — documented for later                                    |
| 6.8 | Solo dev + learning repo constraints                   | `learning-roadmap.md`       | ✅                                                           |
| 6.9 | Sister repo integration feasibility                    | `PRODUCT_DEFINITION.md` §10 | 🟡 — path known, API not mapped                              |

---

## Gate 7 — MVP scope (MoSCoW)

| #   | Question / artifact                         | Document                          | Status                  |
| --- | ------------------------------------------- | --------------------------------- | ----------------------- |
| 7.1 | Must / Should / Could / Won't               | `SCOPE.md` + `FEATURE_CATALOG.md` | ✅                      |
| 7.2 | MVP platform: **Facebook only** (v1.0)      | `SCOPE.md`                        | ✅ (2026-06-10 tighten) |
| 7.3 | MVP asset: multiple photos **or** one video | `SCOPE.md`                        | ✅ owner (XOR; SPS-41)  |
| 7.4 | Publish to Page vs Group vs Profile         | Owner answers §1                  | ✅ Page                 |
| 7.5 | Scheduling in MVP?                          | `SCOPE.md`                        | ✅ — No                 |
| 7.6 | Multi-user / teams in MVP?                  | `SCOPE.md`                        | ✅ — No                 |

### MVP phasing (owner 2026-06-10)

| Version  | Scope                                                                     |
| -------- | ------------------------------------------------------------------------- |
| **v1.0** | Facebook Page — publish **multiple photos or one video** — sync — Android |
| v1.0.1   | Instagram (same Meta OAuth family)                                        |
| v1.0.2   | TikTok                                                                    |
| v1.1     | Scheduled publish (Phase 3)                                               |
| v1.2     | Unified inbox                                                             |
| v2.0     | Ads proxy, store integration, AI                                          |

---

## Gate 8 — User journey and requirements

| #   | Question / artifact                                 | Document                   | Status                            |
| --- | --------------------------------------------------- | -------------------------- | --------------------------------- |
| 8.1 | Happy-path user journey (step by step)              | § Journey below            | 🟡 — draft                        |
| 8.2 | User stories with acceptance criteria               | —                          | ❌                                |
| 8.3 | Edge cases (token expired, publish failed, no Page) | —                          | ❌                                |
| 8.4 | Onboarding flow (first-time seller)                 | —                          | ❌                                |
| 8.5 | Error messages sellers understand (FR/AR)           | —                          | ❌                                |
| 8.6 | PRD or feature spec for v1.0                        | `features/integrations.md` | 🟡 — target API, not requirements |

### Draft happy path (Facebook-only v1.0 — needs owner review)

1. Seller installs Android app.
2. Registers / logs in.
3. Connects Facebook (OAuth) — grants Page access.
4. Creates post, attaches product video.
5. Taps **Publish to Facebook**.
6. Sees status: publishing → published (or failed + reason).
7. Opens Facebook app to verify post appears on Page.

---

## Gate 9 — Metrics and validation plan

| #   | Question / artifact                     | Document   | Status                                   |
| --- | --------------------------------------- | ---------- | ---------------------------------------- |
| 9.1 | North-star metric for MVP               | —          | ❌                                       |
| 9.2 | Engineering success criteria            | `SCOPE.md` | ✅                                       |
| 9.3 | Product validation criteria             | Owner      | ✅ 1 friend × 1 post × 1 Page = v1.0 win |
| 9.4 | How to find first 10 beta users         | —          | ❌                                       |
| 9.5 | Feedback channel (WhatsApp group, form) | —          | ❌                                       |
| 9.6 | Kill criteria (when to pivot)           | —          | ❌                                       |

---

## Gate 10 — Conceptual architecture (no code yet)

| #    | Question / artifact                                 | Document                                                      | Status                       |
| ---- | --------------------------------------------------- | ------------------------------------------------------------- | ---------------------------- |
| 10.1 | System context diagram                              | `learning/architecture.md`                                    | 🟡 — generic                 |
| 10.2 | Bounded contexts (posts, integrations, auth)        | `learning/ddd.md`                                             | ✅ patterns                  |
| 10.3 | Adapter pattern per platform                        | `features/integrations.md`                                    | 🟡                           |
| 10.4 | Data model sketch (Post, PostTarget, SocialAccount) | Prisma schema exists                                          | 🟡 — may change for Facebook |
| 10.5 | Security model (JWT + OAuth token storage)          | `features/auth.md`                                            | 🟡                           |
| 10.6 | ADR for Facebook as v1.0 platform                   | [`ADR-010`](../adr/ADR-010-facebook-messenger-integration.md) | ✅                           |
| 10.7 | Mock vs real API strategy for dev                   | —                                                             | ❌                           |

---

## Gate 11 — Ready to build (sign-off)

All must be true before implementation branch:

| #    | Criterion                                                                | Status                                                                                |
| ---- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------- |
| 11.1 | `SCOPE.md` MVP is unambiguous (one platform, one asset type, one action) | ✅ — Facebook Page + Messenger present+receive (multi-photo **or** one video; SPS-41) |
| 11.2 | Validation plan accepted                                                 | ✅ friend beta override                                                               |
| 11.3 | Meta Developer account exists or owner committed to create               | ✅ — Development mode + runbook; App Review still open for production traffic         |
| 11.4 | Facebook target surface decided (Page / Group)                           | ✅ — Facebook **Page** (owner 2026-07-20)                                             |
| 11.5 | User journey + acceptance criteria written                               | ✅ — ADR-010 + PRODUCT_ROADMAP + SPS-41 verification contract                         |
| 11.6 | Assumptions log reviewed                                                 | ✅ — single-instance / residual risks in SPS-41 verification                          |
| 11.7 | Owner says "start coding"                                                | ✅ — SPS-17 prototype on `feature/SPS-17-v1-prototype`                                |
| 11.8 | Workshop Q1–Q85 complete                                                 | ⏭ **paused** — see [`WORKSHOP_QUESTIONS.md`](./WORKSHOP_QUESTIONS.md)                |

---

## Assumptions log (test before code)

| ID  | Assumption                                               | Test how                                         | Status      |
| --- | -------------------------------------------------------- | ------------------------------------------------ | ----------- |
| A1  | Sellers want cross-posting enough to use a new app       | Interview 5 sellers; offer manual concierge test | ❌ untested |
| A2  | Facebook Page is the right first surface (not IG/TikTok) | Ask sellers which channel drives most sales      | ❌ untested |
| A3  | Video is the right first asset (not photo)               | Observe what sellers post most                   | ❌ untested |
| A4  | Sellers have a Facebook Page (not only Profile)          | Survey                                           | ❌ untested |
| A5  | OAuth flow is acceptable (vs "send video to admin")      | Prototype on paper                               | ❌ untested |
| A6  | Free MVP is enough to get adoption                       | Launch + measure                                 | ⏭          |
| A7  | Meta App Review can be completed in reasonable time      | Apply and track                                  | ❌ untested |
| A8  | Solo dev can ship FB publish in Phase 2                  | Estimate after ADR-004                           | ❌ untested |

---

## Document map — what to produce when

| Phase             | Documents                                                   | We have?                                                 |
| ----------------- | ----------------------------------------------------------- | -------------------------------------------------------- |
| Vision            | `PRODUCT_DEFINITION.md`                                     | ✅                                                       |
| Scope guard       | `SCOPE.md`                                                  | ✅                                                       |
| Discovery tracker | `DISCOVERY_CHECKLIST.md` (this file)                        | ✅                                                       |
| Version plan      | `PRODUCT_ROADMAP.md`, `FEATURE_CATALOG.md`, `VERSIONING.md` | ✅                                                       |
| Feature spec      | `features/integrations.md` + **user stories**               | 🟡 partial                                               |
| Platform decision | ADR-010 (Facebook + Messenger)                              | ✅                                                       |
| Legal             | Privacy policy, ToS drafts                                  | ❌                                                       |
| Validation        | Interview notes, assumption test results                    | ❌ — friend-beta path                                    |
| Architecture      | ADR-010 + `integrations.md`                                 | ✅                                                       |
| Implementation    | Code                                                        | ✅ — SPS-17 prototype (friend-demo); not production Meta |

---

## What was missing from the first workshop (honest gap list)

1. **No seller interviews** — entire problem validation gate empty.
2. **No positioning statement** — why you vs Meta Business Suite (free from Meta)?
3. **No Facebook-specific decisions** — Page vs Group vs Profile; personal vs business seller.
4. **No UI language decision** — Algeria sellers often use French + Darija.
5. **No user stories with acceptance criteria** — only high-level journeys.
6. **No Meta developer onboarding plan** — App Review is a schedule risk.
7. **No beta user acquisition plan** — how first 10 sellers find you.
8. **No kill/pivot criteria** — when to stop or change wedge.
9. **No north-star metric** — what single number proves MVP works.
10. **No video spec** — what formats Facebook accepts; what sellers actually export from phones.
11. **Business model left vague** — free forever vs freemium vs paid from day 1.
12. **ADR for Facebook** — platform choice should be recorded when locked.

---

## Next workshop session — questions for product owner

Answer these in chat or directly in this file (§ Owner answers below):

1. Do your target sellers use a **Facebook Page**, a **Group**, or **Profile** for selling?
2. What language should the app use first — **French**, **Arabic**, **both**?
3. Have you talked to any sellers yet? If yes, what did they say? If no, can you name 3 people to interview?
4. For MVP validation: is **1 seller publishing 1 video to 1 Facebook Page** enough to call v1.0 success?
5. Do you have (or will you create) a **Meta Developer** account this week?
6. Photo posts in v1.0, or **video only**?
7. Why would a seller use your app instead of posting direct in Facebook app? (one sentence)

### Owner answers (2026-06-10)

| #   | Answer                                                                               |
| --- | ------------------------------------------------------------------------------------ |
| 1   | **Facebook Page** (not Group/Profile)                                                |
| 2   | **French + Arabic** UI                                                               |
| 3   | **1–2 informal seller chats** — need more (target ≥5 per Gate 1)                     |
| 4   | _TBD_ — owner to confirm minimum bar                                                 |
| 5   | **Need help** — Meta Developer account not created yet (see § Meta onboarding below) |
| 6   | **Video + multiple photos** (carousel/album — higher API complexity than video-only) |
| 7   | _TBD_ — why use app vs native Facebook?                                              |

### Meta Developer onboarding (owner needs help)

1. Go to [developers.facebook.com](https://developers.facebook.com/) → create developer account (personal FB login).
2. **Create App** → type **Business** → name it (e.g. "Social Post Algeria").
3. Add products: **Facebook Login** + **Pages API** (for Page posting).
4. Settings → Basic: note **App ID** and **App Secret** (never commit secrets).
5. Facebook Login → Settings: add valid OAuth redirect URI (your API callback URL).
6. **Development mode:** only app admins/testers can OAuth — enough for MVP build.
7. **App Review:** before public launch, request `pages_manage_posts`, `pages_read_engagement`, `pages_show_list` (exact list in ADR-004 when written).
8. Link a **Facebook Page** you admin to test publish.

Docs: [Graph API — Page Videos](https://developers.facebook.com/docs/graph-api/reference/page/videos/) · [Page Photo Posts](https://developers.facebook.com/docs/graph-api/reference/page/photos/)

---

## Learning sources — product discovery (not just coding)

- [The Mom Test](https://momtestbook.com/) — how to interview without leading questions
- [Lean Canvas](https://leanstack.com/lean-canvas) — one-page business model
- [Jobs to Be Done](https://jtbd.info/) — outcome-focused requirements
- [Shape Up](https://basecamp.com/shapeup) — appetite, scope hammering, circuit breaker
- Meta: [Graph API — Page Video Posts](https://developers.facebook.com/docs/graph-api/reference/page/videos/)
