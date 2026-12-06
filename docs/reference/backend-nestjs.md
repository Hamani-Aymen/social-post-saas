# Backend — Rules & Conventions (NestJS)

> **Trio nav**: You are in `reference/` (rules).
> For architecture theory → [`learning/architecture.md`](../learning/architecture.md)
> For domain building block rules → [`reference/domain-patterns.md`](./domain-patterns.md)
> For database rules → [`reference/database.md`](./database.md)

> [!NOTE]
> **Current phase: Phase 2 — Real Backend Thinking.**
> Rate limiting, pagination, and request logging are now active requirements. See [`roadmaps/learning-roadmap.md`](../roadmaps/learning-roadmap.md) for full Phase 2 scope.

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
  - Each module should follow a strict internal layout enforcing Clean Architecture (see ADR-003):
    - `domain/` – entities, value objects, domain errors, repository **interfaces**. Zero external imports here.
    - `application/` – use cases, orchestration logic, using `Result` + `AppError` from `common/domain/`.
    - `infrastructure/` – repository implementations (Prisma), external API clients, OAuth adapters, Socket.IO adapters. *(Target rename: `secondary-adapters/` when modules multiply — deferred; do not rename preemptively.)*
    - `presentation/` – controllers, DTOs, HTTP/WS gateways. Thin layer that delegates to use cases. *(Target rename: `primary-adapters/` — same deferral.)*
    - `[module].module.ts` – NestJS wiring for this bounded context.

  **The Dependency Rule:** Inner layers (domain, application) must never import from outer layers (`infrastructure` / `presentation`). No NestJS decorators in `domain/`.

- `backend/src/common/` (Migrated from `core/` to align with NestJS conventions)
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

- Use Nest `ConfigModule.forRoot({ isGlobal: true, validate })` as the single entrypoint.
- Validate environment at **boot** with [`backend/src/config/env.validation.ts`](../../backend/src/config/env.validation.ts) (`class-validator` + `class-transformer` — not Joi).
- Access config in providers via `ConfigService` (`get` / `getOrThrow`). Do **not** read `process.env` in injectable services/controllers/adapters.
- **Exception:** Nest `@Module()` decorators cannot inject `ConfigService`. [`conversations.module.ts`](../../backend/src/modules/conversations/conversations.module.ts) may read `process.env.APP_ENV` only to gate `DevSimulatorController`. Production preload is [`load-env.ts`](../../backend/src/config/load-env.ts) as the **first** import in `main.ts` (before `AppModule`); do not rely on `app.module` for dotenv. `APP_ENV` is still validated by `ConfigModule.forRoot({ validate })`.
- Required at boot: `APP_PORT` (integer **1–65535**, strict digit strings only), `APP_ENV` (`development` \| `production` \| `test`), `DATABASE_URL`, `JWT_SECRET`, `JWT_ACCESS_EXPIRATION`.
- When `FACEBOOK_ADAPTER=real`, `FACEBOOK_APP_SECRET` is **required at boot** (and webhook receive still fail-closes at runtime if missing).
- Other Meta/OAuth vars (`FACEBOOK_PAGE_*`, `FACEBOOK_USER_ACCESS_TOKEN`, `FACEBOOK_APP_ID`, `FACEBOOK_OAUTH_REDIRECT_URI`, `MESSENGER_VERIFY_TOKEN`, `NGROK_DOMAIN`) may be empty so `FACEBOOK_ADAPTER=fake` still starts. **`FACEBOOK_APP_SECRET` is not in this “may be empty” set** when adapter is `real`.
- Defaults: `FACEBOOK_ADAPTER` unset → treated as `fake`; `VIDEO_PUBLISH_ENABLED` and `INBOX_REALTIME_ENABLED` unset/`''`/`true`/`1` → enabled; `false`/`0` → off; other strings **fail boot**. Same token set for both kill switches; restart required. See [ADR-013](../adr/ADR-013-inbox-realtime-websocket.md) (SPS-76 implemented).
- `validate()` merges the validated schema onto the original config object so undeclared env keys remain available via `ConfigService`.
- Template: [`backend/.env.example`](../../backend/.env.example) (never commit real secrets).

Access pattern:

```ts
constructor(private readonly config: ConfigService) {}
const port = this.config.getOrThrow<number>('APP_PORT');
```

After `NestFactory.create`, bootstrap code uses `app.get(ConfigService)` for `APP_PORT` / `APP_ENV` (see `main.ts`).

---

## 3. PostgreSQL data access

### ORM Decision: Prisma

**Chosen tool**: [Prisma](https://www.prisma.io/)

**Why Prisma?**

| Criterion         | Prisma                                                       | TypeORM                                                      |
| ----------------- | ------------------------------------------------------------ | ------------------------------------------------------------ |
| Type safety       | ✅ Fully generated client — no `any`, no surprises           | ⚠️ Decorators-based, still has gaps                          |
| Schema definition | ✅ Single `schema.prisma` file — readable by anyone          | ❌ Scattered across entity classes                           |
| Migrations        | ✅ `prisma migrate dev` — auto-generates SQL, easy to review | ⚠️ More manual, error-prone at scale                         |
| Learning curve    | ✅ Gentler — schema → client is very direct                  | ❌ More concepts upfront (decorators, `getRepository`, etc.) |
| Ecosystem         | ✅ Growing fast, excellent docs                              | ✅ Mature, more NestJS examples                              |

**Why not TypeORM?**  
TypeORM is perfectly valid and has first-class NestJS support. It was not chosen here because the decorator-heavy approach adds cognitive overhead when you are learning Clean Architecture at the same time (the entity class blends DB concerns with domain concerns). Prisma keeps them cleanly separated.

**Why not raw SQL (e.g., `pg` driver + queries)?**  
Too low level for this phase. Raw SQL is faster to execute but removes the type-safety layer. It belongs to Phase 3+ when you're intentionally optimizing bottlenecks.

**Sources to read and understand this decision:**

- [Prisma vs TypeORM – official comparison](https://www.prisma.io/docs/orm/more/comparisons/prisma-and-typeorm)
- [Prisma quickstart guide](https://www.prisma.io/docs/getting-started/quickstart-prismaPostgres)
- [NestJS official Prisma recipe](https://docs.nestjs.com/recipes/prisma)
- ByteByteGo: [SQL vs NoSQL](https://www.youtube.com/watch?v=_Ss42Vb1SU4) — understand _why_ PostgreSQL here

---

**Guidelines (Prisma-specific):**

- Use `prisma migrate dev` (never edit migration files manually unless you really know why).
- **SPS-81 / ADR-014 exception:** boost tables ship raw CHECKs, partial uniques, and triggers in SQL. **Never `prisma db push`** on this schema — it drops those guards. Apply with `prisma migrate deploy` (or `migrate dev` when authoring). Integration tests must use migrate, not push.
- Keep domain logic out of Prisma models — a Prisma model is a DB record, not a domain entity. Map it to a domain class in your repository implementation.
- Prefer repository or data-access classes that:
  - Encapsulate Prisma queries.
  - Expose methods that map to domain concepts, not raw Prisma calls.
- Avoid:
  - Using `PrismaClient` directly in controllers or use-cases.
  - Scattering `prisma.user.findMany(...)` calls across the codebase.
- **Mappers & Domain Isolation**: Do not leak Prisma's auto-generated types into the Domain or Application layers. An `infrastructure` repository should query via Prisma, and use a `Mapper` to construct and return pure Domain Entities to the caller. Prisma models are DB records, not entities.
- **Troubleshooting Prisma 7 & Type Errors**:
  - Prisma 7 requires driver adapters (e.g., `@prisma/adapter-pg` + `pg`) to configure the database connection rather than the old `datasources.db.url` approach.
  - If you see a TypeScript error like `Object literal may only specify known properties, and 'datasources' does not exist in type 'Subset<PrismaClientOptions, PrismaClientOptions>'`, it typically means:
    1. You need to run `npx prisma generate` so Prisma can generate the client options types correctly.
    2. You need to use the `adapter` property in `PrismaClient` constructor instead.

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
  - **Phase 2 Standard**: Offset-based pagination via query params (`page` and `limit`).
  - DTOs should define strict defaults (e.g., `page=1, limit=20`) using `@IsOptional()`, `@Type(() => Number)`, and `@Min()`.
  - Response shape must always include a `meta` property conforming to the `PaginationMeta` interface in `common/types/pagination.types.ts`:
    ```json
    {
      "posts": [...],
      "meta": { "total": 100, "page": 1, "limit": 20, "totalPages": 5 }
    }
    ```
  - Cursor-based pagination is deferred to Phase 3 for specific high-volume feeds.

---

## 6. Security

See also [`reference/security.md`](./security.md). Backend-specific highlights:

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

Hook these into metrics/tracing systems as described in [`reference/performance.md`](./performance.md) when those are introduced. For theory on structured logging and Correlation IDs, see [`learning/observability.md`](../learning/observability.md).

---

## 8. Testing (backend)

See [`reference/testing.md`](./testing.md) for details. At a high level:

- Use Jest with Nest testing utilities.
- Test layers:
  - **Unit tests**: services and utilities.
  - **Integration tests**: modules with DB/Redis (using test containers or local instances).
  - **E2E tests**: HTTP-level tests that spin up the full Nest app (possibly with in-memory or test DBs).

Conventions: Follow naming rules from [`reference/coding-standards.md`](./coding-standards.md).

---

## 9. Phase Status Summary

| Concern                  | Phase 1 ✅ | Phase 2 ▶ (now)                      | Phase 3 ⏳             |
| ------------------------ | ---------- | ------------------------------------ | ---------------------- |
| Auth (JWT access tokens) | ✅ Done    | Refresh tokens                       | —                      |
| Pagination               | —          | ✅ Active — offset-based             | Cursor-based for feeds |
| DB Indexes               | —          | ✅ Active — add for frequent queries | Profile + optimize     |
| Rate Limiting            | —          | ✅ Active — per-IP on auth routes    | Redis-backed per-user  |
| Request Logging          | —          | ✅ Active — Correlation IDs          | —                      |
| Redis Caching            | —          | —                                    | ✅ Phase 3             |
| Background Jobs          | —          | —                                    | ✅ Phase 3             |

---

## 10. OpenAPI export (v0.2)

Committed spec: [`backend/openapi/openapi.json`](../../backend/openapi/openapi.json).

Regenerate after controller/DTO changes:

```bash
cd backend
npm run openapi:export
```

- Swagger UI (dev): `http://localhost:<APP_PORT>/api/docs`
- Shared config: `src/common/swagger/swagger.config.ts`
- Export script uses Nest preview mode (no live DB required)
