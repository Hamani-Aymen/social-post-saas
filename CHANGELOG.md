# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- `PostTarget` model to Prisma schema for multi-platform publishing support.
- `PostTargetRepository` and `PrismaPostTargetRepository` implementation.
- `AGENTS_LOG.md` to track AI assistant interactions and decisions.
- `.gitattributes` to enforce LF line endings globally.
- Health check e2e tests in `backend/test/health.e2e-spec.ts`.
- Unit tests for `FindPostById`, `FindPostsByUser`, and `DeletePost` use cases.

### Changed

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
