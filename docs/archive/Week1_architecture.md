## Social Media Management SaaS — Week 1 Architecture

> **Note**: Superseded by current DDD structure in `docs/architecture.md`. Use for domain model reference only.

## Purpose

- SaaS to manage social media posts for medium businesses in Algeria
- Balanced architecture: production-ready, scalable, not overengineered

## Tech Stack

| Layer | Technology | Reason |
|-------|------------|--------|
| Language | TypeScript | Strong typing, future scalability |
| Framework | NestJS | Modular, DI, production-ready patterns |
| API | NestJS Controllers | Clear structure for HTTP layer |
| Worker / Jobs | BullMQ (Redis) | Background job queue, retry/recovery support |
| Database | PostgreSQL | Source of truth, relational data |
| Cache | Redis | Short-term storage, worker coordination |
| Testing | Jest | Unit & integration tests |
| Docs / Diagrams | Markdown + draw.io | Versioned architecture artifacts |
| Version Control | Git | Branching strategy + hooks |

## Folder Structure

```text
src/
├─ api/             # HTTP controllers
├─ worker/          # Background worker + recovery scanner
├─ domain/          # Entities, business rules
├─ infrastructure/  # DB, Redis, external API clients
├─ shared/          # Types, constants, utils

tests/              # Unit & integration tests
docs/               # Architecture diagrams, ERDs, state machines
.gitignore
README.md
package.json
tsconfig.json
```

## Domain Model

- **Post**
  - Attributes: `id`, `content`, `status` (draft/scheduled/published), `scheduled_for`
- **PostTarget**
  - Attributes: `id`, `platform`, `user_id`, `post_id`, `status` (pending/published/failed)

Workers handle:

- Publishing to external APIs
- Recovery/retry logic

## PostTarget State Machine

- **Pending → Publishing**: Job picked up by worker
- **Publishing → Published**: Successful API call (terminal success state)
- **Publishing → Failed**: API error or timeout
- **Failed → Retry → Publishing**: Transient error triggers retry backoff

```mermaid
stateDiagram-v2
    [*] --> Pending
    Pending --> Publishing
    Publishing --> Published : Success
    Publishing --> Failed : Error
    Failed --> Retry : Transient Error
    Retry --> Publishing : Backoff complete
    Published --> [*]
```

## Notes

- Idempotency must be ensured.
- Recovery scanner in worker handles retries.
- Redis is ephemeral cache; PostgreSQL is source of truth.

