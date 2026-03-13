## Architecture – social-post-saas

This document describes the high-level architecture of the project and how the main components fit together.

---

## 1. System overview

- **Backend**: NestJS (TypeScript) monolith organized by domains (modules).
- **Frontend**: Flutter application (mobile-first, web-capable) organized by features.
- **Database**: PostgreSQL as the primary source of truth.
- **Cache / async**: Redis for caching, rate limiting, and later background work coordination.
- **Integrations**: External social platforms (e.g., X/Twitter, Facebook, LinkedIn, etc.) accessed via well-defined integration services.

High-level flow:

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

## 2. Functional domains

Planned primary domains (modules/features):

- **Auth**: Authentication, authorization, sessions/tokens, user management basics.
- **Users & accounts**: User profiles, account settings, workspace/team membership.
- **Social accounts**: Connections to external social networks, token storage, permission scopes.
- **Posts & media**: Drafting posts, uploading/attaching media, content validation.
- **Scheduling**: Scheduling posts across multiple platforms and time zones.
- **Publishing & delivery**: Queuing and sending posts, handling retries and failures.
- **Analytics (later)**: Basic metrics (impressions, clicks, engagement) pulled from platforms.
- **Billing (later)**: Plans, subscriptions, limits, and payment provider integrations.

These domains will be reflected in:

- Backend: NestJS modules under `backend/src/modules/`.
- Frontend: Flutter features under `frontend/lib/features/`.

---

## 3. Backend architecture (NestJS)

The backend is a modular NestJS app with:

- `backend/src/main.ts`
  - Bootstraps the Nest application.
  - Applies global pipes (validation), filters (error handling), and interceptors (logging, metrics).
- `backend/src/app.module.ts`
  - Root module importing domain modules and infrastructure modules.
- `backend/src/modules/*`
  - Domain-focused modules such as `auth`, `users`, `posts`, `scheduling`, `integrations`, `billing`.
  - Each module typically contains:
    - Controllers (HTTP layer)
    - Services (business logic)
    - DTOs (input/output contracts)
    - Entities/models (DB layer, if colocated)
    - Providers for integrations (e.g., social APIs)
- `backend/src/common/`
  - Shared artifacts:
    - `dto/` – shared DTOs.
    - `guards/` – auth/role guards.
    - `interceptors/` – logging, timeout, transformation.
    - `filters/` – exception filters.
    - `decorators/` – custom decorators (e.g., current user).
    - `utils/` – small shared helpers.
- `backend/src/config/`
  - Central configuration using `ConfigModule` with validation.
  - Environment-specific settings for DB, Redis, external APIs, and feature flags.
- `backend/src/database/`
  - ORM configuration and migrations for PostgreSQL.

**Key principles:**

- Controllers are thin – they delegate to services.
- Services depend on repositories or well-defined data access layers, not on raw clients scattered across the codebase.
- Cross-cutting concerns (logging, metrics, error translation) are handled via interceptors, filters, and middleware where possible.

---

## 4. Frontend architecture (Flutter)

The Flutter app is organized around features with clear separation of concerns:

- `frontend/lib/main.dart` and `frontend/lib/app.dart`
  - App entrypoints, DI/root providers, routing setup, and theming.
- `frontend/lib/features/*`
  - Feature-first folders, e.g.:
    - `auth/`
    - `posts/`
    - `scheduling/`
    - `settings/`
  - Within each feature (pattern to be detailed in `docs/frontend-flutter.md`), you’ll typically see:
    - `data/` – API clients, repositories, data sources.
    - `domain/` – entities, use-cases, domain-specific logic.
    - `presentation/` – widgets, screens, state notifiers/blocs.
- `frontend/lib/core/`
  - Shared infrastructure:
    - Networking (HTTP client configuration).
    - Error handling models and utilities.
    - Theming and design tokens.
    - Routing/navigation helpers.
    - Localization utilities.

**Key principles:**

- Features own their domain logic; cross-feature dependencies go through well-defined interfaces or shared `common` abstractions.
- State management is consistent across the app (e.g., Riverpod or Bloc; see `docs/frontend-flutter.md`).

---

## 5. Data flow for a scheduled post (example)

1. User drafts a post in the Flutter app (`features/posts/presentation`).
2. The app sends the draft and schedule info to the backend via REST (or gRPC/GraphQL if introduced).
3. Backend validates the input (DTO + validation pipe) and persists it to PostgreSQL.
4. Backend calculates the schedule and enqueues metadata into Redis (or a job queue built atop it).
5. At the scheduled time, a worker or scheduled job:
   - Loads the post and target social accounts.
   - Calls the appropriate integration services to publish.
   - Updates status and stores any platform IDs or errors.
6. Frontend periodically fetches or subscribes to post status updates to show to the user.

This flow must be reflected in:

- Backend:
  - `posts` and `scheduling` modules, plus external `integrations` modules.
  - Database models for posts, schedules, and social accounts.
- Frontend:
  - `posts` and `scheduling` features, with UI to draft, schedule, and monitor posts.

---

## 6. External integrations

External platforms are accessed through dedicated integration services:

- Each platform should have:
  - A provider/service encapsulating HTTP calls and OAuth/token handling.
  - Clear interfaces so that calling code can be tested via mocks.
- Credential storage, token refresh, and permission scopes must follow `docs/security.md`.

Avoid sprinkling direct HTTP calls to social APIs across unrelated modules. Integrations should be **centralized** and **well-tested**.

---

## 7. Observability and reliability (high-level)

Observability should cover:

- Structured logging with correlation IDs where possible.
- Metrics for:
  - Request rates and latencies.
  - Error rates per endpoint.
  - Queue/job backlog length and processing latency.
- Traces (optional, but recommended once scale grows).

Reliability patterns include:

- Timeouts and retries with backoff for external calls.
- Circuit breakers or equivalent patterns around flaky integrations.
- Idempotent operations for scheduled publishing and webhook handling.

Details and concrete recommendations are further elaborated in:

- `docs/backend-nestjs.md`
- `docs/performance-reliability.md`
