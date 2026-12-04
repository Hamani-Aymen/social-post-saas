# Coding Standards — Rules & Conventions

> **Trio nav**: You are in `reference/` (rules).
> For error handling theory → [`learning/error-handling.md`](../learning/error-handling.md)
> For DDD building block rules → [`reference/domain-patterns.md`](./domain-patterns.md)

---

> [!NOTE]
> **Learning sources**: [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html) · [Conventional Commits spec](https://www.conventionalcommits.org/) · [Google TypeScript Style Guide](https://google.github.io/styleguide/tsguide.html)

---

## 1. General principles

- **Consistency over cleverness**: follow established patterns in this repo.
- **Small, focused changes**: prefer small PRs that are easy to review and test.
- **Tests and docs first-class**: behavior changes should be reflected in tests and documentation.

Any deviation from these standards should be clearly justified in the PR description and, when long-lived, documented in this file or related docs.

---

## 2. Backend (TypeScript + NestJS)

### 2.1 Language and style

- Use **TypeScript** with:
  - `strict` mode enabled in `tsconfig.json` (once created).
  - Explicit types where it improves clarity; allow inference where obvious.
- Naming:
  - Classes and constructors: `PascalCase`.
  - Functions, methods, variables: `camelCase`.
  - Enums: `PascalCase` with `SCREAMING_SNAKE_CASE` members or `PascalCase` members (be consistent).
  - DTOs: suffix with `Dto`.
  - Interfaces: descriptive names without mandatory `I` prefix (e.g., `UserRepository`).

### 2.2 File and folder structure

- Align with `docs/reference/backend-nestjs.md`:
  - `backend/src/modules/<domain>/`
    - `domain/` (Entities, Value Objects, Domain Errors)
    - `application/` (UseCases, DTOs)
    - `infrastructure/` (Repositories, DB clients)
    - `primary-adapters/` (controllers, DTOs)
    - `secondary-adapters/` (Prisma, external clients)
  - Shared pieces in `backend/src/common/domain/` (`Result`, `AppError`, domain errors).
- Avoid deep nesting where not needed; prefer clear, discoverable locations.

### 2.3 Error handling and The Result Pattern

- **The Result Pattern**: Every method/usecase that can fail must return `Result<T, AppError>` instead of throwing. This applies heavily to the Application and Domain layers.
  - Return `Result.ok(data)` or `ok(data)` on success; `Result.fail(error)` or `fail(error)` on failure.
  - Controllers use `unwrapResult()` from `common/utils/http-result.util.ts` — no string matching on `error.message`.
- Never swallow errors silently.
- Use explicit, typed exceptions that extend a base `AppError`.
  - Domain errors are expected (`isOperational: true`).
  - Infrastructure errors are unexpected (`isOperational: false`).
- Log:
  - Contextually useful data (IDs, key parameters) without secrets.
  - Errors with stack traces in development and structured data in production.

### 2.4 Dependencies and imports

- Prefer importing from **module barrels** or well-defined entrypoints, not deep internal paths of other modules.
- Avoid:
  - Circular dependencies between modules.
  - Multiple competing libraries for the same concern (e.g., multiple HTTP clients).

Any new dependency must be:

- Justified in the PR description.
- Mentioned in the relevant doc ([`reference/backend-nestjs.md`](./backend-nestjs.md), [`learning/architecture.md`](../learning/architecture.md)).

---

## 3. Frontend (Flutter + Dart)

### 3.1 Language and style

- Follow standard Dart guidelines and `flutter_lints` (or a customized ruleset) via `analysis_options.yaml`.
- Naming:
  - Classes and type definitions: `PascalCase`.
  - Variables, functions, methods: `camelCase`.
  - Files: `snake_case.dart`.

### 3.2 Structure and patterns

- Align with [`frontend-flutter.md`](./frontend-flutter.md) and [`flutter-architecture.md`](../learning/flutter-architecture.md):
  - Feature-first layout: **domain + data + presentation** per feature ([ADR-009](../adr/ADR-009-flutter-client-stack-v1-ready.md)).
  - Shared infrastructure under `lib/core/` (DI, routing, networking).
- State management:
  - **Bloc/Cubit** primary ([ADR-004](../adr/ADR-004-flutter-state-management-bloc.md)); Cubits call **use cases**, not repositories.
  - DI via **get_it** composition root ([ADR-009](../adr/ADR-009-flutter-client-stack-v1-ready.md)); do not add service locators without ADR.
- API contract:
  - OpenAPI-generated `packages/api_client/`; repositories + mappers wrap generated DTOs.

### 3.3 Error handling and UX

- Map errors from the data layer to domain-level errors.
- Provide clear, actionable messages for the user.
- Use consistent patterns for loading, success, and error states (e.g., sealed classes or enums).

---

## 4. Formatting, linting, and pre-commit hooks

### 4.1 Tools

- Backend:
  - **ESLint** for linting TypeScript.
  - **Prettier** for formatting.

### 4.2 Line Endings

To avoid "Delete `␍`" errors (CRLF vs LF issues) across different operating systems:

- **Enforced LF**: All text files in this repository must use **LF** line endings.
- **Git Config**: A [.gitattributes](file:///.gitattributes) file is provided in the root to ensure Git handles this automatically.
- **Prettier Config**: The [backend/.prettierrc](file:///backend/.prettierrc) is configured with `"endOfLine": "lf"` to enforce this during formatting.
- **Local Setup**:
  - Windows users should set their editor to use `LF` by default.
  - Run `git config --global core.autocrlf input` to prevent Git from converting LF to CRLF locally.
- Frontend:
  - Dart analyzer (`flutter analyze`).
  - Built-in formatter (`dart format` / `flutter format`).

### 4.3 Husky & lint-staged (TypeScript backend)

For the **backend** (NestJS/TypeScript), we follow a Husky + lint-staged workflow. Backend code is expected under `backend/src/`.

The full quality gate pipeline is documented in detail in [`docs/operational/git-workflow.md`](../operational/git-workflow.md) section 5.

**Current hook pipeline:**

| Hook         | Tool        | Action                                                                                                                 |
| ------------ | ----------- | ---------------------------------------------------------------------------------------------------------------------- |
| `pre-commit` | lint-staged | ESLint + Prettier on staged `.ts` files. Commit aborted on failure.                                                    |
| `commit-msg` | commitlint  | Validates conventional commit format + Jira key. Commit aborted on failure.                                            |
| `pre-push`   | npm scripts | Blocks pushes to `main`/`develop`. Runs `npm run validate:all` from `backend/` (zero-issues). Push aborted on failure. |

The root `lint-staged.config.mjs` runs ESLint from `backend/` (where `eslint.config.mjs` and plugins live) and Prettier from the repo root:

```javascript
// lint-staged.config.mjs — ESLint via scripts/lint-staged-backend-eslint.mjs
'backend/{src,test}/**/*.ts': (files) => [/* eslint in backend cwd */, 'prettier --write …']
```

> [!IMPORTANT]
> Husky hooks must **never** use `|| true` or silently swallow errors. The entire purpose of hooks is to fail loudly and block bad code.

---

## 5. Agile Workflow & Jira Integration

For tracking work, we use a fully integrated **Jira + GitHub** workflow. We no longer rely purely on GitHub Issues/Projects.

### 5.1 Jira Tracking & Smart Commits

- **Jira Tasks**: All work must correspond to a Jira ticket (e.g., `SPS-12`).
- **Commits**: Every commit message MUST include the Jira ticket number. The `.husky/commit-msg` hook auto-prefixes the key from the branch name; `commitlint` validates the final format.
  - Correct: `SPS-12 feat(posts): add pagination`
  - Correct: `SPS-12 fix: correct null check`
- **Smart Commits**: Jira is connected to GitHub. Add Smart Commit tokens in the commit body:
  - Transition issue: `SPS-13 fix(auth): correct token error #close`
  - Comment: `SPS-14 chore: refactor dto #comment this was nasty`
  - Track time: `SPS-15 feat: build ui #time 1w 2d 4h 30m`

### 5.2 Branching Strategy (`develop` & `main`)

- `main` is strictly reserved for production code.
- `develop` is the base branch for ongoing work.
- Create feature branches originating from `develop`, formatted as `<type>/<JiraID>-<short-desc>` (e.g., `feature/SPS-12-pagination`).
- Open a PR targeting the `develop` branch.
- A **Husky `pre-push` hook** will block direct pushes to `main` or `develop` locally to enforce this PR workflow.

### 5.3 Pull Requests & CI

- Use the `.github/pull_request_template.md` to ensure all Jira links and QA checks are verified before review.
- GitHub Actions (`.github/workflows/pr-checks.yml`) automatically lints and tests code for PRs targeting `main` and `develop`.

---

## 6. Expectations for agents and contributors

When making changes:

- Follow the patterns defined here and in:
  - [`reference/backend-nestjs.md`](./backend-nestjs.md)
  - [`reference/frontend-flutter.md`](./frontend-flutter.md)
  - [`reference/testing.md`](./testing.md)
  - [`reference/security.md`](./security.md)
  - [`reference/performance.md`](./performance.md)
- Run appropriate linters and formatters before committing.
- Keep Issues/Projects updated if using GitHub for planning.

Any time you introduce a new pattern or dev-tooling convention, update this document (or the relevant doc) so that future work remains consistent.
