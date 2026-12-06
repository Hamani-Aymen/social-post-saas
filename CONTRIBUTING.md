## Contributing to social-post-saas

Thank you for investing in this project. Focus: **correctness, security, and long-term maintainability**.

AI-assisted workflow (honest disclosure): [`docs/ai/AI_USAGE.md`](docs/ai/AI_USAGE.md) · agent rules: [`AGENTS.md`](AGENTS.md).

---

## 1. Humans first

1. Read [`README.md`](README.md) (what exists vs planned).
2. Read [`docs/product/SCOPE.md`](docs/product/SCOPE.md) — MVP in/out.
3. For deeper work: architecture + coding standards under `docs/`.
4. Keep PRs **small and focused**.
5. Before push on a feature branch: `npm run verify:backend` (and Flutter analyze/test if you touched `frontend/`).

### External contributors

This repository is public for portfolio and recruiter review, not external code contributions. No license is granted to reuse its original code. Contact [Hamani Aymen](https://github.com/Hamani-Aymen) to discuss permission.

---

## 2. Branching and PRs

- Integration branch today: **`develop`** (promote to `main` is a separate maintainer step).
- Fill [`.github/pull_request_template.md`](.github/pull_request_template.md).
- Say whether the change is **backend**, **frontend**, or **both**.

Maintainer Jira / Smart Commits / MCP setup: [`docs/operational/jira-integration.md`](docs/operational/jira-integration.md) and [`docs/operational/git-workflow.md`](docs/operational/git-workflow.md).

---

## 3. For automated agents

Agents **must** follow [`AGENTS.md`](AGENTS.md) before planning or editing: read scope, phase gates, architecture docs; keep tests and docs in sync; never run mutating git commands.

Cursor commands live under [`.cursor/commands/`](.cursor/commands/). Local MCP config is **not** committed — copy [`.cursor/mcp.json.example`](.cursor/mcp.json.example) to `.cursor/mcp.json`.

---

## 4. Definition of done (short)

- Behavior implemented and architecture boundaries respected
- Tests for the risk you introduced
- Docs / CHANGELOG `[Unreleased]` updated when non-trivial
- No secrets committed

Full gates: [`docs/ai/GOVERNANCE.md`](docs/ai/GOVERNANCE.md).

---

## 5. Security

Never commit `.env`, Meta tokens, or keystores. Report vulnerabilities per [`SECURITY.md`](SECURITY.md).
