# docs/ — Documentation Index

> **You are here.** This is the single entry-point for all project documentation.
> Every agent and contributor reads this first.

---

## How docs are organized

| Folder         | Purpose                                                                                                                            | Who reads it          |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| `product/`     | **Versioned deliverables.** _What_ ships in v0.1, v0.2, v1.0 (API + app). Balances API vs Flutter.                                 | Planning & review     |
| `learning/`    | **Theory & mental models.** _Why_ things work. Includes curated books, videos, and official sources. Read to understand a concept. | Everyone learning     |
| `reference/`   | **Rules & conventions.** _How_ to write code today. Agents enforce these.                                                          | Everyone coding       |
| `roadmaps/`    | **Phase-gated learning plans.** _When_ infra (Redis, queues) is allowed. Framework/library specific.                               | Planning & review     |
| `adr/`         | **Architecture Decision Records.** Why we chose X over Y.                                                                          | Architects & agents   |
| `ai/`          | **Agent governance.** Definition of Done, traceability.                                                                            | AI-assisted work      |
| `operational/` | **DevOps & release playbooks.** Git workflow, CI/CD, SRE.                                                                          | Deploying & operating |
| `features/`    | **Feature blueprints.** How individual product features span the codebase.                                                         | Feature work          |
| `archive/`     | Superseded or historical documents.                                                                                                | Historical reference  |

---

## Product (Versioned API + App)

| Document                                                                               | What it plans                                     |
| -------------------------------------------------------------------------------------- | ------------------------------------------------- |
| [`product/SCOPE.md`](./product/SCOPE.md) ← **SCOPE AUTHORITY**                         | MVP in/out, no-assumption rule, platform list     |
| [`product/DISCOVERY_CHECKLIST.md`](./product/DISCOVERY_CHECKLIST.md) ← **BEFORE CODE** | 11 gates, gaps, assumptions — readiness to build  |
| [`product/WORKSHOP_QUESTIONS.md`](./product/WORKSHOP_QUESTIONS.md)                     | Full question bank (Q1–Q85) — owner answers       |
| [`product/PRODUCT_DEFINITION.md`](./product/PRODUCT_DEFINITION.md)                     | Vision, market, Algeria e-commerce positioning    |
| [`product/PRODUCT_ROADMAP.md`](./product/PRODUCT_ROADMAP.md) ← **SHIP TRACK**          | v0.1 → v0.2 → v1.0 checklists for API and Android |
| [`product/FEATURE_CATALOG.md`](./product/FEATURE_CATALOG.md)                           | Full feature backlog and ideas                    |
| [`product/VERSIONING.md`](./product/VERSIONING.md)                                     | Semver, API versioning, release tags              |

**Read order:** [`SCOPE.md`](./product/SCOPE.md) → [`learning-roadmap.md`](./roadmaps/learning-roadmap.md) (phase gates) → [`PRODUCT_ROADMAP.md`](./product/PRODUCT_ROADMAP.md) (what to ship).

---

## Architecture decisions & governance

| Document                                           | Purpose                                                                  |
| -------------------------------------------------- | ------------------------------------------------------------------------ |
| [`adr/`](./adr/)                                   | ADR index — Flutter: ADR-004 (Bloc), ADR-009 (stack; supersedes ADR-005) |
| [`ai/GOVERNANCE.md`](./ai/GOVERNANCE.md)           | Definition of Done, quality gates for agents                             |
| [`ai/CURSOR_WORKFLOW.md`](./ai/CURSOR_WORKFLOW.md) | Jira → PR pipeline (Pro path), slash commands, automation tiers          |

---

## Learning (Theory + Sources)

| Document                                                                 | What you'll learn                                                       |
| ------------------------------------------------------------------------ | ----------------------------------------------------------------------- |
| [`learning/architecture.md`](./learning/architecture.md)                 | System overview, Clean Architecture layers, Dependency Rule, data flow  |
| [`learning/flutter-architecture.md`](./learning/flutter-architecture.md) | Flutter layers, get_it, go_router, domain boundary (ADR-009)            |
| [`learning/ddd.md`](./learning/ddd.md)                                   | Domain-Driven Design: Bounded Contexts, Aggregates, Ubiquitous Language |
| [`learning/error-handling.md`](./learning/error-handling.md)             | Result Pattern theory, operational vs programmer errors                 |
| [`learning/observability.md`](./learning/observability.md)               | Structured logging, Correlation IDs, monitoring vs observability        |
| [`learning/background-jobs.md`](./learning/background-jobs.md)           | Why async queues, job lifecycle, Dead Letter Queues, Worker patterns    |
| [`learning/caching.md`](./learning/caching.md)                           | Cache strategies, TTL tiers, Cache-Aside, Stampede prevention           |
| [`learning/database.md`](./learning/database.md)                         | Zero-downtime migrations, index economics, connection pooling           |
| [`learning/resilience.md`](./learning/resilience.md)                     | Circuit breakers, bulkheads, retries, chaos engineering                 |

---

## 📋 Reference (Rules & Daily How-To)

| Document                                                           | What rules it enforces                                            |
| ------------------------------------------------------------------ | ----------------------------------------------------------------- |
| [`reference/backend-nestjs.md`](./reference/backend-nestjs.md)     | NestJS project structure, Prisma rules, Redis usage, HTTP design  |
| [`reference/frontend-flutter.md`](./reference/frontend-flutter.md) | Flutter layout, Bloc, get_it, go_router, OpenAPI client (ADR-009) |
| [`reference/coding-standards.md`](./reference/coding-standards.md) | TypeScript style, naming, Result Pattern, Husky hooks             |
| [`reference/testing.md`](./reference/testing.md)                   | Test pyramid, naming conventions, coverage targets                |
| [`reference/security.md`](./reference/security.md)                 | Auth, headers, rate limiting, secrets, trust proxy                |
| [`reference/performance.md`](./reference/performance.md)           | DB indexing, connection pools, caching rules, health probes       |
| [`reference/domain-patterns.md`](./reference/domain-patterns.md)   | Entity, Value Object, Use Case, Repository, Mapper rules          |
| [`reference/resilience.md`](./reference/resilience.md)             | Circuit breaker order, retry rules, timeout hierarchy             |
| [`reference/background-jobs.md`](./reference/background-jobs.md)   | Queue naming, job types, retry policy, DLQ rules                  |
| [`reference/caching.md`](./reference/caching.md)                   | Key naming, TTL tiers, CacheService rules, invalidation           |
| [`reference/database.md`](./reference/database.md)                 | Migration checklist, index policy, pool sizing                    |

---

## 🗺️ Roadmaps (Phase-Gated Plans)

| Document                                                                              | Phase    | What it plans                                    |
| ------------------------------------------------------------------------------------- | -------- | ------------------------------------------------ |
| [`roadmaps/learning-roadmap.md`](./roadmaps/learning-roadmap.md) ← **LEARNING GATES** | All      | 8-week phased learning. Phase gate document.     |
| [`product/PRODUCT_ROADMAP.md`](./product/PRODUCT_ROADMAP.md) ← **SHIP NEXT**          | Product  | Versioned API + Android deliverables.            |
| [`roadmaps/testing-roadmap.md`](./roadmaps/testing-roadmap.md)                        | 1 → 3    | Testing evolution: unit → integration → contract |
| [`roadmaps/database-roadmap.md`](./roadmaps/database-roadmap.md)                      | 2 → 3    | Prisma migrations, indexes, pool sizing          |
| [`roadmaps/background-jobs-roadmap.md`](./roadmaps/background-jobs-roadmap.md)        | Phase 3  | BullMQ integration in NestJS                     |
| [`roadmaps/caching-roadmap.md`](./roadmaps/caching-roadmap.md)                        | Phase 3  | Redis CacheService, rate limiting                |
| [`roadmaps/ci-cd-roadmap.md`](./roadmaps/ci-cd-roadmap.md)                            | Phase 2+ | Trust proxy, PM2 scaling, health checks          |
| [`roadmaps/chaos-engineering.md`](./roadmaps/chaos-engineering.md)                    | Phase 4  | Game day scenarios, resilience experiments       |
| [`roadmaps/technical-debt.md`](./roadmaps/technical-debt.md)                          | Ongoing  | Tracked tech debt items                          |

---

## 🔧 Operational (DevOps & SRE)

| Document                                                                                                 | What it covers                                          |
| -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| [`operational/git-workflow.md`](./operational/git-workflow.md)                                           | Branch strategy, commit conventions, Husky hooks        |
| [`operational/jira-integration.md`](./operational/jira-integration.md)                                   | Jira SPS setup from scratch, MCP, GitHub sync           |
| [`operational/jira-backlog-seed.md`](./operational/jira-backlog-seed.md)                                 | Backlog seed for agent after SPS project created        |
| [`operational/release-management.md`](./operational/release-management.md)                               | Release train, hotfix workflow, Jira sync               |
| [`operational/ci-cd-architecture.md`](./operational/ci-cd-architecture.md)                               | Reverse proxy topology, trust proxy, PM2 modes          |
| [`operational/sre-slos.md`](./operational/sre-slos.md)                                                   | SLI/SLO/SLA definitions, error budgets, Phase 2 targets |
| [`operational/incidents/000_POSTMORTEM_TEMPLATE.md`](./operational/incidents/000_POSTMORTEM_TEMPLATE.md) | Blameless postmortem template                           |

---

## 🧩 Features

| Document                                                           | Feature                                           |
| ------------------------------------------------------------------ | ------------------------------------------------- |
| [`features/posts.md`](./features/posts.md)                         | Posts module: use cases, storage, scheduling flow |
| [`features/auth.md`](./features/auth.md)                           | JWT auth: API + Flutter token flow                |
| [`features/integrations.md`](./features/integrations.md)           | OAuth + sync multi-platform publish (v1.0 MVP)    |
| [`learning/ecosystem-lessons.md`](./learning/ecosystem-lessons.md) | Lessons from sibling repos in `c:\dev\`           |

---

## 📦 Archive

| Document                                                           | Why archived                             |
| ------------------------------------------------------------------ | ---------------------------------------- |
| [`archive/Week1_architecture.md`](./archive/Week1_architecture.md) | Superseded by `learning/architecture.md` |
