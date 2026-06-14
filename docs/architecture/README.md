# Architecture artifacts

Generated and checked by [dependency-cruiser](https://github.com/sverweij/dependency-cruiser) and [madge](https://github.com/pahen/madge).

| File                                               | Purpose                                                    |
| -------------------------------------------------- | ---------------------------------------------------------- |
| [`dependency-graph.md`](./dependency-graph.md)     | Mermaid graph — Markdown preview (needs Mermaid extension) |
| [`dependency-graph.html`](./dependency-graph.html) | **Recommended** — open in browser for pan/zoom             |

## Commands (from `backend/`)

```bash
npm run validate:all           # full zero-issues gate (pre-push + CI)
npm run validate:arch          # dependency-cruiser — zero violations (--no-ignore-known)
npm run validate:circular      # madge — zero circular deps, zero skipped files (--ts-config)
npm run graph:deps             # refresh dependency-graph.md + .html
```

From repo root: **`npm run verify:backend`** runs `validate:all`.

## Zero-issues policy

`backend/.dependency-cruiser-known-violations.json` must stay **`[]`**. Fix architecture violations; do not baseline or ignore them. `validate:arch` runs `assert-zero-known-violations.js` before dependency-cruiser.
