# Cursor workflow — Jira ticket to PR (Pro path)

> **Audience:** Human developer + AI agents on **Cursor Pro** with Jira Cloud (no Rovo / no assign-to-@Cursor).
> **Companion:** [`GOVERNANCE.md`](./GOVERNANCE.md) · [`../operational/git-workflow.md`](../operational/git-workflow.md)

---

## Automation honesty matrix

| Step                          | Who runs it                                                | Level                                         |
| ----------------------------- | ---------------------------------------------------------- | --------------------------------------------- |
| Jira ticket → branch          | **You** — Atlassian for VS Code _Start issue_              | Manual                                        |
| Preflight + plan              | **Agent** — `/start-ticket` + Plan Mode                    | Orchestrated                                  |
| Plan approval                 | **You**                                                    | Human gate                                    |
| Implementation + tests + docs | **Agent** — `/implement-ticket`                            | Orchestrated                                  |
| Commit + push                 | **You**                                                    | Human gate (agents never mutate git)          |
| Pre-commit / pre-push hooks   | **Husky**                                                  | Automated                                     |
| PR title/body draft           | **Agent** — `/ship-pr`                                     | **Drafting assist only**                      |
| Open PR                       | **You** — GitHub Pull Requests extension or `gh pr create` | Manual                                        |
| CI + architecture checks      | **GitHub Actions**                                         | Automated                                     |
| PR review / approve           | **You** — GitHub Pull Requests extension                   | Human gate                                    |
| Merge + Jira DONE             | **You** merge; Jira/GitHub integration                     | Manual trigger, auto transition if configured |

**`/ship-pr` does not open a PR.** It outputs copy-paste-ready title and body.

---

## Recommended IDE extensions

See [`.vscode/extensions.json`](../../.vscode/extensions.json):

- **GitHub Pull Requests and Issues** — review, approve, merge from IDE
- **Atlassian for VS Code** — Jira issues, Start issue → branch, Smart Commits
- ESLint, Prettier, EditorConfig

---

## Jira MCP (full read/write)

Configured in [`.cursor/mcp.json`](../../.cursor/mcp.json). Agents use **Atlassian Rovo MCP** for project **`SPS`** (`hamaniaymen123.atlassian.net`).

| Agent can                          | Agent cannot (use Jira UI)        |
| ---------------------------------- | --------------------------------- |
| Create / edit / transition tickets | Create the SPS project (one-time) |
| JQL search, comments, worklogs     | Start or close sprints            |

Full setup: [`../operational/jira-integration.md`](../operational/jira-integration.md) · seed: [`../operational/jira-backlog-seed.md`](../operational/jira-backlog-seed.md) · rule: [`.cursor/rules/jira-mcp.mdc`](../../.cursor/rules/jira-mcp.mdc).

**Workflow addition:** agent fetches ticket context at `/start-ticket` via MCP before Plan Mode.

---

## End-to-end flow

```mermaid
flowchart TD
  A[Jira SPS-XX ready] --> B[Atlassian ext: Start issue]
  B --> C["/start-ticket + Plan Mode"]
  C --> D{Plan approved?}
  D -->|No| C
  D -->|Yes| E["/implement-ticket"]
  E --> F[You commit and push]
  F --> G[Husky pre-push]
  G --> H["/ship-pr draft"]
  H --> I[You open PR via GitHub ext]
  I --> J[CI + Bugbot]
  J --> K{PR approved?}
  K -->|Yes| L[You merge]
  K -->|No| E
```

---

## Slash commands (repo)

| Command              | Purpose                                          |
| -------------------- | ------------------------------------------------ |
| `/preflight`         | Scope/phase check only                           |
| `/start-ticket`      | Preflight + Plan Mode                            |
| `/implement-ticket`  | Code + tests + docs after plan approval          |
| `/ship-pr`           | Draft PR from template (you submit)              |
| `/jira-seed-backlog` | Seed SPS backlog via MCP (after project created) |

---

## Quality gates (automated) — zero issues

**Policy:** pre-push and CI must report **0 issues** — no lint errors, TypeScript errors, architecture violations, circular dependencies, madge skipped files, or test failures.

| Gate                     | Tool                                                          |
| ------------------------ | ------------------------------------------------------------- |
| Staged lint/format       | Husky pre-commit + lint-staged (`backend/{src,test}/**/*.ts`) |
| Commit format + Jira key | Husky commit-msg + commitlint                                 |
| Full verification        | Husky pre-push → `backend` `npm run validate:all`             |
| CI on PR                 | `.github/workflows/pr-checks.yml` → `validate:all`            |
| Agent before handoff     | **`npm run verify:backend`** (root)                           |
| Continual learning       | Continual Learning plugin `stop` hook → `AGENTS.md`           |

`validate:all` = format → lint → typecheck → arch (empty baseline) → circular (tsconfig) → tests.

Architecture baseline file must stay **`[]`** — fix violations; do not ignore them.

---

## Phase 4b — Jira webhook queue (not recommended for solo Pro)

Optional n8n/webhook → queue file adds maintenance for little gain over checking Jira yourself. Skip unless you upgrade to **Cursor Teams + Jira Rovo**.

---

## Future: Teams + Jira Rovo

When available:

1. Install [Cursor Jira integration](https://cursor.com/docs/integrations/jira).
2. Jira Automation: label `agent-ready` + empty assignee → Assign to @Cursor.
3. Cloud Agent routing: keyword `backend` → this repo, base branch `develop`.
4. Cursor Automations on PR opened / CI failed.

Human gates shrink to: ticket definition, PR review, merge.
