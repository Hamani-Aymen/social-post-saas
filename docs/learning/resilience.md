# Resilience — Theory & Mental Models

> **Trio nav**: You are in `learning/` (theory).
> For the implementation rules (when to apply each pattern) → [`reference/resilience.md`](../reference/resilience.md)
> For chaos experiment plans → [`roadmaps/chaos-engineering.md`](../roadmaps/chaos-engineering.md)

---

## 1. Why Resilience Matters — Cascading Failures

A single-service failure can bring down an entire system if dependencies are not isolated.

**The math**: If you call 4 external services each with 99.9% uptime:
```
Combined uptime = 0.999 × 0.999 × 0.999 × 0.999 = 99.6%
```
That's ≈35.1 hours of downtime per year caused by external services you don't control.

**Without resilience**: When Twitter API slows to 10s response times, your Node.js event loop fills with pending HTTP requests. CPU and memory spike. Other endpoints (unrelated to Twitter) become slow. Users experience 100% degradation.

**With resilience**: The bulkhead caps concurrent Twitter calls at 10. The circuit breaker trips after 5s. Future publish calls to Twitter fail immediately with `503 Temporarily Unavailable` instead of hanging. The rest of the API continues operating normally.

---

## 2. The Resilience Stack

Apply in this order for every external call (DB, Redis, external API):

```
Incoming call
  │
  ▼
1. Bulkhead       — How many concurrent calls are allowed?
  │
  ▼
2. Circuit Breaker — Is this service healthy enough to try?
  │
  ▼
3. Timeout        — How long will we wait maximum?
  │
  ▼
4. Retry          — Was this a transient failure worth retrying?
```

---

## 3. Bulkhead Pattern

Named after ship bulkheads — watertight compartments that prevent flooding in one section from sinking the whole ship.

In software: limit the number of concurrent calls to a slow dependency so it cannot consume all thread/connection resources.

```
Without bulkhead:
  100 requests → all 100 call Twitter API simultaneously → Twitter is slow
  → 100 threads are all waiting → event loop starved → all users affected

With bulkhead (limit 10 concurrent):
  100 requests → only 10 call Twitter simultaneously → 90 queue locally (or fail fast)
  → event loop continues serving other requests → only Twitter users affected
```

Tool: `p-limit` for concurrency limiting in Node.js.

---

## 4. Circuit Breaker Pattern

Named after electrical circuit breakers. If a service is consistently failing, stop trying — fail immediately.

**Three states**:
```
CLOSED   → Normal operation. Calls pass through.
           If failure rate > threshold (e.g., 50% in last 10s)...
           ↓
OPEN     → Circuit trips. ALL calls fail immediately (no network call made).
           After reset timeout (e.g., 30s)...
           ↓
HALF-OPEN → One test call allowed. If it succeeds → CLOSED. If it fails → OPEN again.
```

**Why fail immediately?**: A `OPEN` circuit saves server resources (no waiting for TCP timeout), protects the downstream service from additional load while it recovers, and gives users an immediate error instead of a 30s hang.

Tool: `opossum` (open-source circuit breaker for Node.js).

---

## 5. Retry with Exponential Backoff and Jitter

See [`learning/background-jobs.md`](./background-jobs.md#4-retry-strategies--exponential-backoff) for the full explanation.

**Summary**: Retry transient failures with increasing delays and randomness. Never retry 4xx errors (except 429). Use `axios-retry` for HTTP calls.

---

## 6. Timeout Hierarchy

Every operation must have a maximum wait time. The timeout hierarchy must be consistent:

```
DB query timeout (5s)
  <
HTTP client timeout for external APIs (10s)
  <
Circuit breaker timeout (15s)
  <
Express/NestJS request timeout (30s)
```

If the DB timeout is longer than the Express request timeout, the HTTP response will hang, expire, and send a 503 to the client — but the DB query keeps running, wasting resources. Align timeouts so inner timeouts are shorter than outer timeouts.

---

## 7. Chaos Engineering — Intentionally Breaking Things

Chaos Engineering is the practice of intentionally introducing failures to validate that your resilience patterns actually work in production conditions.

> *"The best time to discover your system can't handle failure is in a controlled experiment, not during a Friday night incident."*

### The Chaos Protocol
1. Define steady state (e.g., "P95 response time < 200ms, error rate < 1%")
2. Hypothesize what will happen when you introduce a failure
3. Introduce the failure in a controlled way
4. Observe whether the system degrades gracefully
5. Document findings and fix gaps

See [`roadmaps/chaos-engineering.md`](../roadmaps/chaos-engineering.md) for specific planned experiments.

---

## 📚 Sources & References

### Books
| Book | What to read | Why |
|---|---|---|
| *Release It!* — Michael Nygard (2nd ed) | Chapters 4–7 "Stability Patterns" | Circuit breakers, bulkheads, timeouts — all invented or named here |
| *Chaos Engineering* — Casey Rosenthal, Nora Jones (O'Reilly, free online) | Chapters 1–5 | Foundational chaos engineering principles |
| *Site Reliability Engineering* — Google (free online) | Chapter 13 "Emergency Response" | How Google approaches cascading failures |

### Videos
| Video | Link | Why |
|---|---|---|
| "Circuit Breaker Pattern" — ByteByteGo | https://www.youtube.com/watch?v=ADHjBDuE41E | 3-state diagram explained clearly |
| "Resilience Patterns" — Devoxx (Mark Richards) | https://www.youtube.com/watch?v=Kc4bRsAVzZ8 | Bulkhead + circuit breaker + retry together |
| "Chaos Engineering at Netflix" | https://www.youtube.com/watch?v=9603SCLn9pA | Where the discipline was born |

### Articles
| Article | Link |
|---|---|
| "Circuit Breaker" — Martin Fowler Bliki | https://martinfowler.com/bliki/CircuitBreaker.html |
| "Bulkhead Pattern" — Microsoft Azure Patterns | https://docs.microsoft.com/en-us/azure/architecture/patterns/bulkhead |
| "Exponential Backoff" — AWS Architecture Blog | https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/ |

### Official Docs / Tools
| Resource | Link |
|---|---|
| opossum — Circuit Breaker for Node.js | https://nodeshift.dev/opossum/ |
| p-limit — Concurrency Limiting | https://github.com/sindresorhus/p-limit |
| axios-retry | https://github.com/softonic/axios-retry |

---

### 📌 Version Snapshot
*This document was last verified against:*

| Technology | Version | Migration guide if upgrading |
|---|---|---|
| opossum | v8.x | https://github.com/nodeshift/opossum/blob/main/CHANGELOG.md |
| p-limit | v5.x | https://github.com/sindresorhus/p-limit/blob/main/changelog.md |
| axios-retry | v4.x | https://github.com/softonic/axios-retry/blob/master/CHANGELOG.md |

> [!NOTE]
> `p-limit` v4+ (including v5) switched to ESM-only (no CommonJS). If upgrading, re-verify import syntax in the bulkhead wrapper and ensure your TypeScript `moduleResolution` config supports it.
