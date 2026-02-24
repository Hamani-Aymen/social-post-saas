## Performance & reliability – social-post-saas

This document defines how to think about performance, scalability, and reliability in this system.

---

## 1. Goals and constraints

- The system should feel **fast and responsive** for end users.
- It should handle **bursty workloads** (e.g., many posts scheduled at the same time).
- Failures should be **visible, contained, and recoverable**.

---

## 2. Backend performance guidelines

### 2.1 Database (PostgreSQL)

- Use explicit indexes on:
  - Foreign keys.
  - Frequently filtered columns (e.g., `user_id`, `workspace_id`, `scheduled_for`, `status`).
- Avoid:
  - N+1 query patterns via eager loading or optimized queries.
  - Over-fetching large result sets without pagination.
- Always paginate or use cursors for:
  - Lists of posts.
  - Activity feeds.
  - Audit logs.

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

See also `docs/backend-nestjs.md` for logging guidelines.

