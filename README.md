## social-post-saas

NestJS + Flutter app for **Algerian e-commerce sellers** — centralized social posting from one app. **v1.0 MVP: Facebook Page** (video + multi-photo), Android; Instagram/TikTok in v1.0.1+. Long-term vision includes inbox, ad boosting, and automation. Backed by PostgreSQL; Redis/BullMQ per learning phase gates.

**Product scope:** [`docs/product/SCOPE.md`](docs/product/SCOPE.md) · **Vision:** [`docs/product/PRODUCT_DEFINITION.md`](docs/product/PRODUCT_DEFINITION.md)

This repository is intentionally designed to follow **high-end engineering practices** for architecture, testing, security, performance, and worker reliability.

---

## Key features (target architecture)

### Architecture & design

- **Domain-Driven Design (DDD)** with clear boundaries between:
  - Domain (entities, value objects, domain services)
  - Application (use cases, orchestrating domain logic)
  - Infrastructure (PostgreSQL, Redis, external APIs, workers)
  - Presentation (NestJS controllers, background job handlers)
- **Hexagonal / Ports & Adapters**:
  - Domain and application code depend on abstractions, not concrete tools.
  - Infrastructure (e.g., Postgres repositories, Redis caches, BullMQ workers) plug in via adapters.
- **Clean Architecture principles**:
  - Core business logic independent from frameworks.
  - Frameworks (NestJS, BullMQ, TypeORM/ORM, Redis client) are delivery details.
- **Result pattern**:
  - Type-safe success/error handling across the application layer (`AppError`, operational flag).
  - Consistent error mapping at the HTTP boundary.

### Technology stack

- **Backend**: NestJS (TypeScript) with modular, DDD-friendly structure.
- **Database**: PostgreSQL as the system of record, with migrations.
- **Cache / workers**: Redis + BullMQ for:
  - Background jobs (e.g., publishing, recovery scans).
  - Idempotency and distributed locking for critical flows.
- **Frontend**: Flutter app (mobile-first, web-capable).
- **Tooling**:
  - ESLint + Prettier, Husky pre-commit hooks for backend.
  - Dart analyzer and formatter for frontend.
  - Jest for backend tests, Flutter test suite for frontend.

### Quality assurance

- Jest-based unit, integration, and E2E tests for backend.
- Flutter unit, widget, and integration tests for key user flows.
- Documentation-driven development:
  - Architecture, coding standards, testing, and security captured in `docs/`.
  - Agents and contributors must align changes with documentation.

### Advanced engineering focus

- **Strict idempotency** for worker flows (e.g., scheduled publishing) using Redis and job metadata.
- Background **recovery scanners** to detect and compensate failed or stuck jobs.
- Clear separation between:
  - Commands (state-changing operations, often via jobs).
  - Queries (fast, read-optimized access, potentially using caching).

### Security & best practices

- JWT-based or equivalent authentication (documented in `docs/reference/security.md`).
- Input validation via DTOs and Nest validation pipes.
- Strong environment configuration and secret handling.
- Rate limiting and safe defaults for HTTP security headers.

### Engineering & DevOps (direction)

- GitHub Issues + Projects + Labels as lightweight project management.
- Husky + lint-staged (documented in `docs/reference/coding-standards.md`) to keep backend commits clean.
- CI-ready structure (tests, linting, and coverage scripts are defined for backend once dependencies are installed).

---

## Stack overview

- **Backend**: NestJS (TypeScript), modular architecture
- **Frontend**: Flutter (mobile-first, web-capable)
- **Database**: PostgreSQL
- **Cache / async**: Redis (caching, rate limiting, later queues)

High-level data flow:

```mermaid
flowchart LR
  user[User] --> flutter[FlutterApp]
  flutter --> api[BackendAPI(NestJS)]
  api --> pg[PostgreSQL]
  api --> redis[Redis]
  api --> ext[ExternalAPIs (social platforms)]
  redis <--> jobs[BackgroundWorkers]
```

---

## Repository layout

Planned structure (will evolve as the product grows):

- `backend/` – NestJS application, database migrations, backend tests
- `frontend/` – Flutter application, UI, domain logic, frontend tests
- `docs/` – Architecture, coding standards, testing, security, performance
  - `docs/roadmaps/learning-roadmap.md` – **Learning phase gates** (mandatory read)
  - `docs/product/PRODUCT_ROADMAP.md` – **Versioned API + Android deliverables** (v0.1 → v1.0)
- `CHANGELOG.md` – Tracks project versioning and history.
- `AGENTS_LOG.md` – Tracks AI agent interactions, decisions, and session context.
- `AGENTS.md` – Mandatory pre-flight checklist for AI assistants and bots.
- `README.md` – You are here
- `CONTRIBUTING.md` – How to work on this project
- `AGENTS.md` – **Mandatory guide for AI assistants and automation**

---

## For humans and AI assistants (READ FIRST)

**Any human contributor _or_ automated agent MUST read the following _before_ planning or editing anything in this repository:**

1. `AGENTS.md`
2. `docs/roadmaps/learning-roadmap.md` — learning phase gates (Redis, BullMQ, etc.)
3. `docs/product/PRODUCT_ROADMAP.md` — what to ship next (API + app per version)
4. `docs/learning/architecture.md`
5. `docs/reference/coding-standards.md`
6. `docs/reference/backend-nestjs.md` and/or `docs/reference/frontend-flutter.md` (depending on what you touch)
7. `docs/reference/testing.md`

If you cannot follow these documents, **do not make changes**.

When you propose a plan or submit a change, you should be able to explicitly state:

- Which of the above docs you read.
- Which sections apply to your change.
- How your change keeps backend, frontend, tests, and docs in sync.

---

## Quickstart

### Backend (NestJS)

```bash
cd backend
npm install
# Copy and configure .env (APP_PORT, DATABASE_URL, JWT_SECRET, etc.)
# After Postgres is up: apply migrations (do not auto-migrate on start:dev)
npm run db:migrate:deploy
# npm run db:migrate:status  # optional check
npm run start:dev
# Meta OAuth / Messenger webhooks (Nest + static ngrok):
# npm run start:dev:tunnel
```

API base: `http://localhost:<APP_PORT>/api/v1`

### Frontend (Flutter — from v0.2)

The Android app lives under `frontend/`. Stack decisions: [ADR-004](docs/adr/ADR-004-flutter-state-management-bloc.md) (Bloc), [ADR-005](docs/adr/ADR-005-flutter-v02-client-stack.md) (Dio, secure storage).

```bash
cd frontend
flutter pub get
# Android emulator (default API_BASE_URL):
flutter run
# Physical phone on same Wi‑Fi (replace with your PC LAN IP):
flutter run --dart-define=API_BASE_URL=http://192.168.x.x:3000/api/v1
```

Ensure the backend is running and reachable at the URL you pass. See [`docs/reference/frontend-flutter.md`](docs/reference/frontend-flutter.md).

**Current product version:** v1.0 in planning (Facebook Page publish + Android). See [`docs/product/PRODUCT_ROADMAP.md`](docs/product/PRODUCT_ROADMAP.md).

Details: [`docs/reference/backend-nestjs.md`](docs/reference/backend-nestjs.md), [`docs/reference/frontend-flutter.md`](docs/reference/frontend-flutter.md), [`docs/reference/testing.md`](docs/reference/testing.md).

---

## Contributing

See `CONTRIBUTING.md` for:

- Branching model and review expectations
- Required tests and linters to run before pushing
- Documentation requirements for new features or architectural changes

---

## License

License information will be added before the project is made public.
