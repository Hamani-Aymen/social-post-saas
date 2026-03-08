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

### Key Context for Future Agents
- **Phase 1** is now complete. The backend is wired with URI versioning (`v1`) and global prefix (`api`).
- **PostTarget** is now part of the Prisma schema and has a working repository implementation.
- **Line Endings** are enforced as **LF** via `.gitattributes` and `.prettierrc`.
- **Prisma 7** is used, requiring driver adapters in `PrismaService`.
- **Common** utilities are in `src/common/` (formerly `core/`).

## Session: 2026-03-08 (Professional Engineering Workflow Implementation)

### Summary
Established a mature engineering workflow by integrating Jira-prefixed commits, Husky hooks, and automated versioning. Optimized the repository's git hygiene by fixing a corrupted `.gitignore`.

### Major Interactions & Decisions

- **User**: Requested a professional workflow including Jira integration, PR templates, and automation.
- **Agent Response**: Identified that the root workspace lacked essential dev tooling.
- **Decision**: 
  - Initialized a root `package.json` for monorepo-wide devDependencies.
  - Implemented **commitlint** to enforce the `<JIRA-KEY> <type>(scope): description` pattern.
  - Configured **Husky** with `pre-commit` (lint-staged) and `commit-msg` (commitlint) hooks.
  - Added **standard-version** for automated `CHANGELOG.md` updates and semantic versioning.
  - Created a detailed `docs/git-workflow.md` and updated `AGENTS.md` and `CONTRIBUTING.md` to enforce the new standards.
  - Resolved a "8000 files for commit" issue by fixing a corrupted root `.gitignore` file that was failing to exclude `node_modules`.

### Key Context for Future Agents
- **Jira Key Requirement**: All commits MUST start with a Jira issue key (e.g., `SP-24`).
- **Branch Naming**: Branches MUST follow the `<type>/<JIRA-KEY>-<description>` format.
- **Pre-commit Automation**: Code in `backend/` is automatically linted and formatted on commit via `lint-staged`.
- **Release Script**: Use `npm run release` from the root to automate version bumps and changelog updates.
