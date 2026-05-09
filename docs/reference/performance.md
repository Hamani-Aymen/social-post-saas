# Performance & Reliability — Rules & Conventions

> **Trio nav**: You are in `reference/` (rules).
> For caching theory → [`learning/caching.md`](../learning/caching.md)
> For database theory (N+1, pooling) → [`learning/database.md`](../learning/database.md)
> For resilience patterns → [`reference/resilience.md`](./resilience.md)
> For SLI/SLO targets → [`operational/sre-slos.md`](../operational/sre-slos.md)

> [!NOTE]
> **Learning sources**: [Node.js Performance Best Practices](https://nodejs.org/en/docs/guides/dont-block-the-event-loop) · [Use The Index, Luke](https://use-the-index-luke.com/) · [ByteByteGo — Caching](https://www.youtube.com/watch?v=U3RkDLtS7uY)

---

## 1. Goals and constraints

- The system should feel **fast and responsive** for end users.
- It should handle **bursty workloads** (e.g., many posts scheduled at the same time).
- Failures should be **visible, contained, and recoverable**.

---

## 2. Backend performance guidelines

### 2.0 Node.js Performance Model
Node.js is **single-threaded**. You must never block the event loop with synchronous intensive operations (e.g., massive `JSON.parse()`, `bcrypt.hashSync()`, synchronous file I/O). A single blocking endpoint degrades performance for ALL concurrent users.

- **Scaling Mode**: Use PM2 in `fork` mode for simple deployment. When a single core hits >70% utilization, switch to `cluster` mode but ensure all state (rate limiting, sessions) is stored in Redis.

### 2.1 Database (PostgreSQL)

- Use explicit indexes on:
  - Foreign keys.
  - Frequently filtered columns (e.g., `user_id`, `workspace_id`, `scheduled_for`, `status`).
- Avoid:
  - N+1 query patterns via eager loading or optimized queries. Log slow queries to proactively detect N+1 issues.
  - Over-fetching large result sets without pagination. **Never use `SELECT *`** in critical endpoints.
- Always paginate list endpoints — **prefer cursor-based pagination** over `OFFSET` for large datasets.
  Apply pagination to:
  - Lists of posts.
  - Activity feeds.
  - Audit logs.
- **Connection Pool Sizing**: Limit connections using the formula: `Max Pool Size = (Number of CPU cores on DB server × 2) + 1`. Do not over-provision; it consumes DB server RAM and causes OOM kills.

Query optimization:

- Start with clear, simple queries.
- Add indexes based on observed query patterns and plans.
- Use database-level constraints for data integrity (unique, foreign key, check).

### 2.2 Caching (Redis)

- Cache expensive or frequently accessed data when:
  - It is safe to serve slightly stale data.
  - Reads vastly outnumber writes.
- Standard patterns:
  - Read-through cache:
    - On read: try cache → fall back to DB → populate cache.
  - Write-through or explicit invalidation:
    - On write: update DB, then invalidate or update cache.
- Be explicit about:
  - Cache keys and TTL.
  - Invalidation strategies.

### 2.3 Background work

- Use background jobs for:
  - Posting at scheduled times.
  - Fetching analytics.
  - Heavy processing tasks.
- Jobs should be:
  - Idempotent (safe to retry).
  - Bounded in execution time (with timeouts and retries).

---

## 3. Frontend performance

- Avoid unnecessary rebuilds by:
  - Properly scoping providers/state to only the widgets that need updates.
  - Splitting large widgets into smaller, reusable components.
- Use lazy loading or pagination for:
  - Long lists of posts or analytics items.
- Minimize:
  - Overly deep widget trees.
  - Expensive synchronous work in build methods.

Networking:

- Batch or debounce certain actions where appropriate (e.g., search).
- Use caching at the app layer when it improves perceived performance without breaking consistency.

---

## 4. Reliability and fault tolerance

### 4.1 External APIs (social platforms)

- Implement:
  - Timeouts for outbound HTTP calls.
  - Retries with backoff for transient failures.
  - Circuit breaker or similar patterns for persistent issues.
- Always:
  - Validate responses from external APIs.
  - Handle rate limits and error codes gracefully.

### 4.2 Job processing

- Jobs must be:
  - Idempotent – safe to run multiple times without corrupting state.
  - Logged with enough context to debug failures.
- Recovery:
  - A recovery scanner (worker component) should:
    - Scan for stuck or failed jobs.
    - Apply retry policies.
    - Escalate or mark permanently failed jobs after max attempts.

---

## 5. Observability and SLIs/SLOs

Key metrics (SLIs) to track over time:

- Request-level:
  - Latency (p95/p99) per endpoint.
  - Error rate per endpoint.
- Job-level:
  - Queue length and processing latency.
  - Failure and retry counts.
- Business-level:
  - Posts scheduled vs published.
  - Failed publishes per platform.

Targets (SLOs) can be defined later, but code and architecture should make it easy to:

- Emit structured logs.
- Add metrics and traces.

### 5.1 Liveness vs Readiness Probes
Implement specific health probes:
- **Liveness (`/liveness`)**: Is the Node.js event loop responsive? Checked by PM2/Systemd. Returns 200.
- **Readiness (`/readiness`)**: Can the application process traffic? Checks DB, Redis, and critical external APIs. If Redis or DB is down, it returns 503. This is used by CI/CD to determine if a deploy was successful or needs rolling back.

See also [`reference/backend-nestjs.md`](./backend-nestjs.md) for logging guidelines. Use Winston for JSON-based structured logging to disk, and ensure log rotation (`pm2-logrotate`) is configured to prevent disk exhaustion.

