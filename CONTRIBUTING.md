## Contributing to social-post-saas

Thank you for investing in this project. This document defines how to contribute changes with a focus on **correctness, security, and long-term maintainability**.

---

## 1. For automated agents (MUST READ)

If you are an AI assistant, bot, or any form of automation:

**You MUST do all of the following _before_ planning or making changes:**

1. Read `README.md`.
2. Read `AGENTS.md`.
3. Read `docs/README.md` — the master documentation index.
4. Read the relevant sections of:
   - [`docs/learning/architecture.md`](docs/learning/architecture.md)
   - [`docs/reference/coding-standards.md`](docs/reference/coding-standards.md)
   - [`docs/reference/backend-nestjs.md`](docs/reference/backend-nestjs.md) (if touching the backend)
   - [`docs/reference/frontend-flutter.md`](docs/reference/frontend-flutter.md) (if touching the frontend)
   - [`docs/reference/testing.md`](docs/reference/testing.md)
5. Read [`docs/roadmaps/learning-roadmap.md`](docs/roadmaps/learning-roadmap.md) to identify the **current active phase** and ensure your changes do not cross a phase gate.
6. Read [`docs/product/SCOPE.md`](docs/product/SCOPE.md) for **MVP in/out** (scope authority — no assumptions).
7. Read [`docs/product/PRODUCT_ROADMAP.md`](docs/product/PRODUCT_ROADMAP.md) for the **current product version** (API + app deliverables). Do not add user-facing API endpoints without a matching app task in that version.
8. When proposing new product ideas, add them to [`docs/product/FEATURE_CATALOG.md`](docs/product/FEATURE_CATALOG.md); update `SCOPE.md` if MVP-affecting.
9. Summarize (in your own words) how your planned changes:
   - Respect the documented architecture and module boundaries.
   - Follow the coding standards.
   - Include or update appropriate tests and documentation.

If you cannot follow or reconcile your proposal with these documents, **do not proceed** without updating the docs first and calling that out explicitly.

---

## 2. Branching and workflow

- **Default branch**: `main` (or as configured in the repo).
- **Feature branches**:
  - Must reference a Jira key: `feature/SPS-19-short-description` (see [`docs/operational/git-workflow.md`](docs/operational/git-workflow.md)).
- **Branch cleanup**:
  - Always delete old or unused branches both locally (`git branch -D <branch>`) and remotely (`git push origin --delete <branch>`) when they are no longer needed (e.g., after renaming a branch or merging a PR).
- **Pull requests**:
  - Keep them **small and focused**.
  - Title must include the Jira key: `SPS-19 feat(post): implement create post endpoint`.
  - Fill out the PR template from `.github/pull_request_template.md`.
  - Mention if the change is **backend**, **frontend**, or **both**.

---

## 3. Jira and project management

We use **Jira** (project **`SPS`**) for tracking work and automating our workflow:

- **Jira Issues** are the source of truth for all dev tasks.
- **Smart Commits**: Update Jira issues directly from commit messages using `#comment`, `#time`, and `#transition`.
- **VS Code Integration**: Use the **Atlassian for VS Code** extension to manage issues and branches directly.
- **GitHub Integration**: Merging PRs will automatically transition Jira issues to **DONE**.
- **Cursor MCP**: Agents manage tickets via Atlassian MCP — setup: [`docs/operational/jira-integration.md`](docs/operational/jira-integration.md).

---

## 4. Pre-PR checklist

Before opening a PR (humans and agents alike), ensure you have:

1. **Read the docs**
   - `README.md`
   - `AGENTS.md`
   - `docs/README.md` (master index)
   - [`docs/learning/architecture.md`](docs/learning/architecture.md)
   - [`docs/reference/coding-standards.md`](docs/reference/coding-standards.md)
   - Feature-relevant docs under `docs/learning/`, `docs/reference/`, `docs/roadmaps/`.
2. **Updated docs if needed**
   - If you changed behavior, modules, or architecture, update the relevant doc(s).
3. **Added or updated tests**
   - Backend:
     - Unit tests for new logic.
     - Integration/E2E tests for critical flows where applicable.
   - Frontend:
     - Unit/widget tests for new behaviors or UI flows.
4. **Ran quality checks**
   - Backend (once tooling is present):
     - `npm run lint`
     - `npm test`
     - Prefer `npm run verify:backend` from repo root before push/PR
   - Frontend:
     - `flutter analyze`
     - `flutter test`
5. **Security and data checks**
   - No secrets committed.
   - No logging of sensitive data (tokens, passwords, full PII).
   - Access control and authorization rules respected and/or extended correctly.
6. **Meta Graph HTTP changes (ADR-012)** — when touching `GraphHttpClient`, RealFacebookAdapter Graph publish, **or OAuth callback Graph calls**:
   - Wire multipart contract tests pass (token in body not query; `source` / `video_file_chunk` present) for photo/video multipart paths.
   - OAuth callback uses Agent JSON/GET profiles (not multipart); covered by unit/wire tests — live photo+video smoke does **not** substitute for OAuth transport coverage, and OAuth is not under the multipart `#324` contract.
   - Live **photo + video** smoke on a real Page is a **merge blocker** while multipart uses `july22-global-fetch` (or an explicit owner waiver comment on the PR).
   - Do not claim SPS-41 as horizontally scalable production (single-instance banner).
   - Scale-out follow-up: [SPS-68](https://hamaniaymen123.atlassian.net/browse/SPS-68) (named To Do assignee).

---

## 5. Code review expectations

Reviewers (human or automated) should:

- Verify that the contributor followed the pre-PR checklist.
- Check that code aligns with:
  - [`docs/reference/coding-standards.md`](docs/reference/coding-standards.md)
  - [`docs/reference/backend-nestjs.md`](docs/reference/backend-nestjs.md) / [`docs/reference/frontend-flutter.md`](docs/reference/frontend-flutter.md)
  - [`docs/reference/security.md`](docs/reference/security.md)
- Confirm that tests are:
  - Present for new behavior.
  - Meaningful and not brittle.
  - Passing locally or in CI.
- Ensure that **docs are updated** for any significant change.

---

## 6. Adding new dependencies or patterns

When introducing a new library, framework feature, or architectural pattern:

1. Justify the change in the PR description.
2. Add a brief section to the appropriate doc(s), for example:
   - [`docs/reference/backend-nestjs.md`](docs/reference/backend-nestjs.md) for backend dependencies and patterns.
   - [`docs/reference/frontend-flutter.md`](docs/reference/frontend-flutter.md) for frontend dependencies and patterns.
   - [`docs/learning/architecture.md`](docs/learning/architecture.md) for cross-cutting or structural changes.
3. Add tests that demonstrate why the new tool is valuable and how it should be used.

Avoid:

- Adding overlapping or competing libraries without clear migration or deprecation plans.
- Bypassing existing patterns in `common/`, `core/`, or shared modules without documentation.

---

## 7. Communication

In PR descriptions and comments:

- Reference relevant docs sections.
- Call out any trade-offs or deviations from existing patterns.
- Be explicit about risks, performance implications, and security considerations.

This project aims to be **predictable, well-documented, and safe to change**. Aligning contributions with these goals is as important as the code itself.
