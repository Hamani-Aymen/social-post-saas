## social-post-saas

NestJS + Flutter SaaS for composing, scheduling, and publishing social media posts, backed by PostgreSQL and Redis.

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
- **Result pattern** (planned):
  - Type-safe success/error handling across the application layer.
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
  - `docs/roadmaps/learning-roadmap.md` – **8-week phased learning plan and phase gates** (mandatory read)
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
2. `docs/roadmaps/learning-roadmap.md` ← **read this second** — defines the active phase and what is in/out of scope
3. `docs/learning/architecture.md`
4. `docs/reference/coding-standards.md`
5. `docs/reference/backend-nestjs.md` and/or `docs/reference/frontend-flutter.md` (depending on what you touch)
6. `docs/reference/testing.md`

If you cannot follow these documents, **do not make changes**.

When you propose a plan or submit a change, you should be able to explicitly state:

- Which of the above docs you read.
- Which sections apply to your change.
- How your change keeps backend, frontend, tests, and docs in sync.

---

## Quickstart (placeholder)

Until the actual app code and tooling are added, this section outlines the intended direction.

- Backend (NestJS)
  - `cd backend`
  - Install dependencies, configure environment (`.env.development`), run migrations, then `npm run start:dev`.
- Frontend (Flutter)
  - `cd frontend`
  - `flutter pub get`, configure environment, then `flutter run`.

Exact commands, environment variables, and scripts will be documented in:

- `docs/reference/backend-nestjs.md`
- `docs/reference/frontend-flutter.md`
- `docs/reference/testing.md`

---

## Contributing

See `CONTRIBUTING.md` for:

- Branching model and review expectations
- Required tests and linters to run before pushing
- Documentation requirements for new features or architectural changes

---

## License

License information will be added before the project is made public.

