# CI/CD Roadmap — GitHub Actions & Deployment Pipeline

> **Trio nav**: You are in `roadmaps/` (phase-gated plans).
> For the architecture rules (trust proxy, PM2 config, health probes, Nginx) → [`operational/ci-cd-architecture.md`](../operational/ci-cd-architecture.md)
> For the release workflow (release train, hotfix, Jira sync) → [`operational/release-management.md`](../operational/release-management.md)

---

## Current State (Phase 2 ✅)

The following CI/CD infrastructure is already in place:

| Component           | Status     | Detail                                                                                                       |
| ------------------- | ---------- | ------------------------------------------------------------------------------------------------------------ |
| GitHub Actions CI   | ✅ Live    | `.github/workflows/pr-checks.yml` — runs on all PRs to `main`/`develop`                                      |
| CI Node.js version  | ✅ v22 LTS | Upgraded 2026-03-17 (see AGENTS_LOG)                                                                         |
| CI steps            | ✅         | `db:generate` → `validate:all` (format → lint → typecheck → arch → circular → tests) + `graph:deps` artifact |
| Concurrency control | ✅         | In-flight runs for same PR are cancelled                                                                     |
| Husky pre-commit    | ✅         | `lint-staged` on `backend/{src,test}/**/*.ts`                                                                |
| Husky commit-msg    | ✅         | `commitlint` — conventional commits + Jira key                                                               |
| Husky pre-push      | ✅         | Branch guard + `validate:all` (zero-issues)                                                                  |
| Architecture gates  | ✅         | dependency-cruiser (zero violations; empty baseline) + madge (`--ts-config`)                                 |
| PM2 mode            | ✅ Fork    | Single worker, correct for Phase 2                                                                           |
| Trust proxy         | ⏳ Pending | Must configure `app.set('trust proxy', 1)` before rate limiting                                              |

---

## Phase 2 — Remaining Tasks (▶ CURRENT)

- `[ ]` Add `app.set('trust proxy', 1)` to `main.ts` before the rate limiter is wired (see [`operational/ci-cd-architecture.md`](../operational/ci-cd-architecture.md) section 1 for exact snippet)
- `[ ]` Add `/liveness` and `/readiness` health probe endpoints (see [`operational/ci-cd-architecture.md`](../operational/ci-cd-architecture.md) section 4 for contract)

---

## Phase 3 — Planned Improvements

### Redis-backed Rate Limiting

Before switching to `rate-limit-redis`, the PM2 mode must remain `fork` or all in-process rate limit state must be moved to Redis. See [`roadmaps/caching-roadmap.md`](./caching-roadmap.md) Phase 3 Step 4.

### Automated Deployment Pipeline

The current flow is manual (`git push` → CI checks → human merges). Phase 3 should add:

1. A deploy job in GitHub Actions that triggers on merge to `main`
2. The job SSHs to the VPS and runs `pm2 reload social-post-saas-api`
3. The job pings `/readiness` and rolls back if it returns non-200

### PM2 Cluster Mode (CPU-triggered)

Switch `exec_mode` from `fork` to `cluster` when a single worker sustains > 70% CPU. Prerequisite: all in-process state (rate limiting, sessions) must be Redis-backed. See [`operational/ci-cd-architecture.md`](../operational/ci-cd-architecture.md) section 2.

---

### 📌 Version Snapshot

| Technology            | Version         | Migration guide                                           |
| --------------------- | --------------- | --------------------------------------------------------- |
| GitHub Actions runner | `ubuntu-latest` | https://github.com/actions/runner/releases                |
| Node.js (CI)          | v22.x LTS       | https://nodejs.org/en/about/previous-releases             |
| PM2                   | v5.x            | https://pm2.keymetrics.io/docs/usage/pm2-doc-single-page/ |

> [!NOTE]
> When upgrading Node.js in CI, update **both** `.github/workflows/pr-checks.yml` (`node-version`) and the VPS PM2 runtime together. Mismatched versions between CI and production can cause `dist/` compilation to produce incompatible binaries.
