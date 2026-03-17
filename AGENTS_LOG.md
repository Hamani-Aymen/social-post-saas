# AGENTS LOG

This log tracks interactions between users and AI agents (assistants) to maintain context and continuity across sessions.

---

## Session: 2026-03-17 (CI/CD Quality Gates & Agent Restrictions)

### Summary

The agent audited and rewrote the entire quality gate pipeline after PR #6 merged with failing CI. All Husky hooks, GitHub Actions CI, and documentation were updated to enforce code quality at every stage.

### Major Interactions & Decisions

- **Root Cause Analysis**:
  - PR #6 merged despite failing CI because: (1) pre-commit hook used `|| true` on all commands, making it useless, (2) pre-push only ran tests but not lint, (3) GitHub cannot block merge without branch protection (not available on free plan).

- **Husky Hooks Rewritten**:
  - `.husky/pre-commit`: Now uses strict `lint-staged` (no `|| true`). Commits are aborted if lint/format errors are found.
  - `.husky/pre-push`: Now runs 3 gates → branch protection, `npm run lint`, `npm run test` from `backend/`. Push is aborted if any gate fails.
  - `.husky/commit-msg`: Unchanged (already working correctly with commitlint).

- **GitHub Actions CI Upgraded** (`.github/workflows/pr-checks.yml`):
  - Node.js upgraded from 20 to 22 (current LTS, fixes deprecation warning).
  - Added `npm run format:check` step (read-only Prettier check).
  - Added concurrency control to cancel in-flight runs for same PR.
  - Added `--forceExit` to Jest for clean CI shutdown.

- **Agent Git Ban**:
  - `AGENTS.md` updated: agents are **strictly forbidden** from running **any** git commands (`git add`, `git commit`, `git push`, `git checkout`, `git merge`, `git rebase`, `git stash`, etc.) — even if the user asks. Agents may only modify file contents.
  - `docs/git-workflow.md` fully rewritten to document the defense-in-depth pipeline and agent restrictions.

- **Backend `package.json`**: Added `format:check` script (`prettier --check`) for CI use.

### Key Context for Future Agents

- **Defense-in-depth pipeline**: pre-commit (lint-staged) → commit-msg (commitlint) → pre-push (lint + test) → CI (format check + lint + test) → PR template checklist.
- **No GitHub branch protection**: CI is informational only. Husky hooks are the primary enforcement mechanism.
- **CRITICAL**: Agents must NEVER run ANY git commands. No `git add`, `git commit`, `git push`, `git checkout`, or any other git command. Agents may only modify file contents. The human developer handles all version control.
- The human developer must always create a feature branch before making changes. Never work directly on `develop` or `main`.

---

## Session: 2026-03-13 / 2026-03-14 (Phase 2 Pagination Implementation)

### Summary

The agent successfully implemented offset-based pagination (`page` and `limit`) for the `GET /api/v1/posts` endpoint as part of **Phase 2**.

### Major Interactions & Decisions

- **Security Hardening**:
  - Removed **ALL** environment variable fallbacks across the backend (`main.ts`, `AuthModule`, `JwtStrategy`, `PrismaService`).
  - Switched to `config.getOrThrow<T>()` to ensure the application fails immediately if critical configuration is missing.
  - Implemented a negative verification protocol: verified that unsetting `JWT_SECRET` or `DATABASE_URL` causes E2E tests to fail as expected.
- **Test Environment**:
  - Created `.env.test` for E2E tests.
  - Implemented `test/setup-e2e.ts` to load the test environment before the NestJS application bootstraps, ensuring zero reliance on production or dev fallbacks during testing.

### Key Context for Future Agents

- **Pagination Standard**: All future paginated endpoints should use `GetPostsQueryDto`'s pattern and return the `PaginationMeta` shape attached to the response payload.
- **E2E Tests**: Remember that `enableVersioning` must be called on the test NestApplication explicitly, because the test suite does not use `main.ts` for setup.
- **Local Dev Secret Match**: Keep JWT fallback secrets synchronized across the codebase to avoid silent 401 test issues.

---

## Session: 2026-03-07 (Phase 1 Completion & Fixes)

### Summary

The agent successfully completed Phase 1 requirements by fixing architectural boundaries, resolving linter issues, and wiring the NestJS backend according to project standards.

### Major Interactions & Decisions

- **User**: Noticed Phase 1 was incomplete and asked for a completion fix.
- **Agent Response**: Identified several missing pieces:
  - `core/` should be `common/`.
  - `main.ts` was missing global pipes, prefixing, and versioning.
  - `PrismaService` was outdated for Prisma 7.
  - `PostTarget` entity was documented but not in the Prisma schema.
  - Missing unit tests for posts use cases.
- **Decision**: Migrated `core` to `common`, updated `main.ts`, fixed `PrismaService`, added `PostTarget` to `schema.prisma`, and implemented its repository.

- **User**: Reported `␍` (CRLF) linter errors from Prettier.
- **Agent Response**: Identified the mismatch between Windows CRLF and Prettier's default LF.
- **Decision**: Updated `.prettierrc` with `endOfLine: lf`, created `.gitattributes` to enforce LF globally, and reformatted all files.

- **User**: Pointed out persistent `#problems_and_diagnostics` related to `PostTarget` in `PrismaPostTargetRepository`.
- **Agent Response**: Identified that the IDE's Prisma Client types were out of sync.
- **Decision**: Ran `npx prisma generate`, updated imports to use explicit `@prisma/client` types, and verified with `npx tsc --noEmit`.

- **User**: Requested a `CHANGELOG.md` and `AGENTS_LOG.md` to track history and AI decisions.
- **Decision**: Created both files and incorporated them into the project's documentation flow.

### Key Context for Future Agents

- **Phase 1** is now complete. The backend is wired with URI versioning (`v1`) and global prefix (`api`).
- **PostTarget** is now part of the Prisma schema and has a working repository implementation.
- **Line Endings** are enforced as **LF** via `.gitattributes` and `.prettierrc`.
- **Prisma 7** is used, requiring driver adapters in `PrismaService`.
- **Common** utilities are in `src/common/` (formerly `core/`).
