# Error Handling — Theory & Mental Models

> **Trio nav**: You are in `learning/` (theory).
> For the implementation rules (Result Pattern syntax) → [`reference/coding-standards.md`](../reference/coding-standards.md)
> For when global error handling gets added → [`roadmaps/learning-roadmap.md`](../roadmaps/learning-roadmap.md)

---

## 1. The Invisible Contract Problem

In traditional TypeScript/Node.js, functions communicate failure by throwing exceptions. This creates an **invisible contract**:

```typescript
// What does this signature tell you?
async function publishPost(userId: string, content: string): Promise<Post>
```

It tells you nothing about failure. What if `userId` doesn't exist? What if the Twitter API is down? What if content exceeds 280 characters? The return type says it *always* returns a `Post`. The only way to know it can fail is to read the source code — and the source code of every function *it* calls.

**The fatal consequence**: if a caller forgets `try/catch`, an exception becomes an Unhandled Promise Rejection, potentially crashing the Node.js process.

---

## 2. The Result Pattern — Making Failure Explicit

Instead of throwing for expected domain failures, return a type that forces the caller to handle both success and failure:

```typescript
// Now the signature tells the truth:
async function publishPost(userId: string, content: string): Promise<Result<Post, AppError>>
```

The TypeScript compiler **cannot** let you access `Post` without first checking if the operation succeeded:

```typescript
const result = await publishPost(userId, content);

if (result.isFailure) {
  // You MUST handle the error path
  return res.status(result.error.statusCode).json({ message: result.error.message });
}

// TypeScript now knows result.getValue() is safe
const post = result.getValue();
```

This pattern is sometimes called **Railway-Oriented Programming** (ROP) — your execution runs on two tracks: success and failure. Every function either keeps you on the success track or switches you to the failure track.

---

## 3. Operational Errors vs Programmer Errors

Not all errors are equal. The most important distinction in any Node.js system:

| Category | What it means | How to handle |
|---|---|---|
| **Operational Error** | Expected failure in correct code. "User not found", "Rate limit exceeded", "Invalid email format". | Return via `Result.fail(new SpecificError())`. Never throw. |
| **Programmer Error** | A bug. Null pointer, wrong type passed, logic error, out of memory. | Let it `throw`. Do NOT catch and swallow. Let PM2 restart the process. |

**Why this distinction matters**: In most Node.js codebases, every `try/catch` block masks programmer errors. Engineers add catch blocks to prevent crashes, which hides the bug, which means the bug never gets fixed.

Our approach: use `Result` for operational errors, `throw` only for programmer errors. When PM2 logs a crash, it is always a real bug, not a normal domain failure.

---

## 4. The AppError Hierarchy

All domain-level errors extend a single `AppError` base class:

```
AppError (base)
├── NotFoundError        (404)
├── UnauthorizedError    (401)
├── ForbiddenError       (403)
├── ValidationError      (422)
├── ConflictError        (409)
└── ExternalServiceError (502)
```

The global exception filter in NestJS maps `AppError` subclasses to their HTTP status codes automatically. Controllers never need to know about status codes.

---

## 5. Global Exception Filter — The Last Line of Defense

Programmer errors that escape (rare bugs) are caught by NestJS's global exception filter. This filter:
1. Logs the full stack trace as `ERROR`
2. Returns a sanitized `500 Internal Server Error` JSON (no stack trace exposed to the client)
3. Does NOT re-throw (prevents process crash from HTTP context)

---

## 📚 Sources & References

### Books
| Book | What to read | Why |
|---|---|---|
| *Release It!* — Michael Nygard (2nd ed) | Chapter 4 "Stability Patterns" | Explains why unhandled errors cascade and how to contain them |
| *Node.js Design Patterns* — Casciaro & Mammino (3rd ed) | Chapter 4 "Asynchronous Control Flow Patterns" | Comprehensive error handling in async Node.js |

### Videos
| Video | Link | Why |
|---|---|---|
| "Error Handling in Node.js" — Hussein Nasser | https://www.youtube.com/watch?v=62PyxOB3Rqc | Operational vs programmer errors, exactly this topic |
| "Railway Oriented Programming" — Scott Wlaschin (F# but concept is universal) | https://www.youtube.com/watch?v=fYo3LN9Vf_M | The theory behind Result/Either pattern |

### Articles
| Article | Link |
|---|---|
| "Error Handling in Node.js — Best Practices" — Yoni Goldberg (Node.js Best Practices) | https://github.com/goldbergyoni/nodebestpractices#2-error-handling-practices |
| "Stop Using Exceptions Like This in TypeScript" — Kyle Shevlin | https://kyleshevlin.com/why-i-love-algebraic-data-types/ |
| "Practical Guide to the Result Pattern" — Vladimir Khorikov | https://enterprisecraftsmanship.com/posts/functional-c-handling-failures-input-errors/ |

### Official Docs
| Resource | Link |
|---|---|
| NestJS — Exception Filters | https://docs.nestjs.com/exception-filters |
| NestJS — Custom Exceptions | https://docs.nestjs.com/exception-filters#custom-exceptions |
| Node.js — Error Handling Guide | https://nodejs.org/en/docs/guides/domain-postmortem |

---

### 📌 Version Snapshot
*This document was last verified against:*

| Technology | Version | Migration guide if upgrading |
|---|---|---|
| NestJS | v10.x | https://docs.nestjs.com/migration-guide |
| TypeScript | v5.x | https://www.typescriptlang.org/docs/handbook/release-notes/overview.html |

> [!NOTE]
> If NestJS introduces breaking changes in exception filter APIs, re-verify section 5 and the `AppError` mapping in `common/filters/`.
