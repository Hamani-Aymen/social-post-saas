# Domain-Driven Design — Theory & Mental Models

> **Trio nav**: You are in `learning/` (theory).
> For concrete DDD building block rules → [`reference/domain-patterns.md`](../reference/domain-patterns.md)
> For the NestJS module structure → [`reference/backend-nestjs.md`](../reference/backend-nestjs.md)

---

## 1. Why DDD for a Social Posting SaaS?

A social posting SaaS is a **complex domain** with rich business rules:
- A Post has different validation rules per platform (character limits, media constraints per Facebook vs Instagram vs TikTok).
- A Schedule has timezone logic, platform-rate-limit awareness, and retry semantics.
- A SocialAccount has token lifecycle, permission scope, and revocation semantics.

Without DDD, this logic leaks into controllers, database models, and utility functions. The result is spaghetti that is impossible to test and dangerous to change. DDD gives us a vocabulary and structure to keep business rules explicit, isolated, and testable.

---

## 2. Core DDD Vocabulary

### Ubiquitous Language
The single most important DDD concept. Every term used in code, docs, PRs, and conversations must match the domain language:

| ❌ Technical term | ✅ Domain term |
|---|---|
| `user_post_record` | `Post` |
| `platform_connection` | `SocialAccount` |
| `publish_job` | `ScheduledDelivery` |
| `status_flag = 2` | `PostStatus.Published` |

If a new developer reads the code and the domain expert reads the code, and they can have the same conversation about it — you have Ubiquitous Language.

### Entity
An object that has a **unique identity** that persists across time and state changes.

```
Post (id: "post_abc123")
  - content changes → it's still the same Post
  - status changes DRAFT → SCHEDULED → PUBLISHED → still the same Post
  - identity is preserved by its unique id
```

**Rule**: An Entity's identity (ID) never changes. Its state can.

### Value Object
An object defined entirely by its **values**, not by identity. Two Value Objects with identical properties are identical.

```
PostContent("Hello world")  ==  PostContent("Hello world")  ← EQUAL
Email("a@b.com")            !=  Email("c@d.com")            ← NOT EQUAL
```

**Rule**: Value Objects are immutable. If you need to "change" one, you create a new one.

**Examples in this project**: `Email`, `Password` (hashed), `PostContent` (with character-limit validation), `ScheduledTime` (with timezone).

### Aggregate
A cluster of Entities and Value Objects treated as a single unit for data changes. One Entity is the **Aggregate Root** — the only entry point for modifying anything inside the cluster.

```
Aggregate: Post
├── Post (Aggregate Root)
├── PostContent (Value Object)
├── PlatformTarget[] (Value Object — which platforms to post to)
└── ScheduleInfo (Value Object — when to publish)
```

**Rule**: You always save and load the entire Aggregate together. You never modify `PostContent` directly — you go through `Post.updateContent(...)`.

### Domain Service
Logic that doesn't naturally belong to a single Entity or Value Object. Used when an operation spans multiple Aggregates.

```
PostPublishingService.publish(post, socialAccount)
  → This spans two aggregates (Post + SocialAccount)
  → Neither owns the other, so the logic lives in a Domain Service
```

### Repository (Port)
An interface defined in the Domain layer that describes how to persist and retrieve Aggregates. The Domain does not know *how* data is stored — only that it can be.

```typescript
interface IPostRepository {
  findById(id: string): Promise<Post | null>;
  save(post: Post): Promise<void>;
  findAllByUser(userId: string): Promise<Post[]>;
}
```

### Bounded Context
A **clear boundary** within which a specific domain model applies. Inside the Billing context, "User" means a subscription holder with a payment method. Inside the Posts context, "User" means a content creator with a post history. Same word, different model — separated by a Bounded Context boundary.

In our NestJS architecture, each **module** is a Bounded Context:
```
modules/
  auth/        ← Bounded Context: authentication
  posts/       ← Bounded Context: content creation
  scheduling/  ← Bounded Context: delivery timing
  billing/     ← Bounded Context: plans and payments
```

---

## 3. Domain Events (Awareness — Phase 4)

When something significant happens in the domain, it publishes a **Domain Event**:

```
Post.publish() → emits PostPublishedEvent { postId, userId, platform, publishedAt }
```

Other Bounded Contexts react to this event without the Posts context knowing about them:
- `analytics/` records the publish in the metrics table
- `billing/` decrements the user's monthly post quota

> **Phase gate**: Domain Events and event-driven architecture are Phase 4 concepts. Document them now to understand the final shape, but do not implement them until Phase 4.

---

## 4. How DDD Maps to Our Folder Structure

```
modules/posts/
├── domain/
│   ├── entities/
│   │   └── Post.ts               ← Aggregate Root
│   ├── value-objects/
│   │   ├── PostContent.ts        ← validates character limits
│   │   └── PostStatus.ts         ← enum + transition rules
│   ├── errors/
│   │   ├── PostNotFoundError.ts
│   │   └── InvalidPostStatusError.ts
│   └── repositories/
│       └── IPostRepository.ts    ← Port (interface only)
├── application/
│   └── use-cases/
│       ├── CreatePost/
│       │   ├── CreatePostUseCase.ts
│       │   └── CreatePostDto.ts
│       └── UpdatePost/
│           ├── UpdatePostUseCase.ts
│           └── UpdatePostDto.ts
├── infrastructure/
│   ├── repositories/
│   │   └── PrismaPostRepository.ts  ← Adapter (implements port)
│   └── mappers/
│       └── PostMapper.ts            ← Prisma ↔ Domain translation
└── presentation/
    └── posts.controller.ts          ← HTTP entry point only
```

---

## 📚 Sources & References

### Books
| Book | What to read | Why |
|---|---|---|
| *Domain-Driven Design* — Eric Evans (2003) | Part I "Putting the Domain Model to Work" (Ch 1–4), Part II "Building Blocks" (Ch 5–10) | The original text. Dense but essential. |
| *Implementing Domain-Driven Design* — Vaughn Vernon | Chapters 1–5 | More practical than Evans, better code examples |
| *Clean Architecture* — Robert C. Martin | Ch 20–22 "Clean Architecture" | How DDD layers map to Clean Architecture rings |

### Videos
| Video | Link | Why |
|---|---|---|
| "DDD in 100 Seconds" — ByteByteGo | https://www.youtube.com/watch?v=T29WzvaPNc8 | Fast mental model primer |
| "Domain Driven Design: The Good Parts" — Jimmy Bogard | https://www.youtube.com/watch?v=U6CoveaTOjk | Applied DDD without over-engineering |
| "Modular Monolith vs Microservices" — Milan Jovanović | https://www.youtube.com/watch?v=1EEIKCrn8l4 | Why our NestJS modules = Bounded Contexts |

### Articles
| Article | Link |
|---|---|
| "DDD Aggregates" — Martin Fowler Bliki | https://martinfowler.com/bliki/DDD_Aggregate.html |
| "Bounded Context" — Martin Fowler Bliki | https://martinfowler.com/bliki/BoundedContext.html |
| "Value Objects" — Martin Fowler Patterns of EAA | https://martinfowler.com/eaaCatalog/valueObject.html |

### Official Docs
| Resource | Link |
|---|---|
| NestJS — Modules | https://docs.nestjs.com/modules |
| NestJS — Custom Providers / DI | https://docs.nestjs.com/fundamentals/custom-providers |

---

### 📌 Version Snapshot
*This document was last verified against:*

| Technology | Version |
|---|---|
| NestJS | v10.x |
| TypeScript | v5.x |
| Prisma | v6.x |

> [!NOTE]
> If a major version change occurs in any technology above, re-verify the folder structure and module patterns in this document against the official migration guides.
