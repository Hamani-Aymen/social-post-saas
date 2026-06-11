# Caching — Theory & Mental Models

> **Trio nav**: You are in `learning/` (theory).
> For implementation rules (key naming, TTLs, CacheService) → [`reference/caching.md`](../reference/caching.md)
> For the Redis/NestJS build plan → [`roadmaps/caching-roadmap.md`](../roadmaps/caching-roadmap.md)

---

## 1. Why Cache?

Every database query has a cost: network round-trip + disk I/O + query planning. For frequently-read data that rarely changes, paying this cost on every request wastes resources and increases latency.

A cache is a fast key-value store that sits between your application and the database. The principle is simple:
- First request: miss → fetch from DB → store in cache → return result
- Subsequent requests: hit → return from cache (microseconds, no DB involved)

**When caching is appropriate:**
- Data that is expensive to compute (e.g., aggregated analytics)
- Data read far more than it is written (e.g., user permissions)
- Acceptable staleness window exists (e.g., post counts can be 5min stale)

**When caching is NOT appropriate:**
- Authentication tokens — validate signature and expiry on first encounter, but cached decoded/validated claims (or session lookup results and derived permissions) may be stored for the token TTL or shorter.
- Payment/billing data (stale = incorrect charges)
- Any data where the user expects immediate consistency after mutation

---

## 2. In-Memory vs Distributed Cache

| | In-Memory (local) | Distributed (Redis) |
|---|---|---|
| **Speed** | Nanoseconds (same process) | 1–2ms (network hop) |
| **Multi-process safe** | ❌ Each PM2 worker has its own cache | ✅ Shared across all workers |
| **Survives restart** | ❌ Cold start = cache miss storm | ✅ (with Redis persistence) |
| **Size** | Limited to Node.js heap RAM | Configurable (GBs) |
| **Use case** | Static config loaded at startup | Everything user-facing |

**Our rule**: Use Redis for all user-facing caches. In-process memory only for static config loaded once at startup.

If you use in-memory caching with PM2 cluster mode (multiple workers), each process has its own cache island. User A's request hits Worker 1 (warm cache), User A's next request hits Worker 2 (cold cache) → inconsistent experience and wasted DB calls.

---

## 3. TTL Tiers — How Long to Cache

Never cache forever. Use TTL (Time To Live) tiers matched to how quickly the data naturally changes:

```
HOT tier   (≤ 30 seconds):  Real-time feel. Rate limit counters.
WARM tier  (5–15 minutes):  Acceptable staleness. Dashboard summaries, post lists.
COLD tier  (1–24 hours):    Near-static. App config, platform limits reference data.
```

**The staleness tradeoff**: A longer TTL reduces DB load but increases the time users see outdated data after a write. Choose TTLs based on what the business can accept, not what's technically easiest.

---

## 4. The Cache-Aside Pattern

The standard pattern for web APIs. The application manages the cache explicitly:

```
Request arrives
  │
  ▼
Check cache for key "posts:user:usr_123:page:1"
  │
  ├── HIT  → Return cached response immediately (no DB call)
  │
  └── MISS → Fetch from PostgreSQL
              │
              ▼
              Store in cache with TTL
              │
              ▼
              Return response
```

**Why not Write-Through?** Write-through updates the cache on every write operation. It's simpler for reads but adds complexity to writes. For our read-heavy SaaS workload, Cache-Aside is the better fit — caches fill naturally on first read after a miss.

---

## 5. Cache Invalidation — The Hard Problem

> *"There are only two hard things in Computer Science: cache invalidation and naming things."* — Phil Karlton

When data changes (a user updates a post), the cache must be updated or the user sees stale data. Strategies:

| Strategy | How it works | When to use |
|---|---|---|
| **TTL expiry** | Wait for the cache to expire naturally | Staleness is acceptable (5-min dashboard) |
| **Explicit delete on write** | After updating DB, call `cache.del(key)` | User expects immediate consistency after their own write |
| **Pattern delete** | `SCAN` + `DEL` on `posts:user:X:*` | After bulk operations affecting related keys |

**Rule for mutations**: After any `POST`, `PUT`, `PATCH`, or `DELETE` operation that changes user-visible data, explicitly delete the relevant cache keys. Don't rely on TTL for user-triggered changes.

---

## 6. Cache Stampede — The Hidden Failure Mode

A cache stampede (also called "Thundering Herd") happens when:
1. A highly-requested cache key expires (TTL reached)
2. Thousands of concurrent requests hit the cache simultaneously
3. All get a miss → all fire a DB query simultaneously
4. The DB is hammered with N identical queries at the exact same millisecond
5. DB overloads, latency spikes, potentially crashes

**Prevention strategies**:
1. **Probabilistic Early Expiration (PER)**: When the cache key is near expiry (within 10% of TTL), proactively refresh in the background on one random request before it expires.
2. **Mutex/Lock**: On cache miss, first requester acquires a Redis lock, fetches from DB, populates cache. Other concurrent missers wait on the lock and then read the now-warm cache.
3. **Staggered TTLs**: Don't set the exact same TTL for all keys. Add ± random seconds to spread expiry times.

---

## 7. The Fail-Open Rule

Your cache layer **must never take down the application**. If Redis is unreachable:
- Log a `warn` with the error
- Fall through to the database
- Return the result (slower, but correct)

Never let `cache.get()` throw an uncaught exception up to the controller. Redis is infrastructure — it can fail. Your application logic must be resilient to it.

---

## 📚 Sources & References

### Books
| Book | What to read | Why |
|---|---|---|
| *Designing Data-Intensive Applications* — Kleppmann | Chapter 3 "Storage and Retrieval" | Cache mechanics, B-trees, and why they matter |
| *System Design Interview* — Alex Xu (Vol 1) | Chapter 3 "A Framework for System Design" | Cache-Aside pattern in system design context |

### Videos
| Video | Link | Why |
|---|---|---|
| "Caching Strategies" — ByteByteGo | https://www.youtube.com/watch?v=U3RkDLtS7uY | Visual breakdown of Cache-Aside, Write-Through, Write-Back |
| "Redis Crash Course" — Traversy Media | https://www.youtube.com/watch?v=jgpVdJB2sKQ | Redis fundamentals (data types, TTL, pub/sub) |
| "Cache Stampede Prevention" — Arpit Bhayani | https://www.youtube.com/watch?v=_D9vlvCt5P8 | The stampede problem with solutions |

### Articles
| Article | Link |
|---|---|
| "Caching Best Practices" — AWS Architecture Blog | https://aws.amazon.com/caching/best-practices/ |
| "Cache-Aside vs Read-Through" — Redis docs | https://redis.io/docs/manual/patterns/ |
| "Probabilistic Early Expiration" — Academic paper | https://cseweb.ucsd.edu/~avattani/papers/cache_stampede.pdf |

### Official Docs
| Resource | Link |
|---|---|
| Redis — Commands Reference | https://redis.io/commands/ |
| Redis — Persistence (AOF vs RDB) | https://redis.io/docs/manual/persistence/ |
| NestJS — Caching | https://docs.nestjs.com/techniques/caching |
| ioredis — API Reference | https://redis.github.io/ioredis/ |

---

### 📌 Version Snapshot
*This document was last verified against:*

| Technology | Version | Migration guide if upgrading |
|---|---|---|
| Redis | v7.x | https://redis.io/docs/latest/operate/oss_and_stack/management/upgrade/ |
| ioredis | v5.x | https://github.com/redis/ioredis/blob/main/CHANGELOG.md |
| NestJS Cache Manager | v5.x (`cache-manager`) | https://docs.nestjs.com/techniques/caching |

> [!NOTE]
> NestJS v10 changed from `cache-manager` v4 to v5, which had breaking API changes. If upgrading NestJS, re-verify the `CacheService` wrapper in `reference/caching.md`.
