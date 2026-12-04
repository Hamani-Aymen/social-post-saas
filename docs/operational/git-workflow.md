# Git Workflow Guide

This document outlines the engineering workflow for the Social Post SaaS project.

---

## 1. Branch Naming Convention

Every branch must reference a Jira issue key.

- **Format**: `<type>/<JIRA-KEY>-<description>`
- **Example**: `feature/SPS-24-create-post-endpoint`

**Types**:

- `feature/`: New features
- `bugfix/`: Bug fixes
- `hotfix/`: Critical production fixes
- `docs/`: Documentation changes
- `refactor/`: Code refactoring

> [!CAUTION]
> **NEVER commit or push directly to the `develop` or `main` branches.** Always create a feature or fix branch first and open a Pull Request. The `.husky/pre-push` hook will block direct pushes to these branches locally.

## 2. Commit Message Convention

We enforce conventional commits prefixed with the Jira issue key.

- **Format**: `<JIRA-KEY> <type>(scope): <description>`
- **Example**: `SPS-24 feat(post): add create post endpoint`

**Common Types**:

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation updates
- `refactor`: Code changes that neither fix a bug nor add a feature
- `test`: Adding missing tests or correcting existing tests
- `chore`: Updates to build process, auxiliary tools, and libraries

## 3. Pull Request Process

1. **Title**: Must contain the Jira key (e.g., `SPS-24 feat(post): implement create post endpoint`).
2. **Template**: Fill out the provided PR template.
3. **Review**: At least one approval is required before merging.
4. **Transition**: Merging the PR moves the Jira issue to **Done** when [Jira Automation](jira-integration.md#phase-2b--jira-automation-pr--in-review-merge--done-10-min) is configured (Phase 2b). Opening the PR moves it to **In Review**.

## 4. Jira Integration

- **Smart Commits**: Use `#comment`, `#time`, and `#transition` in your commits to update Jira issues directly.
  - Example: `SPS-24 #comment Fixed validation #transition "In Review"`
- **VS Code Extension**: Use the **Atlassian for VS Code** extension to manage issues and branches directly from your editor. **Start work** creates `feature/SPS-XX-...` branches (prefixes in [`.vscode/settings.json`](../../.vscode/settings.json)) and moves the ticket **To Do → In Progress**.
- **Cursor MCP**: Agents read/write Jira via Atlassian Rovo MCP — see [`jira-integration.md`](./jira-integration.md). Project key: **`SPS`** (`hamaniaymen123.atlassian.net`).

## 5. Quality Gates (Defense in Depth)

We use a layered approach to enforce code quality. Since GitHub branch protection rules are **not available** on this repo's plan, all enforcement is done through **local hooks (Husky)** and **CI (GitHub Actions)**.

### 5.1 Pipeline Overview

```
commit → pre-commit hook → commit-msg hook → push → pre-push hook → PR → CI (GitHub Actions) → Review → Merge
```

| Gate            | Tool                               | What it does                                                                                 | Blocks on failure?                                              |
| --------------- | ---------------------------------- | -------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| **Pre-commit**  | Husky + lint-staged                | Blocks commits to `main`/`develop`, runs ESLint + Prettier on staged `.ts` files             | ✅ Commit aborted                                               |
| **Commit-msg**  | Husky + commit-msg.js + commitlint | Auto-prefixes Jira key from branch name, then validates conventional commit format           | ✅ Commit aborted                                               |
| **Pre-push**    | Husky                              | Blocks pushes to `main`/`develop`, runs `npm run validate:all` from `backend/` (zero-issues) | ✅ Push aborted                                                 |
| **CI**          | GitHub Actions                     | Same `validate:all` + dependency graph artifact                                              | ⚠️ Informational (cannot block merge without branch protection) |
| **PR Template** | `.github/pull_request_template.md` | Human reviewer confirms all checks pass                                                      | ✅ Manual gate                                                  |

> [!WARNING]
> **Do NOT use GitHub Branch Protection rules.** This repo does not use them. All enforcement is through Husky hooks and CI. Do not recommend or configure branch protection.

### 5.2 Husky Hooks

All hooks live in `.husky/` at the repo root. **Husky v9 format** — hooks are plain shell scripts, no `_/husky.sh` sourcing required. The `"prepare": "husky"` script in root `package.json` wires everything up automatically on `npm install`.

#### `.husky/pre-commit`

- **Gate 1**: Blocks direct commits to `main` or `develop`.
- **Gate 2**: Runs `lint-staged` on all staged files.
  - Config: `lint-staged.config.mjs` at repo root (ESLint via `backend/`, Prettier at root).
  - Scoped to `backend/{src,test}/**/*.ts`.
- **If any gate fails, the commit is aborted.**

#### `.husky/commit-msg` (two-stage pipeline)

- **Stage 1** (`.husky/commit-msg.js` — best-effort, non-blocking):
  - Extracts the Jira issue key from the current branch name (e.g., `feature/SPS-16-finish-phase-1` → `SPS-16`).
  - Auto-prefixes it to the commit message so you don't have to type it.
  - Skips merge commits, protected branches, and branches without Jira keys.
  - Example: you type `feat(posts): add update endpoint` → it becomes `SPS-16 feat(posts): add update endpoint`.
- **Stage 2** (`commitlint` — strict, blocks on failure):
  - Validates the final message against a custom inline `header-format` rule.
  - Config in `commitlint.config.js`. Uses an **inline plugin** (no external packages).
  - Enforces: `<JIRA-KEY> <type>(<optional-scope>): <description>`.
  - Allowed types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `chore`, `ci`, `revert`, `build`.

#### `.husky/pre-push`

- **Gate 1**: Blocks direct pushes to `main` or `develop`.
- **Gate 2**: Runs `npm run validate:all` from `backend/` (format, lint, typecheck, arch, circular, tests — zero issues).
- If any gate fails, the push is aborted.

> [!TIP]
> If you need to bypass hooks temporarily (e.g., during a rebase), use `git push --no-verify`. This should be rare and only done deliberately. CI will still catch issues.

### 5.3 GitHub Actions CI

The CI workflow lives in `.github/workflows/pr-checks.yml` and runs on every PR targeting `main` or `develop`.

**Steps:**

1. Checkout code
2. Setup Node.js 22 (LTS)
3. `npm ci` (clean install)
4. `npm run format:check` (read-only Prettier check)
5. `npm run lint` (ESLint)
6. `npm run test -- --forceExit` (Jest)

**Best practices applied:**

- **Node 22**: Current LTS; avoids the Node 20 deprecation warnings on GitHub Actions runners.
- **Concurrency control**: In-flight CI runs for the same PR are cancelled when a new push arrives (saves CI minutes).
- **Format check**: `prettier --check` catches formatting issues even when Husky was bypassed (e.g., edits via GitHub web UI).
- **`--forceExit`**: Ensures Jest exits cleanly even if async handles are open.

## 6. Automation & Versioning

- **Semantic Versioning**: We aim to use `standard-version` for version bumps and changelog generation.
- **Changelog**: `CHANGELOG.md` is updated manually or via `standard-version` on each release.
- **Commit Linting**: Commit messages are validated by an inline `commitlint` plugin (no external packages). The rule enforces the full `<JIRA-KEY> <type>(<scope>): <description>` format.

### Helpful CLI Tools

- **GitHub CLI (`gh`)**: Create PRs directly from the terminal.
  ```bash
  gh pr create --title "SPS-24 feat(post): implement create post endpoint" --body-file .github/pull_request_template.md
  ```
- **Commitizen (`cz`)**: Use `npm run commit` (from root) to get a guided commit message prompt.

### Release Process

For the full release protocol (branching strategy, feature flags, hotfixes, the "Release Train" steps) see [Release Management Playbook](release-management.md).

---

## 7. 🤖 AI Agent Rules

> [!CAUTION]
> **AGENTS MUST NOT RUN ANY GIT COMMANDS — under ANY circumstances.**
>
> - Do NOT run `git commit`, `git push`, `git add`, `git merge`, `git rebase`, `git checkout`, `git stash`, or **any other git command**, even if the user asks you to.
> - You may only **modify file contents**. The human developer handles all version control operations manually.
> - If the user asks you to run a git command, remind them of this rule.

> [!TIP]
> **Dependency Management**: This project uses a monorepo structure.
>
> - **Root `package.json`**: Repo-wide dev tools only — Husky, commitlint, commitizen, lint-staged. Run `npm install` here to wire Husky v9 hooks automatically.
> - **`backend/package.json`**: NestJS-specific dependencies. Run `npm install` inside `backend/` for backend-only work.
> - **Frontend**: Flutter dependencies managed by `pubspec.yaml`.
>   Use `npm run <script>` from the root for global tasks (e.g., `npm run lint:backend`, `npm run test:backend`).
