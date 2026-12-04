# Domain Patterns — Rules & Conventions

> **Trio nav**: You are in `reference/` (rules).
> For DDD theory and vocabulary → [`learning/ddd.md`](../learning/ddd.md)
> For error handling theory → [`learning/error-handling.md`](../learning/error-handling.md)
> For NestJS module structure → [`reference/backend-nestjs.md`](./backend-nestjs.md)

---

## 1. File Structure (Required)

Every domain module must follow this exact layout:

```
modules/<domain>/
├── domain/
│   ├── entities/
│   │   └── <Domain>.ts            ← Aggregate Root
│   ├── value-objects/
│   │   └── <ValueObject>.ts
│   ├── errors/
│   │   ├── <Domain>NotFoundError.ts
│   │   └── <Domain>InvalidStateError.ts
│   └── repositories/
│       └── I<Domain>Repository.ts  ← Interface only (Port)
├── application/
│   └── use-cases/
│       └── <Action><Domain>/
│           ├── <Action><Domain>UseCase.ts
│           └── <Action><Domain>Dto.ts
├── infrastructure/
│   ├── repositories/
│   │   └── Prisma<Domain>Repository.ts  ← Implements the Port
│   └── mappers/
│       └── <Domain>Mapper.ts
└── presentation/
    └── <domain>.controller.ts
```

---

## 2. Entity Rules

- Entities must be created via a static factory method `create()` that validates invariants.
- No public property setters. All state changes happen through explicit named methods.
- Entities must not import from `@nestjs/common`, `prisma`, or any framework.

```typescript
// ✅ Correct:
post.publish();
post.updateContent(new PostContent('Updated text'));

// ❌ Wrong:
post.status = 'published';
post.content = 'Updated text';
```

---

## 3. Value Object Rules

- Value Objects must be immutable (constructor sets `readonly` fields, no setters).
- Must implement an `equals()` method comparing by value, not by reference.
- Must validate their constraints in the constructor and throw / return `Result.fail()` on invalid input.

```typescript
// PostContent validates character limit at construction time
const content = PostContent.create('Hello world');
if (content.isFailure) {
  return Result.fail(content.error);
}
```

---

## 4. Use Case Rules

- Every use case has exactly **one** `execute()` method.
- Use case signatures: `execute(dto: InputDto): Promise<Result<OutputDto, AppError>>` — see [`Result`](backend/src/common/core/Result.ts) for the type definition; use `Result.ok()` for success and `Result.fail()` for errors.
- Use cases depend only on repository **interfaces**, never on Prisma directly.
- Use cases must not contain HTTP-related code (no `Request`, `Response`, `HttpStatus`).

---

## 5. Domain Error Naming

Domain errors live in `domain/errors/`. Name them after the business condition:

```
<Domain><Condition>Error

PostNotFoundError         ← 404
PostInvalidStatusError    ← 422 (e.g., cannot publish a deleted post)
PostContentTooLongError   ← 422
UserAlreadyExistsError    ← 409
```

Always extend the base `AppError` from `common/core/AppError.ts`:
```typescript
export class PostNotFoundError extends AppError {
  constructor(postId: string) {
    super(`Post with id "${postId}" not found`, 404, true);
  }
}
```

---

## 6. Mapper Rules

Mappers in `infrastructure/mappers/` have **three** static methods:

| Method | From | To | Layer |
|---|---|---|---|
| `toDomain(raw)` | `Prisma.Post` | `Post` (Domain Entity) | Infrastructure → Domain |
| `toPersistence(entity)` | `Post` (Domain Entity) | `Prisma.PostCreateInput` | Domain → Infrastructure |
| `toDto(entity)` | `Post` (Domain Entity) | `PostResponseDto` | Domain → Presentation |

Mappers must never call the database. They are pure transformation functions.

---

## 7. Repository Interface Rules

Interfaces live in `domain/repositories/` and must only use Domain types — never Prisma types:

```typescript
// ✅ Correct — uses Domain Entity and primitives
interface IPostRepository {
  findById(id: string): Promise<Post | null>;
  findByUserId(userId: string, page: number, limit: number): Promise<Post[]>;
  save(post: Post): Promise<void>;
  delete(id: string): Promise<void>;
}

// ❌ Wrong — leaks Prisma into Domain
interface IPostRepository {
  findById(id: string): Promise<Prisma.Post | null>;
}
```
