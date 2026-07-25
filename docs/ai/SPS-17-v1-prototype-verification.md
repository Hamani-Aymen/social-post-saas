# SPS-17 — v1 prototype verification (friend demo)

> **Type:** Non-trivial change verification (prototype merge cleanup).
> **Ticket:** SPS-17
> **Branch:** `feature/SPS-17-v1-prototype`
> **Base:** `develop`
> **Framing:** Friend-demo / prototype per ADR-010 — **not** production Meta.

---

## 1. Goal

Clean up the SPS-17 branch for an honest prototype merge: webhook verify 403, always-on `metaMessageId` dedupe, track `backend/.env.example`, align discovery/catalog drift, evidence in this doc.

---

## 2. ADR-010 framing citations

| Line | Quote                                                                   |
| ---- | ----------------------------------------------------------------------- |
| L25  | Prototype adapter \| `FakeFacebookAdapter`                              |
| L56  | Webhook HMAC `X-Hub-Signature-256` **(when `FACEBOOK_APP_SECRET` set)** |
| L72  | Full core loop demoable on-device today without Meta credentials        |
| L79  | App Review / Live still required before production Meta traffic         |

---

## 3. Code changes

1. `MessengerWebhookController.verify` — `throw new ForbiddenException('Invalid verification token')` (was `return 'forbidden'` → HTTP 200).
2. `ReceiveIncomingMessageUseCase` — always `findByMetaMessageId` (removed truthy `if`).
3. Tests: `messenger-webhook.controller.spec.ts` (challenge + 403); empty-string dedupe with non-empty text in receive spec.
4. `backend/.gitignore` — `!.env.example` after `.env.*`.

---

## 4. Raw evidence pastes

### 4.1 Call-graph (tracked)

```
$ git grep -n "ReceiveIncomingMessageUseCase\|receive-incoming-message" -- .
AGENTS_LOG.md:… (docs)
CHANGELOG.md:… (docs)
backend/src/modules/conversations/application/use-cases/receive-incoming-message.use-case.spec.ts:…
backend/src/modules/conversations/application/use-cases/receive-incoming-message.use-case.ts:…
backend/src/modules/conversations/conversations.module.ts:…
backend/src/modules/conversations/presentation/messenger-webhook.controller.ts:…
docs/adr/ADR-010-facebook-messenger-integration.md:…
docs/features/integrations.md:…
```

**Code callers only:** webhook controller + use-case + spec + module DI. Simulate uses separate `SimulateIncomingMessageUseCase`.

### 4.2 Untracked call-graph

```
$ git ls-files --others --exclude-standard
(no untracked non-ignored files)
```

No additional callers outside tracked tree.

### 4.3 check-ignore BEFORE

```
$ git check-ignore -v backend/.env.example
backend/.gitignore:11:.env.*	backend/.env.example
```

### 4.4 check-ignore AFTER + blast radius

```
$ git check-ignore -v backend/.env.example
backend/.gitignore:12:!.env.example	backend/.env.example
```

(Negation rule matches; file is **not** ignored — see porcelain.)

```
$ git status --porcelain --ignored -- backend/ | findstr /i env
?? backend/.env.example
!! backend/.env
```

**Pass:** only `.env.example` newly trackable; real `.env` still ignored.

### 4.5 Secret-scan before track

```
$ Select-String FACEBOOK_APP_SECRET|MESSENGER_VERIFY_TOKEN backend/.env.example
21:# FACEBOOK_APP_SECRET=
23:# MESSENGER_VERIFY_TOKEN=

$ Select-String "=.{20,}" backend/.env.example
6:DATABASE_URL=postgresql://admin:admin_password@localhost:5433/social_post
8:JWT_SECRET=change-me-in-production
26:# NGROK_DOMAIN=your-static-domain.ngrok-free.dev
28:# FACEBOOK_OAUTH_REDIRECT_URI=https://your-static-domain.ngrok-free.dev/...
```

**Verdict:** No live Meta tokens. Local docker/JWT placeholders + commented ngrok URLs only.

### 4.6 HMAC coupling (explicit)

Tracking `.env.example` with `FACEBOOK_APP_SECRET` **commented** does **not** enable HMAC. Controller still skips signature verify when secret unset. Matches ADR-010 L56. Residual risk: mis-deploy without secret accepts unsigned POSTs.

### 4.7 Doc-drift search

```
$ grep -rn "code gated\|post only" docs/ README.md
docs/product/DISCOVERY_CHECKLIST.md — (updated this session)
docs/product/FEATURE_CATALOG.md — (updated this session; was “Facebook post only”)
```

`integrations.md` L19 “dedupe by metaMessageId” — still accurate; no edit required.

### 4.8 CHANGELOG / AGENTS_LOG before → after

**CHANGELOG L12 (before):**

```
- **SPS-17**: … expanded [`backend/.env.example`](backend/.env.example); runbook + Meta process docs updated.
```

**CHANGELOG (after):** split into tracked `.env.example` Added bullet + tunnel script without false “expanded in git” claim; receive bullet notes HMAC when secret set + always dedupe; Added Fixed/Changed for 403 + cleanup.

**AGENTS_LOG L19 (before):**

```
- Expanded `backend/.env.example`; updated messenger OAuth runbook + Meta operating process
```

**AGENTS_LOG (after):** same session line qualified — “on disk (was gitignored…)”; new session for merge cleanup.

**Bug-claim confirmation:** Neither log claimed verify already returned 403, nor that dedupe lacked the truthy mid guard. No rewrite required for those bullets beyond HMAC “when secret set” clarity on CHANGELOG receive line.

### 4.9 `npm run verify:backend`

_(pasted after run — see §6)_

---

## 5. Residual risks (prototype)

- Plaintext Page / user tokens in Postgres
- HMAC optional until `FACEBOOK_APP_SECRET` set (ADR-010 L56)
- Meta App Review / Live still required for production traffic (ADR-010 L79)
- Flutter inbox/integrations tests still thin vs auth/posts
- Video publish deferred

---

## 6. Verification commands outcome

```
$ npm run verify:backend
> social-post-saas@0.1.0 verify:backend
> cd backend && npm run validate:all

✔ prisma generate
✔ prettier --check
✔ eslint
✔ tsc --noEmit
✔ architecture baseline empty + depcruise (139 modules)
✔ madge — No circular dependency found
✔ jest — Test Suites: 17 passed, 17 total; Tests: 64 passed, 64 total

exit_code: 0
```

Controller + receive specs included (`messenger-webhook.controller.spec.ts`, empty-string dedupe case).
