# Architecture — Theory & Mental Models

> **Trio nav**: You are in `learning/` (theory).
> For daily rules → [`reference/backend-nestjs.md`](../reference/backend-nestjs.md)
> For what to build next → [`roadmaps/learning-roadmap.md`](../roadmaps/learning-roadmap.md)

---

## 1. System Overview

```
User → Flutter App → NestJS API → PostgreSQL (source of truth)
                               → Redis (cache · rate limiting · jobs)
                               → Social Platform APIs (Meta, TikTok…)
                     ↑
              Background Workers (pick jobs from Redis queues)
```

**Stack choices:**
- **Backend**: NestJS (TypeScript) — because it provides a DI container and module system that maps perfectly to Clean Architecture boundaries.
- **Database**: PostgreSQL — relational, ACID-compliant, the right choice when you need ownership of data with complex relationships.
- **Cache/Queue**: Redis — fast, durable enough for queues, standard for rate limiting.
- **Frontend**: Flutter — mobile-first with web capability from a single Dart codebase.

---

## 2. Clean Architecture — The Four Rings

Clean Architecture organizes code into concentric rings. The single law governing all of them:

> **The Dependency Rule**: Source code dependencies can only point *inward*. Nothing in an inner ring knows anything about an outer ring.

```
┌─────────────────────────────────────────────┐
│  Interface / Presentation (Controllers)      │  ← NestJS, HTTP
│  ┌───────────────────────────────────────┐   │
│  │  Infrastructure (Repos, Prisma, APIs) │   │  ← Prisma, Redis, Axios
│  │  ┌─────────────────────────────────┐  │   │
│  │  │  Application (Use Cases, DTOs)  │  │   │  ← Orchestrates domain
│  │  │  ┌───────────────────────────┐  │  │   │
│  │  │  │  Domain (Entities, VOs)   │  │  │   │  ← Pure TypeScript. No imports.
│  │  │  └───────────────────────────┘  │  │   │
│  │  └─────────────────────────────────┘  │   │
│  └───────────────────────────────────────┘   │
└─────────────────────────────────────────────┘

  Dependency arrows:  Interface → Application → Domain ← Infrastructure
```

### Ring 1: Domain (The Heart)
- **Contains**: Entities, Value Objects, Domain Errors, Repository *interfaces*
- **Rule**: Zero imports from NestJS, Prisma, or any framework. Pure TypeScript only.
- **Why**: Business rules change rarely. If they depend on Prisma, you can't swap your database without rewriting your rules.

### Ring 2: Application (The Orchestrator)
- **Contains**: Use Cases (`CreatePostUseCase`), DTOs, application-level interfaces
- **Rule**: Depends only on Domain. Never imports from Infrastructure. Returns `Result<T, AppError>`.
- **Why**: A use case describes *what* the system does, not *how* it stores data.

### Ring 3: Infrastructure (The Implementer)
- **Contains**: Repository implementations (Prisma), Mappers, Redis client, external API adapters
- **Rule**: Implements Domain interfaces. Knows about Prisma/Redis but the Domain does not know about Infrastructure.
- **Why**: Infrastructure is a detail. You can swap Prisma for TypeORM without touching Domain or Application.

### Ring 4: Interface / Presentation (The Translator)
- **Contains**: NestJS Controllers
- **Rule**: Thin. Extract DTO from HTTP request → call Use Case → map result to HTTP response. No business logic here.
- **Why**: The HTTP boundary is a delivery mechanism, not a business concern.

---

## 3. Functional Domains

Each domain maps to a NestJS module under `backend/src/modules/`:

| Domain | Responsibility | Phase |
|---|---|---|
| `auth` | Login, JWT issuance, token verification | Phase 1 ✅ |
| `users` | User profiles, account settings | Phase 1 ✅ |
| `posts` | Drafting, CRUD, validation | Phase 1 ✅ |
| `scheduling` | Time-zone-aware scheduling, delayed execution | Phase 3 |
| `social-accounts` | OAuth tokens, platform connections | Phase 3 |
| `publishing` | Workers, retry, platform delivery | Phase 3 |
| `analytics` | Metrics from platforms | Phase 4 |
| `billing` | Plans, subscriptions, limits | Phase 4 |

---

## 4. Data Flow — Scheduled Post (End-to-End)

```
1. Flutter app  →  POST /api/v1/posts (draft)
2. Controller   →  Validates DTO,  calls CreatePostUseCase
3. Use Case     →  Validates domain rules → IPostRepository.save()
4. Repository   →  Prisma INSERT → PostgreSQL
5. Scheduler    →  POST /api/v1/posts/:id/schedule
6. Use Case     →  Validates time → publishes job to Redis queue
7. Worker       →  Picks job at scheduled time
8. Worker       →  Calls SocialPlatformAdapter (per PostTarget platform)
9. Worker       →  Updates Post.status = PUBLISHED in PostgreSQL
10.Flutter app  →  Polls or receives WebSocket push → shows "Published"
```

---

## 5. Hexagonal Architecture (Ports & Adapters)

Clean Architecture is often called Hexagonal Architecture. The mental model is:

- **Port** = an interface defined by the Domain (e.g., `IPostRepository`, `IEmailService`)
- **Adapter** = an implementation of that port in the Infrastructure layer (e.g., `PrismaPostRepository`, `SendgridEmailService`)

The hexagon shape means the application core has no preferred "direction" — HTTP requests, CLI commands, and background jobs all enter through different *primary adapters*, and they all call the same use cases.

```
         [HTTP Controller]   [Worker]   [CLI]
                  ↓              ↓         ↓
              ┌───────────────────────────────┐
              │      Application Core          │
              │  (Use Cases + Domain + Ports)  │
              └───────────────────────────────┘
                  ↓              ↓         ↓
          [PrismaRepo]    [RedisClient]  [TwitterAPI]
```

---

## 6. External Integrations

Social platform adapters live in `backend/src/modules/integrations/`. Each must:
- Implement a port interface (e.g., `ISocialPublisher`)
- Handle token refresh, rate limit errors, and timeouts internally
- Never be called directly from controllers — always through a Use Case

See [`reference/resilience.md`](../reference/resilience.md) for the mandatory patterns (Circuit Breaker, Bulkhead, Retry) to apply when building any adapter.

---

## 7. Observability Architecture

See [`learning/observability.md`](../learning/observability.md) for the full theory.

High-level: every request gets a `correlationId` (UUID) that travels through:
- The HTTP layer → Use Case → Repository log → Redis job payload → Worker log

This allows you to reconstruct the full trace of any user action across async boundaries.

---

## 📚 Sources & References

### Books
| Book | Why read it | What to read |
|---|---|---|
| *Clean Architecture* — Robert C. Martin | The foundational text for the layer structure above | Chapters 15–22 (architecture section) |
| *Domain-Driven Design* — Eric Evans | DDD vocabulary: Aggregates, Bounded Contexts, Repositories | Part II: Building Blocks |
| *Designing Data-Intensive Applications* — Martin Kleppmann | Why PostgreSQL + Redis is the right stack | Chapters 1–3 |

### Videos
| Video | Why watch it | Link |
|---|---|---|
| ByteByteGo — "Clean Architecture Explained" | Visual walkthrough of the four rings | [youtube.com/watch?v=...](https://www.youtube.com/watch?v=C7MRkqP5NAs) |
| Hussein Nasser — "NestJS Clean Architecture" | NestJS-specific implementation | Search "Hussein Nasser NestJS Clean Architecture" |
| ByteByteGo — "SQL vs NoSQL" | Why PostgreSQL over MongoDB for this system | [youtube.com/watch?v=...](https://www.youtube.com/watch?v=_Ss42Vb1SU4) |

### Official Docs
| Resource | Link |
|---|---|
| NestJS — Architecture Overview | https://docs.nestjs.com/first-steps |
| NestJS — Custom Providers (DI) | https://docs.nestjs.com/fundamentals/custom-providers |
| Prisma — Data Modeling | https://www.prisma.io/docs/concepts/components/prisma-schema |

### Articles
| Article | Key takeaway | Link |
|---|---|---|
| "The Clean Architecture" — Robert Martin | Original blog post distilling the concept | https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html |
| "Hexagonal Architecture" — Alistair Cockburn | The Ports & Adapters origin article | https://alistair.cockburn.us/hexagonal-architecture/ |

---

*Next: [`learning/ddd.md`](./ddd.md) — Domain-Driven Design concepts that map directly to the Domain ring above.*
