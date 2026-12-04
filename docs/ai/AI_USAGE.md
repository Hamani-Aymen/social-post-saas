# How AI is used in this repository

This project is developed with **AI coding agents** (primarily Cursor) under a **docs-first** loop. AI assistance is intentional and disclosed — not hidden.

## What the human owns

- Product scope and MVP boundaries ([`docs/product/SCOPE.md`](../product/SCOPE.md))
- Architecture decisions (ADRs under [`docs/adr/`](../adr/))
- Approving plans before implementation (Plan mode / Step 0 where required)
- Reviewing diffs, running or witnessing verification, and **all git commits / pushes / PRs**
- Responsibility for shipped code quality, regardless of which tool drafted it

## What agents do

- Draft plans, code, tests, and documentation against repo rules ([`AGENTS.md`](../../AGENTS.md))
- Follow Cursor commands under [`.cursor/commands/`](../../.cursor/commands/) and rules under [`.cursor/rules/`](../../.cursor/rules/)
- Propose verification commands; they do not replace human judgment when results are unclear

## What automation does

- Husky / lint-staged / commitlint on commit
- GitHub Actions PR checks ([`.github/workflows/pr-checks.yml`](../../.github/workflows/pr-checks.yml))
- Backend zero-issues gate: `npm run verify:backend`

## Honesty limits

- Agents can be wrong. Example: Graph photo multipart broke after a transport change; recovery and ADR-012 are recorded in [`docs/operational/incidents/postmortem-2026-08-graph-photo-324.md`](../operational/incidents/postmortem-2026-08-graph-photo-324.md).
- Session notes live in [`AGENTS_LOG.md`](../../AGENTS_LOG.md) as engineering evidence, with fingerprints redacted.
- Do not assume every line was typed by hand, or that AI independently designed the product.

## Related

- [`CURSOR_WORKFLOW.md`](./CURSOR_WORKFLOW.md) — who runs each step (honesty matrix)
- [`GOVERNANCE.md`](./GOVERNANCE.md) — definition of done and quality gates
