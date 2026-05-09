# Caching Roadmap (NestJS + Redis)

> **Trio nav**: You are in `roadmaps/` (phase-gated plans).
> For the theory (TTL tiers, Cache-Aside, stampede prevention) → [`learning/caching.md`](../learning/caching.md)
> For implementation rules (key naming, CacheService rule, what not to cache) → [`reference/caching.md`](../reference/caching.md)

> [!CAUTION]
> **Phase 3 only. Do not implement Redis caching before Phase 3.**
> In Phase 2: no Redis caching. Rate limiting uses in-memory `express-rate-limit` with a memory store only.

---

## Phase 2 — Preparation Only (▶ CURRENT)

Do this now, but do not wire Redis yet:
- `[ ]` Finalize the cache key naming convention (see [`reference/caching.md`](../reference/caching.md) section 1)
- `[ ]` Document which endpoints will be cached in Phase 3 (e.g., `GET /posts` — WARM tier, 5 min TTL)
- `[ ]` Identify which write operations must invalidate which cache keys

---

## Phase 3 — Implementation Plan

### Step 1 — CacheService Wrapper
Build a single `CacheService` in `common/infrastructure/cache/CacheService.ts` that wraps `@nestjs/cache-manager`. This service must:
- Catch all Redis errors and return `null` (fail-open — never throw to caller)
- Log a `warn` on any caught error with the key and error context
- Be the **only** entry point for cache reads and writes across the entire application

**Technology**: `@nestjs/cache-manager` + `cache-manager-redis-yet`

### Step 2 — Cache Key Convention
All keys follow the convention defined in [`reference/caching.md`](../reference/caching.md). Register key templates as constants in `common/infrastructure/cache/cache-keys.ts`:
```typescript
export const CacheKeys = {
  postsByUser: (userId: string, page: number) => `posts:user:${userId}:page:${page}`,
  postDetail:  (postId: string)               => `posts:detail:${postId}`,
};
```

### Step 3 — Explicit Invalidation on Mutations
After any `POST`, `PATCH`, or `DELETE` on a resource, call `CacheService.del(keys)` with all affected keys. Use `SCAN + DEL` for pattern-based invalidation. Never use `KEYS` in production.

### Step 4 — Redis-Backed Rate Limiting
When moving to Redis rate limiting (Phase 3), replace the in-memory `express-rate-limit` store with `rate-limit-redis`. This ensures rate limit counters are shared across all PM2 workers:
```typescript
import RedisStore from 'rate-limit-redis';
// Use RedisStore instead of MemoryStore
```

---

### 📌 Version Snapshot

| Technology | Version | Migration guide |
|---|---|---|
| `@nestjs/cache-manager` | v5.x (NestJS 10) | https://docs.nestjs.com/techniques/caching |
| `cache-manager-redis-yet` | v5.x | https://github.com/jaredwray/cacheable/blob/main/packages/cache-manager-redis-yet/CHANGELOG.md |
| `rate-limit-redis` | v4.x | https://github.com/express-rate-limit/rate-limit-redis/blob/main/CHANGELOG.md |

> [!NOTE]
> NestJS v10 changed from `cache-manager` v4 to v5, which had breaking API changes. If upgrading NestJS, re-verify `CacheService` against the `@nestjs/cache-manager` v5 API before deploying.
