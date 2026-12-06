# Dellali — Facebook publishing and Messenger for Algerian sellers

An Android-first portfolio prototype for **Algerian e-commerce sellers**: publish photo or video posts to a **Facebook Page** and handle Messenger conversations from one app.

**Status:** Working prototype, not a hosted service. Meta production access requires App Review beyond the development/tester path.

**Stack:** NestJS · TypeScript · Prisma · PostgreSQL · Flutter (Bloc) · Meta Graph API

[![PR Checks](https://github.com/Hamani-Aymen/social-post-saas/actions/workflows/pr-checks.yml/badge.svg)](https://github.com/Hamani-Aymen/social-post-saas/actions/workflows/pr-checks.yml)

**Scope:** [`docs/product/SCOPE.md`](docs/product/SCOPE.md) · **Roadmap:** [`docs/product/PRODUCT_ROADMAP.md`](docs/product/PRODUCT_ROADMAP.md)

---

## Quick start

### Backend

```bash
cd backend
cp .env.example .env   # set APP_PORT, DATABASE_URL, JWT_SECRET, JWT_ACCESS_EXPIRATION
npm ci
npx prisma generate
npm run db:migrate:deploy   # Postgres must be up
npm run start:dev
```

API: `http://localhost:3000/api/v1` · Swagger: `http://localhost:3000/api/docs`

### Android (emulator)

```bash
cd frontend
flutter pub get
flutter run   # default API_BASE_URL=http://10.0.2.2:3000/api/v1
```

### Verify

```bash
npm run verify:backend          # from repo root
cd frontend && flutter analyze && flutter test
```

Release APK requires HTTPS — see [`frontend/README.md`](frontend/README.md).

---

## Implemented vs planned

| Area | Status |
| ---- | ------ |
| Auth (JWT register/login) | Implemented |
| Posts CRUD + Facebook photo / video publish | Implemented (prototype; Meta App Review path separate) |
| Facebook Login OAuth + Page connect + Messenger webhook/inbox | Implemented (dev / tester path) |
| Flutter Android app (FR/AR/EN) | Implemented |
| PR CI (`validate:all` + Flutter analyze/test) | Implemented |
| Redis / BullMQ / scheduled publish | **Not started** — learning Phase 3 / product v1.1 |
| Instagram / TikTok | Planned v1.0.1 / v1.0.2 |
| Public hosted demo | Not available — run locally |
| Catalog / checkout product link | Idea only — not wired |

## Known gaps

- Meta production traffic needs App Review / Business Verification beyond Development access.
- Release Android builds must pass `--dart-define=API_BASE_URL=https://…` (HTTP cleartext is debug-only).
- No multi-instance / S3 media story yet (tracked separately).

---

## Architecture (short)

Hexagonal Nest modules (`domain` / `application` / `infrastructure` / `presentation`), `Result` + `AppError` (ADR-002), Meta Graph via `GraphHttpClient` (ADR-012), Flutter Bloc (ADR-004).

Key decisions: [`docs/adr/`](docs/adr/) · architecture notes: [`docs/learning/architecture.md`](docs/learning/architecture.md)

Engineering patterns (hexagonal / DDD Nest) were studied from the public [ecommerce-store-api](https://github.com/raouf-b-dev/ecommerce-store-api) reference — **not** a dependency of this repo.

```mermaid
flowchart LR
  user[Seller] --> flutter[FlutterAndroid]
  flutter --> api[NestAPI]
  api --> pg[PostgreSQL]
  api --> meta[MetaGraph]
```

---

## How this is built

Developed with **AI coding agents (Cursor)** under a docs-first **plan → approve → implement → review** loop. Humans own product and architecture decisions, approval, review, and all git commits. Agents draft code and docs; CI and `npm run verify:backend` catch many mistakes. Agents can be wrong — see the Graph photo postmortem under [`docs/operational/incidents/`](docs/operational/incidents/).

Details: [`docs/ai/AI_USAGE.md`](docs/ai/AI_USAGE.md) · [`AGENTS.md`](AGENTS.md)

---

## Contributing

See [`CONTRIBUTING.md`](CONTRIBUTING.md). This portfolio repository is not accepting external code contributions.

## Security

See [`SECURITY.md`](SECURITY.md). Never commit `backend/.env` or Meta tokens.

## License and reuse

This project is published publicly for portfolio, educational inspection, and engineering review. Its original code is not offered under an open-source license. All rights are reserved unless explicit permission is granted.

GitHub's [Terms of Service](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service#5-license-grant-to-other-users) permit users to view and fork public repositories through GitHub. These platform permissions do not grant a general right to reuse, modify, redistribute, or incorporate the original code into other projects beyond the rights allowed by those terms.

Third-party components, dependencies, and assets remain subject to their respective licenses. For permission to reuse original project code, contact [Hamani Aymen](https://github.com/Hamani-Aymen).

Removing the MIT license from the current version does not revoke rights already granted to recipients of earlier MIT-licensed versions.
