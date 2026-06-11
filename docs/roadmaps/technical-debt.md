# Technical Debt & Future Improvements

This document tracks known technical debt, minor issues, and planned improvements that are **not blockers** but should be revisited in future phases.

Items here were discovered during code reviews, implementation sessions, or architectural discussions. Each item includes context on **why** it was deferred and **when** it should be addressed.

---

## Posts Module

### 1. `updatedAt` set in both use case and repository

- **Discovered**: 2026-04-03 (Code Review — UpdatePost CRUD)
- **Severity**: Low
- **Description**: When updating a post, `updatedAt` is set to `new Date()` in both the `UpdatePostUseCase` (line 78, building the entity) and `PrismaPostRepository.update()` (line 98, in the Prisma `data` object). The two timestamps could differ by a few milliseconds.
- **Impact**: Harmless in practice. The DB value (from the repository) wins since that's what gets persisted.
- **Recommended fix**: Either:
  - Let the DB handle it via Prisma's `@updatedAt` directive in `schema.prisma`, OR
  - Use the entity's timestamp in the repository (`post.updatedAt`) instead of `new Date()`.
- **When**: Phase 2 cleanup or next time `Post` entity is modified.
- **Files**: [update-post.use-case.ts](backend/src/modules/posts/application/use-cases/update-post.use-case.ts#L78), [prisma-post.repository.ts](backend/src/modules/posts/secondary-adapters/prisma-post.repository.ts#L98)

### ~~2. String-based error matching in controller~~ — ✅ Resolved 2026-06-01

- **Resolution**: `AppError` + `unwrapResult()`; typed errors (`PostNotFoundError`, etc.). See ADR-002.

### 3. Status recalculation may override PUBLISHED

- **Discovered**: 2026-04-03 (Code Review — UpdatePost CRUD)
- **Severity**: Low
- **Description**: `UpdatePostUseCase` recalculates status purely based on `scheduledFor`: if present → `SCHEDULED`, if absent → `DRAFT`. This means if a post is currently `PUBLISHED` and the user updates its content (without touching `scheduledFor`), the status would remain based on the existing `scheduledFor` value — but if `scheduledFor` is `null` (common for published posts), it would reset to `DRAFT`.
- **Impact**: No impact today — there is no publishing flow in Phase 1. Posts can only be `DRAFT` or `SCHEDULED`.
- **Recommended fix**: When a publishing flow exists, the status recalculation logic needs to account for the `PUBLISHED` state:
  ```typescript
  // Don't downgrade PUBLISHED posts to DRAFT
  if (existing.status === 'PUBLISHED' && !hasScheduleUpdate) {
    newStatus = 'PUBLISHED';
  }
  ```
- **When**: When the publishing/posting flow is implemented (likely Phase 3+).
- **Files**: [update-post.use-case.ts](backend/src/modules/posts/application/use-cases/update-post.use-case.ts#L75)

---

## Root Configuration

### ~~4. Root `package.json` needs cleanup~~ — ✅ Resolved 2026-04-04

- **Resolved**: 2026-04-04 (branch `feature/SPS-18-improve-documentation`)
- **Resolution**:
  - Replaced 282-line bloated `package.json` with a clean 40-line monorepo manifest.
  - Moved 250 transitive deps from `dependencies` to nothing (they were never direct deps).
  - Added all missing scripts: `prepare`, `commit`, `lint:backend`, `test:backend`, `build:backend`, `format:check:backend`.
  - Added `lint-staged` config at root (removed it from `backend/package.json` where it was never used).
  - Added `commitizen` config (`cz-conventional-changelog`).
  - `"prepare": "husky"` — correct Husky v9 initialization (replaces deprecated `husky install`).
  - Version corrected from `1.0.0` → `0.1.0`.

---

## How to Use This Document

- **Adding items**: When a code review or implementation uncovers a non-blocking issue, add it here with discovery date, severity, description, and recommended timing.
- **Resolving items**: When an item is fixed, move it to a "Resolved" section at the bottom (or delete it) and note the resolution date and PR.
- **Agents**: Check this document during your pre-flight checklist if working on related modules.

---

## Resolved (2026-06-01 — Product roadmap + pre-v1 refactors)

### Result pattern + hexagonal folder names

- **Resolution**: Full `AppError` hierarchy, `common/domain/result.ts`, `unwrapResult()` in controllers. Renamed `presentation/` → `primary-adapters/`, `infrastructure/` → `secondary-adapters/`. ADR-002, ADR-003.

### OAuth state store in memory

- **Description**: Platform OAuth `state` is stored in a process-local `Map` (integrations module — stashed spike; rewrite for Meta/TikTok).
- **When to revisit**: Phase 3 — Redis-backed state for multi-instance deployments.
