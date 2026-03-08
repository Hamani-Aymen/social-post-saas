## Contributing to social-post-saas

Thank you for investing in this project. This document defines how to contribute changes with a focus on **correctness, security, and long-term maintainability**.

---

## 1. For automated agents (MUST READ)

If you are an AI assistant, bot, or any form of automation:

**You MUST do all of the following _before_ planning or making changes:**

1. Read `README.md`.
2. Read `AGENTS.md`.
3. Read the relevant sections of:
   - `docs/architecture.md`
   - `docs/coding-standards.md`
   - `docs/backend-nestjs.md` (if touching the backend)
   - `docs/frontend-flutter.md` (if touching the frontend)
   - `docs/testing.md`
4. Summarize (in your own words) how your planned changes:
   - Respect the documented architecture and module boundaries.
   - Follow the coding standards.
   - Include or update appropriate tests and documentation.

If you cannot follow or reconcile your proposal with these documents, **do not proceed** without updating the docs first and calling that out explicitly.

---

## 2. Branching and workflow

- **Default branch**: `main` (or as configured in the repo).
- **Branch naming**:
  - All branches MUST reference a Jira issue key.
  - **Format**: `<type>/<JIRA-KEY>-<description>`
  - **Example**: `feature/SP-24-create-post-endpoint`, `bugfix/SP-52-fix-login`.
- **Commit convention**:
  - We use conventional commits prefixed with the Jira issue key.
  - **Format**: `<JIRA-KEY> <type>(scope): <description>`
  - **Example**: `SP-24 feat(post): add create post endpoint`.
- **Branch cleanup**:
  - Always delete old or unused branches both locally (`git branch -D <branch>`) and remotely (`git push origin --delete <branch>`) when they are no longer needed.
- **Pull requests**:
  - Keep them **small and focused**.
  - Title must include the Jira key: `SP-24 feat(post): implement create post endpoint`.
  - Fill out the PR template from `.github/pull_request_template.md`.
  - Mention if the change is **backend**, **frontend**, or **both**.

---

## 3. Jira and project management

We use **Jira** for tracking work and automating our workflow:

- **Jira Issues** are the source of truth for all dev tasks.
- **Smart Commits**: Update Jira issues directly from commit messages using `#comment`, `#time`, and `#transition`.
- **VS Code Integration**: Use the **Atlassian for VS Code** extension to manage issues and branches directly.
- **GitHub Integration**: Merging PRs will automatically transition Jira issues to **DONE**.

---

## 4. Pre-PR checklist

Before opening a PR (humans and agents alike), ensure you have:

1. **Read the docs**
   - `README.md`
   - `AGENTS.md`
   - `docs/architecture.md`
   - `docs/coding-standards.md`
   - Feature-relevant docs under `docs/`.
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
   - Frontend:
     - `flutter analyze`
     - `flutter test`
5. **Security and data checks**
   - No secrets committed.
   - No logging of sensitive data (tokens, passwords, full PII).
   - Access control and authorization rules respected and/or extended correctly.

---

## 5. Code review expectations

Reviewers (human or automated) should:

- Verify that the contributor followed the pre-PR checklist.
- Check that code aligns with:
  - `docs/coding-standards.md`
  - `docs/backend-nestjs.md` / `docs/frontend-flutter.md`
  - `docs/security.md`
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
   - `docs/backend-nestjs.md` for backend dependencies and patterns.
   - `docs/frontend-flutter.md` for frontend dependencies and patterns.
   - `docs/architecture.md` for cross-cutting or structural changes.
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

