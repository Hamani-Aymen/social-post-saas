# Caching — Rules & Conventions

> **Trio nav**: You are in `reference/` (rules).
> For the theory (why caching works, stampede prevention) → [`learning/caching.md`](../learning/caching.md)
> For the Redis+NestJS build plan → [`roadmaps/caching-roadmap.md`](../roadmaps/caching-roadmap.md)

> [!IMPORTANT]
> **Phase gate**: Redis caching infrastructure is Phase 3. In Phase 2, no caching is added. The rules below are for implementation time.

---

## 1. Key Naming Convention

All cache keys must follow this pattern:
```
<domain>:<resource>:<identifier>[:<qualifier>]

posts:user:usr_123
posts:user:usr_123:page:1
posts:detail:post_abc
social-accounts:user:usr_123
rate-limit:login:192.168.1.1
```

**Never**: `cache_123`, `user_data`, `myKey`.

Rules:
- All lowercase
- Colon-separated segments
- Domain prefix always first
- IDs are positional, not named (no `id=123`)

---

## 2. TTL Standards (applies from Phase 3)

| Data type | TTL | Tier |
|---|---|---|
| Rate limit counters | 60s–15m | HOT |
| Post list (paginated) | 5 min | WARM |
| User permissions/roles | 5 min | WARM |
| Social account tokens (metadata, not the token itself) | 10 min | WARM |
| Platform rate limit windows | 15 min | WARM |
| App config / feature flags | 1 hour | COLD |

---

## 3. The CacheService Rule — No Direct Redis Calls

You **must not** call Redis directly from controllers, use cases, or repositories. All cache access goes through a dedicated `CacheService` in `common/infrastructure/cache/CacheService.ts`:

```typescript
// ❌ Never do this in a use case or controller:
await this.redis.get('posts:user:usr_123');

// ✅ Always use CacheService:
await this.cache.get<PostListDto>('posts:user:usr_123');
```

`CacheService` must:
- Wrap all operations in `try/catch`
- Return `null` on any error (fail-open — never throw to caller)
- Log `warn` on errors with the key and error message

---

## 4. Invalidation Rules

After any mutating operation (create/update/delete), explicitly delete affected keys:

| Operation | Keys to invalidate |
|---|---|
| User creates a post | `posts:user:<userId>:*` (all pages) |
| User deletes a post | `posts:user:<userId>:*` + `posts:detail:<postId>` |
| User updates a post | `posts:detail:<postId>` |
| User links a social account | `social-accounts:user:<userId>` |

Use `SCAN` + `DEL` for pattern-based deletion. Never use `KEYS` in production (blocks Redis).

---

## 5. What Must NOT Be Cached

| Data | Reason |
|---|---|
| JWT tokens / refresh tokens | Security — must validate live against DB always |
| OAuth access tokens | Revocation must be immediate |
| POST/PUT/DELETE responses | Mutating operations are never cached |
| Billing/payment data | Stale = financial errors |
