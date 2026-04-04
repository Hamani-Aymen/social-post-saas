# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-04-04

### Added

- FAANG-tier release management playbook (`docs/release-management.md`).
- Integrated Release Management playbook into `docs/git-workflow.md`.

- `UpdatePostUseCase` for updating post content and schedule (Phase 1 — full CRUD completion).
- `UpdatePostDto` with optional `content` and `scheduledFor` fields for partial updates.
- `PATCH /api/v1/posts/:id` endpoint in `PostsController`.
- Unit tests for `UpdatePostUseCase` (7 test cases covering all business rules).
- E2E tests for `PATCH /api/v1/posts/:id` (content update, schedule toggle, auth, not-found, empty body).
- `update()` method on `PostRepository` interface and `PrismaPostRepository`.
- Offset-based pagination (`page` and `limit`) for `GET /api/v1/posts` endpoint (Phase 2).
- `PaginationParams` and `PaginationMeta` common types.
- `GetPostsQueryDto` for strict pagination query validation.
- Composite B-tree index on `Post(userId, createdAt DESC)` to optimize paginated queries.
- `PostTarget` model to Prisma schema for multi-platform publishing support.
- `PostTargetRepository` and `PrismaPostTargetRepository` implementation.
- `AGENTS_LOG.md` to track AI assistant interactions and decisions.
- `.gitattributes` to enforce LF line endings globally.
- Health check e2e tests in `backend/test/health.e2e-spec.ts`.
- Unit tests for `FindPostById`, `FindPostsByUser`, and `DeletePost` use cases.

### Changed

- Removed all environment variable fallbacks in `main.ts`, `AuthModule`, `JwtStrategy`, and `PrismaService` (switched to `getOrThrow`).
- Configured E2E tests to use a dedicated `.env.test` file via `test/setup-e2e.ts`.
- Updated `JwtStrategy` to strictly require `JWT_SECRET` without fallback.
- Migrated `src/core` to `src/common` to align with NestJS conventions.
- Updated `PrismaService` to use Prisma 7 driver adapters and `ConfigService`.
- Configured global prefix `api` and URI versioning `v1` in `main.ts`.
- Updated `JwtStrategy` with a stronger dev fallback secret.
- Migrated ESLint to flat config (`eslint.config.mjs`) for ESLint v9 support.
- Updated `package.json` scripts to include `test/` directory in linting and formatting.

### Fixed

- CRLF vs LF line ending inconsistencies causing Prettier errors.
- Missing `PostTarget` exports in Prisma Client by regenerating the client.
- Implicit `any` types in `PrismaPostTargetRepository`.
- Broken imports after `core` to `common` migration.
