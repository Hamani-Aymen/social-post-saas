## Coding standards – social-post-saas

This document defines cross-cutting conventions for both the NestJS backend and Flutter frontend, including formatting, naming, and workflow expectations.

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

- Align with `docs/backend-nestjs.md`:
  - `backend/src/modules/<domain>/`
    - `<domain>.controller.ts`
    - `<domain>.service.ts`
    - `dto/`
    - `entities/` or `models/`
  - Shared pieces in `backend/src/common/`.
- Avoid deep nesting where not needed; prefer clear, discoverable locations.

### 2.3 Error handling and logging

- Never swallow errors silently.
- Use consistent exception types for:
  - Validation errors.
  - Authorization/authentication failures.
  - Internal server errors.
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
- Mentioned in the relevant doc (`docs/backend-nestjs.md`, `docs/architecture.md`).

---

## 3. Frontend (Flutter + Dart)

### 3.1 Language and style

- Follow standard Dart guidelines and `flutter_lints` (or a customized ruleset) via `analysis_options.yaml`.
- Naming:
  - Classes and type definitions: `PascalCase`.
  - Variables, functions, methods: `camelCase`.
  - Files: `snake_case.dart`.

### 3.2 Structure and patterns

- Align with `docs/frontend-flutter.md`:
  - Feature-first layout under `lib/features/`.
  - Shared infrastructure under `lib/core/`.
- State management:
  - Use a single primary state management solution (e.g., Riverpod or Bloc) consistently.
  - Keep state logic out of UI widgets where possible (push it into controllers/notifiers/blocs).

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

### 4.2 Husky & lint-staged (TypeScript – backend)

For the **backend** (NestJS/TypeScript), we follow a Husky + lint-staged workflow. Backend code is expected under `backend/src/`.

Example setup (to be applied once `backend/package.json` exists, or at the root if you keep a single workspace):

```bash
npm install --save-dev husky lint-staged prettier eslint

npx husky install
npx husky add .husky/pre-commit "npx lint-staged"
```

`package.json` should include:

```json
  "lint-staged": {
    "backend/src/**/*.ts": [
      "eslint --fix",
      "prettier --write"
    ]
  }
```

This ensures all staged TypeScript files are linted and formatted before commit and helps prevent messy commits.

The existing `.husky/pre-commit` script may run additional or fallback checks (e.g., `eslint` and `prettier` over `src/**/*.{ts,tsx}`); it should be kept in sync with the project’s actual folder structure (`backend/`, `frontend/`, etc.) as the codebase evolves.

---

## 5. Tasks, project management, and labels

For a solo or small team inside GitHub, the workflow is:

- **GitHub Issues** – act like Jira for small teams.
- **GitHub Projects** – Kanban board for sprints / weekly goals.
- **Labels** – mimic Jira tags, e.g.:
  - `backend`
  - `frontend`
  - `docs`
  - `ERD`
  - `worker`
  - `todo`

Example **Week 1** tasks:

| Task                                 | Type | Notes                                |
| ------------------------------------ | ---- | ------------------------------------ |
| Create Week1 architecture docs       | Docs | Markdown + placeholders for diagrams |
| Draw Post/PostTarget ERD             | Docs | Use draw.io                          |
| Draw PostTarget state machine        | Docs | Use draw.io                          |
| Setup GitHub repository              | Dev  | Initialize local + remote            |
| Configure develop & feature branches | Dev  | Branch strategy                      |
| Setup pre-commit hooks               | Dev  | Linting + formatting                 |
| Scaffold NestJS project              | Dev  | Basic `src/api` + `src/worker`       |

Contributors (humans and agents) should:

- Use Issues to track work items.
- Use Projects for planning (e.g., Week 1, Week 2 boards).
- Apply labels consistently to aid filtering and automation.

---

## 6. Expectations for agents and contributors

When making changes:

- Follow the patterns defined here and in:
  - `docs/backend-nestjs.md`
  - `docs/frontend-flutter.md`
  - `docs/testing.md`
  - `docs/security.md`
  - `docs/performance-reliability.md`
- Run appropriate linters and formatters before committing.
- Keep Issues/Projects updated if using GitHub for planning.

Any time you introduce a new pattern or dev-tooling convention, update this document (or the relevant doc) so that future work remains consistent.
