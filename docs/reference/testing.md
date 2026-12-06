# Testing — Rules & Conventions

> **Trio nav**: You are in `reference/` (rules).
> For testing evolution roadmap (Phase 1 → testcontainers → contract testing) → [`roadmaps/testing-roadmap.md`](../roadmaps/testing-roadmap.md)

> [!NOTE]
> **Current Phase 2 testing priorities**: Integration tests for paginated list endpoints. E2E coverage for rate-limited auth routes. See section 2 for specifics.

> [!NOTE]
> **Learning sources**: [Jest Docs](https://jestjs.io/docs/getting-started) · [NestJS Testing](https://docs.nestjs.com/fundamentals/testing) · [Testcontainers for Node](https://node.testcontainers.org/)

---

## 1. Principles

- Tests should be **fast**, **reliable**, and **meaningful**.
- Prefer many small, focused tests over a few overly broad ones.
- Critical business flows (auth, posting, scheduling, billing) must have:
  - Unit coverage for core logic.
  - Integration or E2E coverage for end-to-end behavior.
- Any significant bug fix should be accompanied by at least one test that would have caught it.
- **The Testing Philosophy**:
  - **Deterministic**: Tests must not rely on random values, current time (`Date.now()`), or real external network calls.
  - **Fast**: Fast test suites are ran often.
  - **Independent**: Tests must run in isolation without depending on shared mutable state.

---

## 2. Backend testing (NestJS)

Tooling:

- Jest + NestJS testing utilities.

Test types:

1. **Unit tests**
   - Scope: individual services, utilities, guards, and pure functions.
   - Isolation: mock dependencies (repositories, external services, Redis).
   - Examples:
     - Post scheduling logic given various time zones.
     - Rate limit calculations.
     - Permission checks for accessing a workspace resource.

2. **Integration tests**
   - Scope: interactions between modules and the database/Redis.
   - Use test databases and Redis instances (e.g., via docker/testcontainers).
   - Examples:
     - Creating a user and linking a social account.
     - Scheduling a post and verifying the correct records/queues are created.

3. **End-to-end (E2E) tests**
   - Scope: full HTTP stack with a running Nest app.
   - Use HTTP requests against the app to verify real responses.
   - Examples:
     - Register → login → create post → schedule → verify status.

> [!WARNING]
> **Docker must be running before integration or E2E tests.**
> Start: `npm run db:up` (or `docker compose up -d`).
> Stop: `npm run db:down`.
> If the database isn't running, Prisma will fail with `P1001`. If you see `Cannot read properties of undefined (reading 'user')`, this is typically a Prisma DI initialization issue — ensure all NestJS decorators are properly imported from `@nestjs/common`.

**SPS-81 PostBoost DB invariants (Slice 1 / 1.1):**

- Path: `backend/test/integration/post-boost-db-invariants.integration-spec.ts`
- Build DB with **`npx prisma migrate deploy` only** — never `prisma db push` (raw CHECKs/triggers/partial indexes would be dropped).
- Prefer `DATABASE_URL_TEST` (setup derives `…/social_post_test` when unset). Host must be `localhost` / `127.0.0.1`. DB name must contain `test`, **or** set `SPS_INTEGRATION_ALLOW_DEV_DB=1`.
- Create throwaway DB once: `node scripts/ensure-integration-db.js`.
- Harness creates `sps_runtime` with `SPS_RUNTIME_PASSWORD` (local default) **before** migrate; migration only GRANTs if the role exists (no password in migration SQL). `migrate deploy` uses `DATABASE_URL_TEST`.
- Run (PowerShell): `node scripts/ensure-integration-db.js; $env:RUN_DB_INTEGRATION='1'; npm run test:integration:db`
- Without `RUN_DB_INTEGRATION=1` the suite is skipped (so `validate:all` unit Jest stays DB-free).
- Assertions connect as **`sps_runtime`**; admin proves append-only **trigger** independently of GRANT.
- Evidence target: full Slice 1.1 suite (**19** tests) with constraint-name / SQLSTATE asserts — not the old 15/15 figure.

Structure:

- Either:
  - Place unit/integration tests next to source files inside `__tests__` directories (e.g., `__tests__/posts.service.spec.ts`).
  - Keep E2E tests at the project root under `backend/test/e2e/`.
  - Keep Postgres invariant / migrate-deploy integration specs under `backend/test/integration/`.

**Test Naming Rules**:
Follow Arrange-Act-Assert and use descriptive descriptions:

```typescript
describe('[ClassName or FeatureName]', () => {
  describe('[methodName()]()', () => {
    it('[expected outcome] when [condition]', () => { ... });
  });
});
```

Minimum expectations (once code exists):

- New modules must include at least:
  - Unit tests for their main services.
  - E2E coverage for public-facing endpoints where practical.

---

## 3. Frontend testing (Flutter)

Tooling:

- `flutter test` for unit and widget tests.
- `integration_test` package for integration tests.

### get_it test isolation (ADR-009)

| Layer                          | Rule                                                                         |
| ------------------------------ | ---------------------------------------------------------------------------- |
| **Cubit unit tests**           | `AuthCubit(FakeLoginUseCase())` via constructor — **never** `GetIt.instance` |
| **Use case unit tests**        | Fake repository ports                                                        |
| **Widget / integration tests** | If using GetIt, call `GetIt.instance.reset()` in `setUp` and `tearDown`      |
| **Repository tests**           | Mock generated API client or Dio; test mappers separately                    |

Test types:

1. **Unit tests**
   - Scope: use cases, Cubits (fake use cases), mappers, repositories (mocked HTTP/API).

2. **Widget tests**
   - Scope: individual widgets and screens.
   - Examples:
     - Post composer screen (validation, enabling/disabling buttons).
     - Schedule picker (displaying and selecting time zones).
     - Login form (error messages, loading states).

3. **Integration tests**
   - Scope: user flows across multiple screens.
   - Examples:
     - Log in → link social account → schedule a test post.
     - Navigate between tabs and preserve state.

Structure:

- `frontend/test/`:
  - Unit and widget tests, grouped by feature.
- `frontend/integration_test/`:
  - Integration tests for cross-screen flows.

---

## 4. Coverage and quality gates (target)

Once the codebase is more mature, we aim for:

- **Backend**: >= 80% line and branch coverage on critical modules (auth, posts, scheduling).
- **Frontend**: >= 70–80% coverage on core features; higher for critical flows.

CI (once configured) should:

- Run all tests.
- Optionally enforce minimum coverage thresholds.

---

## 5. Expectations for contributors and agents

Whenever you change behavior:

- Add or update unit tests that cover the logic you modified.
- Add or update higher-level tests (integration/E2E/widget) if:
  - User-visible behavior changes.
  - A cross-module flow is impacted.

When you open a PR or propose a change, explicitly state:

- Which tests you added or updated.
- How they relate to the code you changed.
- If you intentionally skipped tests for any part, why (this should be rare and documented).
