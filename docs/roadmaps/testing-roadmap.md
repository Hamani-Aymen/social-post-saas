# Testing Roadmap — Evolutionary Path

> **Trio nav**: You are in `roadmaps/` (phase-gated plans).
> For testing rules (naming, pyramid, coverage targets) → [`reference/testing.md`](../reference/testing.md)

---

## Phase 1 — Unit Tests with Mocks (✅ Current Baseline)

**Scope**: Test the application layer (use cases) in isolation by mocking all infrastructure dependencies.

**Tools**: `jest`, `ts-jest`, NestJS `Test.createTestingModule()`

**What we test now**:
- Use case happy paths and error paths (mocked repositories)
- Domain entity validation logic (pure functions)
- Guard and interceptor behavior (mocked request contexts)

**Learning sources**:
- [Jest Getting Started](https://jestjs.io/docs/getting-started)
- [NestJS Testing Guide](https://docs.nestjs.com/fundamentals/testing)
- Video: [Unit Testing in NestJS — Ariel Weinberger](https://www.youtube.com/watch?v=MkEMqBjJMaU)

---

## Phase 2 — Integration Tests with Real Database (▶ In Progress)

**Goal**: Replace mocked repositories with real database queries against a controlled PostgreSQL instance.

**Why now**: Mocked repositories pass tests while hiding real SQL bugs (missing indexes, constraint violations, N+1 patterns).

**Tools**: `testcontainers` + `@testcontainers/postgresql`

**What to add in Phase 2**:
- `[ ]` Integration tests for `PostsRepository` — test `findAll` with pagination returns correct slices
- `[ ]` Integration tests for `AuthRepository` — test unique email constraint raises the right domain error
- `[ ]` E2E test for `GET /api/v1/posts?page=1&limit=10` — correct pagination meta structure

**Setup strategy**:
1. `testcontainers` spins up a real PostgreSQL Docker container before the test suite.
2. Prisma migrations run against the container.
3. Tests seed minimal data, run, then clean up.
4. Container is destroyed after the suite.

**Learning sources**:
- [Testcontainers for Node.js](https://node.testcontainers.org/)
- [Testcontainers NestJS example — GitHub](https://github.com/testcontainers/testcontainers-node/tree/main/packages/testcontainers/src/test)
- Article: ["Integration Testing with Testcontainers" — LogRocket](https://blog.logrocket.com/integration-testing-nestjs-testcontainers/)

---

## Phase 3 — Contract Testing (⏳ Future)

**Goal**: Ensure the backend JSON contract matches what the Flutter frontend expects.

**Why**: A backend deploy renames `userId` to `user_id`. Flutter breaks silently. Without contract tests, this is caught only in QA or prod.

**Tools**: `Pact` (consumer-driven contract testing) or OpenAPI schema comparison

**What to add in Phase 3**:
- Consumer contract defined by Flutter team: "I expect `GET /posts` to return `{ posts: Post[], meta: PaginationMeta }`"
- Provider verification: the NestJS API runs against the consumer contract in CI

**Learning sources**:
- [Pact Documentation](https://docs.pact.io/)
- [Consumer-Driven Contract Testing — Martin Fowler](https://martinfowler.com/articles/consumerDrivenContracts.html)

---

### 📌 Version Snapshot

| Technology | Version | Migration guide |
|---|---|---|
| Jest | v29.x | https://jestjs.io/docs/upgrading-to-jest29 |
| `@nestjs/testing` | v10.x | https://docs.nestjs.com/migration-guide |
| testcontainers | v10.x | https://github.com/testcontainers/testcontainers-node/blob/main/CHANGELOG.md |

> [!NOTE]
> `testcontainers` v10 introduced breaking changes in how modules are imported (`@testcontainers/postgresql` became a separate package). If upgrading, re-verify the test setup bootstrap file.
