## Testing strategy – social-post-saas

This document describes how testing should be approached across the backend (NestJS) and frontend (Flutter).

---

## 1. Principles

- Tests should be **fast**, **reliable**, and **meaningful**.
- Prefer many small, focused tests over a few overly broad ones.
- Critical business flows (auth, posting, scheduling, billing) must have:
  - Unit coverage for core logic.
  - Integration or E2E coverage for end-to-end behavior.
- Any significant bug fix should be accompanied by at least one test that would have caught it.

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

⚠️ **Important Troubleshooting Note**:
Before running Integration or E2E tests locally, **you MUST ensure the Docker containers are running**.
If the database isn't running, Prisma connection will fail with `P1001` or similar errors.
- Start the DB: `npm run db:up` (or `docker compose up -d`)
- Stop the DB: `npm run db:down`

If you encounter `Cannot read properties of undefined (reading 'user')` (or similar Prisma entity undefined errors) during E2E tests:
- This is often caused by `PrismaService` failing to initialize or complete Dependency Injection.
- Ensure all NestJS decorators (e.g., `@Injectable()`, `@Inject()`) are properly imported from `@nestjs/common`. Missing imports will cause silent DI failures or TS compiler errors.
- Always run `npm run build` or `npm run test` after structural changes to catch missing imports early.

Structure:

- Either:
  - Place tests next to source files (e.g., `posts.service.spec.ts` in the same folder).
  - Or mirror source structure under `backend/test/` with `unit/`, `integration/`, and `e2e/` subfolders.

Minimum expectations (once code exists):

- New modules must include at least:
  - Unit tests for their main services.
  - E2E coverage for public-facing endpoints where practical.

---

## 3. Frontend testing (Flutter)

Tooling:

- `flutter test` for unit and widget tests.
- `integration_test` package for integration tests.

Test types:

1. **Unit tests**
   - Scope: pure Dart logic:
     - State notifiers/blocs.
     - Repositories (with mocked HTTP).
     - Utility functions.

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

