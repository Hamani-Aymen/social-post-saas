## Backend guide – NestJS

This document defines how the NestJS backend should be structured and how to work with PostgreSQL, Redis, and external integrations.

---

## 1. Project structure and layers

Expected backend layout (aligned with DDD + hexagonal principles):

- `backend/src/main.ts`
  - Bootstraps the NestJS application.
  - Configures:
    - Global validation pipe (class-validator).
    - Global exception filters (standard error shape).
    - Global interceptors (logging, timing, maybe metrics).
- `backend/src/app.module.ts`
  - Root module importing:
    - Domain modules under `src/modules/`.
    - Infrastructure modules for config, database, and cache.
- `backend/src/modules/`
  - Feature/domain-focused modules such as:
    - `auth/`
    - `users/`
    - `posts/`
    - `scheduling/`
    - `integrations/`
    - `billing/`
  - Each module should follow a consistent internal layout inspired by Clean/Hexagonal Architecture:
    - `domain/` – entities, value objects, domain services, repository **interfaces**.
    - `application/` – use cases, application services, orchestration logic, using the Result pattern.
    - `infrastructure/` – repository implementations, external clients, BullMQ job definitions.
    - `presentation/` – controllers, DTOs, listeners, HTTP and job entrypoints.
    - `[module].module.ts` – NestJS wiring for this bounded context.
- `backend/src/common/`
  - `dto/` – shared DTOs.
  - `guards/` – authentication/authorization guards.
  - `interceptors/` – logging, transformation, timeout, etc.
  - `filters/` – global or module-scoped exception filters.
  - `decorators/` – custom decorators (e.g., `@CurrentUser()`).
  - `utils/` – small shared utilities.
- `backend/src/config/`
  - Configuration modules and schemas:
    - App config, DB config, Redis config, external API config, etc.
  - Uses `ConfigModule.forRoot()` with a validation schema.
- `backend/src/database/`
  - ORM client and connection setup.
  - Migrations.

---

## 2. Configuration and environment

- Use Nest `ConfigModule` as the single entrypoint for configuration.
- Validate environment variables using a schema (e.g., Joi or Zod).
- Recommended environment files (never commit secrets):
  - `.env.development`
  - `.env.test`
  - `.env.production`
- Example groups of config values:
  - `APP_PORT`, `APP_ENV`
  - `POSTGRES_HOST`, `POSTGRES_PORT`, `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`
  - `REDIS_HOST`, `REDIS_PORT`
  - `JWT_SECRET`, `JWT_EXPIRATION`, refresh token config
  - OAuth credentials for social platforms (stored securely, not in plain `.env` for production).

Access configuration in modules via:

- Dedicated config service wrappers (e.g., `AppConfigService`) rather than ad-hoc string lookups.

---

## 3. PostgreSQL data access

Choose a primary data access strategy (e.g., TypeORM or Prisma) and keep it consistent.

**Guidelines (tool-agnostic):**

- Use migrations as the authoritative source of schema changes.
- Keep domain logic out of entities/models; domain rules live in services or domain-specific classes.
- Prefer repository or data-access classes that:
  - Encapsulate queries.
  - Expose methods that map to domain concepts, not raw SQL.
- Avoid:
  - Scattering raw SQL across the codebase.
  - Direct ORM client usage in controllers.

Entities / models should:

- Live with their module or in a well-structured `database` layer, but with clear ownership.
- Use explicit relations and indexes for performance.

---

## 4. Redis usage, workers, and reliability

Redis is used for:

- Caching (e.g., frequently read data, computed views).
- Rate limiting (e.g., per-user or per-API key).
- **First-class worker reliability**:
  - Coordination for background jobs (e.g., enqueuing scheduled posts).
  - Tracking job state for recovery and retries.

Guidelines:

- Implement a dedicated `RedisModule` and `RedisService`:
  - Wrap raw Redis commands behind methods with clear semantics (e.g., `setCache`, `getCache`, `acquireLock`).
- Standardize:
  - Key naming conventions (prefixes by domain/module).
  - Default TTLs for cached data.
  - Serialization format (JSON with versioning if necessary).
- Workers and jobs:
  - Treat worker reliability as a **first-class concern**:
    - Jobs must be idempotent.
    - Use robust retry policies with backoff.
    - Implement a recovery scanner to detect and handle stuck or failed jobs.

Avoid:

- Direct Redis client usage sprinkled in random modules.
- Hard-coded keys without shared constants.

---

## 5. HTTP API design

- Use RESTful endpoints with clear resource naming and versioning:
  - e.g., `/api/v1/posts`, `/api/v1/accounts`.
- DTOs:
  - Define DTOs in each module’s `dto/` folder.
  - Use `class-validator` decorators for validation.
  - Use `class-transformer` for transformation and whitelisting.
- Error responses:
  - Use a standard error format (e.g., `{ statusCode, error, message, details? }`).
  - Centralize error translation in filters or interceptors.
- Pagination:
  - Use consistent conventions (page/limit or cursor-based) documented here and used across endpoints.

---

## 6. Security

See also `docs/security.md`. Backend-specific highlights:

- Authentication:
  - Central `AuthModule` that handles login, token issuance, and verification.
  - Prefer short-lived access tokens and refresh tokens; document TTLs.
- Authorization:
  - Use Nest guards for role- or permission-based access control.
  - Keep permission checks in guards/services, not sprinkled in controllers.
- Input validation:
  - Global validation pipe with:
    - `whitelist: true`
    - `forbidNonWhitelisted: true` (or documented deviations).
  - Never trust client input; validate and sanitize everything.
- Secrets:
  - Do not log secrets (tokens, passwords, raw OAuth credentials).
  - Do not commit secrets to the repository.

---

## 7. Logging and observability

- Use Nest’s logger or a structured logger (e.g., pino/winston) with:
  - JSON output for production.
  - Correlation IDs for tracing requests across modules.
- Log:
  - Incoming requests (method, path, user, correlation ID).
  - Outgoing calls to external APIs (method, URL, latency, status).
  - Key business events (post scheduled, post published, token refreshed).
  - Errors with enough context to debug but without sensitive data.

Hook these into metrics/tracing systems as described in `docs/performance-reliability.md` when those are introduced.

---

## 8. Testing (backend)

See `docs/testing.md` for details. At a high level:

- Use Jest with Nest testing utilities.
- Test layers:
  - **Unit tests**: services and utilities.
  - **Integration tests**: modules with DB/Redis (using test containers or local instances).
  - **E2E tests**: HTTP-level tests that spin up the full Nest app (possibly with in-memory or test DBs).

Conventions:

- Test files should mirror the source structure (e.g., `src/modules/posts/posts.service.spec.ts` or `test/unit/posts/posts.service.spec.ts`).
- Critical paths (auth, posting, scheduling, billing) should have end-to-end coverage.

