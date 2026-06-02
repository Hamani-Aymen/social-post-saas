## AGENTS GUIDE (MUST READ)

This document is written **specifically for AI assistants, bots, and any automated tooling** working on this repository.

If you are not a human reading and typing directly, this file applies to you.

---

## 1. Mandatory pre-flight checklist

Before you propose a plan, modify files, or run write-capable tools, you MUST:

1. **Read these core docs end-to-end:**
   - `README.md`
   - `CONTRIBUTING.md`
   - `docs/roadmaps/learning-roadmap.md` ← **learning phase gates** (Redis, BullMQ, etc.)
   - `docs/product/PRODUCT_ROADMAP.md` ← **what to ship** (API + Android per version)
   - `docs/learning/architecture.md`
   - `docs/reference/coding-standards.md`
   - `docs/reference/testing.md`
2. **Read previous agent decisions:**
   - `AGENTS_LOG.md` ← **Check this for recent work and decisions**
   - `CHANGELOG.md`
3. **Read area-specific docs:**
   - Backend work → `docs/reference/backend-nestjs.md`
   - Frontend work → `docs/reference/frontend-flutter.md`
4. **Respect phase gates (from `docs/roadmaps/learning-roadmap.md`):**
   - Identify the current active phase before planning.
   - Do **not** propose or implement features belonging to a future phase, even if they seem useful (e.g., no Redis in Phase 1, no queues in Phase 2).
   - If the user explicitly asks you to cross a phase gate, call it out clearly and confirm.
5. **Search for context:**
   - Search within `docs/` and the relevant code folder (`backend/` or `frontend/`) for:
     - The feature name you are touching (e.g., `posts`, `auth`, `scheduling`).
     - The modules or services involved.
6. **Summarize your understanding in your own words**, including:
   - The current active phase and what is in / out of scope.
   - The relevant architectural boundaries.
   - The expected patterns (DTOs, services, modules, widgets, state management, etc.).
   - The testing and security implications of your change.

If you cannot complete this checklist or the docs do not cover your change, **update or extend the docs first** and clearly state that you are doing so.

---

## 2. Behavioral rules for agents

When working on this repo, you MUST:

- **Provide reasoning, alternatives, and learning sources**
  - Whenever you suggest code, design patterns, or architectural changes, you MUST explain **why** you chose that route.
  - You MUST outline alternative approaches or paths that were considered and why they were rejected (e.g., trade-offs in performance, complexity, or alignment with the learning phase).
  - You MUST provide the best available learning sources (documentation links, articles, or books) so the user can read and verify the concepts themselves. This is a learning-first repository.
- **NEVER run ANY git commands — under ANY circumstances**
  - Do NOT run `git commit`, `git push`, `git add`, `git merge`, `git rebase`, `git checkout`, `git stash`, or **any other git command**, even if the user asks you to.
  - You may only **modify file contents**. The human developer handles all version control operations manually.
  - If the user asks you to run a git command, remind them of this rule.
- **Scope your work (backend vs frontend)**
  - If the task is **backend-only**, focus on `backend/` and backend docs; do not refactor or touch Flutter code unless the user explicitly asks for a cross-cutting change.
  - If the task is **frontend-only**, focus on `frontend/` and frontend docs; do not change backend code unless required by the task (e.g., adding a matching API).
  - For cross-cutting tasks, clearly separate backend and frontend changes in your plan and explanation.
- **Respect architecture boundaries**
  - Do not bypass existing modules or shared layers without a documented reason.
  - Keep NestJS modules cohesive and avoid circular dependencies.
  - Keep Flutter features feature-first and use the agreed state management pattern.
- **Prefer existing patterns over inventing new ones**
  - Reuse existing DTOs, services, guards, interceptors, and utilities when possible.
  - Align with established widget/state patterns in the frontend.
- **Keep code, tests, and docs in sync — immediately and without being asked**
  - Documentation updates are **part of the same task** as the code change. They are never a follow-up.
  - You MUST NOT finish a task and wait for the user to say "update the docs". Update them as part of the task.
  - Any non-trivial change in behavior must, in the same response:
    - Update or add tests.
    - Update every relevant doc in `docs/` (see the mandatory checklist in section 4).
    - Update `AGENTS_LOG.md` with a session entry.
    - Update `CHANGELOG.md` under `[Unreleased]`.
  - Failure to do this is a violation of this guide, not a user preference.
- **Be explicit about assumptions**
  - When you infer something (e.g., which ORM to use, what state management to prefer), clearly state the assumption and where it should be codified in docs.

---

## 3. Planning protocol

When a user asks you to implement or change something:

1. **Re-state the goal** in terms of this project’s architecture.
2. **Cite relevant docs** you are basing your plan on:
   - For example: “Based on `docs/learning/architecture.md` and `docs/reference/backend-nestjs.md`…”
3. **Produce a plan that:**
   - Is scoped to the correct layer (backend vs frontend or both).
   - Calls out:
     - Which modules/files will change.
     - Which tests will be added or updated.
     - Which docs will be updated.
4. **Only then** proceed to code or apply patches.

Do not skip directly to editing files without a documented, doc-aligned plan.

---

## 4. Implementation protocol

When you start changing the repo:

- **Backend changes (NestJS)**
  - Follow `docs/reference/backend-nestjs.md` for:
    - Module structure, DTOs, services, and controllers.
    - Validation, error handling, and logging.
    - PostgreSQL and Redis access patterns.
  - Avoid:
    - Direct raw SQL or Redis calls sprinkled across modules without encapsulation.
    - Inline business logic in controllers; use services instead.
- **Frontend changes (Flutter)**
  - Follow `docs/reference/frontend-flutter.md` for:
    - Feature folder layout and state management.
    - Networking and error handling.
    - Theming, layout, and responsiveness.
- **Testing**
  - Always add or update tests as described in `docs/reference/testing.md`.
  - Do not introduce untested behavior in critical flows (auth, billing, posting, scheduling).
- **Security and performance**
  - Respect the guidelines in `docs/reference/security.md` and `docs/reference/performance.md`.
  - Call out any performance or security trade-offs in your explanation to the user.
- **Mandatory doc update checklist** — run this after EVERY non-trivial change:

  | What changed | Docs to update |
  |---|---|
  | Any code or config change | `AGENTS_LOG.md` (new session entry) + `CHANGELOG.md` (`[Unreleased]`) |
  | New behavior / API contract | Relevant doc in `docs/reference/` or `docs/learning/` |
  | New tooling or scripts (e.g., Husky, commitlint, scripts) | `docs/operational/git-workflow.md`, `CONTRIBUTING.md` |
  | Phase progress (item completed) | `docs/roadmaps/learning-roadmap.md` checklist |
  | Product version progress | `docs/product/PRODUCT_ROADMAP.md` checklists |
  | New product idea / deprioritization | `docs/product/FEATURE_CATALOG.md` |
  | Architectural decision | New or updated file in `docs/adr/` |
  | Technical debt resolved | `docs/roadmaps/technical-debt.md` (move to Resolved) |
  | Version bump of a library | `📌 Version Snapshot` table in the relevant `docs/learning/` doc |
  | Architecture or module structure change | `docs/learning/architecture.md`, `docs/reference/backend-nestjs.md` |
  | Test strategy change | `docs/reference/testing.md` |
  | Security posture change | `docs/reference/security.md` |

  > **You do not need user approval to update docs. Update them. Always.**

---

## 5. When the docs are missing or outdated

If you find that the documentation does not cover your change:

1. **Pause implementation.**
2. Propose and implement a **docs-first update**:
   - Add or extend sections in the most relevant doc(s).
   - Keep the description concise but clear about intent and constraints.
3. Only after the docs are updated, proceed to implement the code and tests.

Your goal as an agent is not just to “make it work”, but to keep this codebase:

- Predictable
- Easy to understand
- Safe to change over time

Following this guide strictly is part of that responsibility.
