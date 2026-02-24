## social-post-saas

NestJS + Flutter SaaS for composing, scheduling, and publishing social media posts, backed by PostgreSQL and Redis.

This repository is intentionally designed to follow **high-end engineering practices** for architecture, testing, security, and performance.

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
- `README.md` – You are here
- `CONTRIBUTING.md` – How to work on this project
- `AGENTS.md` – **Mandatory guide for AI assistants and automation**

---

## For humans and AI assistants (READ FIRST)

**Any human contributor _or_ automated agent MUST read the following _before_ planning or editing anything in this repository:**

1. `AGENTS.md`
2. `docs/architecture.md`
3. `docs/coding-standards.md`
4. `docs/backend-nestjs.md` and/or `docs/frontend-flutter.md` (depending on what you touch)
5. `docs/testing.md`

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

- `docs/backend-nestjs.md`
- `docs/frontend-flutter.md`
- `docs/testing.md`

---

## Contributing

See `CONTRIBUTING.md` for:

- Branching model and review expectations
- Required tests and linters to run before pushing
- Documentation requirements for new features or architectural changes

---

## License

License information will be added before the project is made public.

