# AGENTS LOG

This log tracks interactions between users and AI agents (assistants) to maintain context and continuity across sessions.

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
