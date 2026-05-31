# Background Jobs & Queues — Theory & Mental Models

> **Trio nav**: You are in `learning/` (theory).
> For implementation rules (queue naming, job types, retry policy) → [`reference/background-jobs.md`](../reference/background-jobs.md)
> For the NestJS+BullMQ build plan → [`roadmaps/background-jobs-roadmap.md`](../roadmaps/background-jobs-roadmap.md)

---

## 1. Why Background Jobs?

A synchronous HTTP request has a hard constraint: the user's client (browser or Flutter app) is waiting with an open connection until the server responds. If your handler takes 8 seconds, the user waits 8 seconds.

The social posting domain is full of work that **must not block the HTTP response**:

| Operation | Why it must be async |
|---|---|
| Publish post to Twitter API | Twitter can take 2–10s, rate-limit, or go down entirely |
| Publish post to LinkedIn API | Same — plus OAuth token refresh adds latency |
| Send email notification | Email providers have their own queues and latency |
| Fetch analytics from platforms | Slow aggregation, can be done minutes after the fact |
| Scheduled posts (3 AM delivery) | Cannot block an HTTP thread for hours |

**The Golden Rule:**
> If an operation takes > 1 second, involves a third-party service, or the user doesn't need the result immediately → it belongs in a background job.

---

## 2. The Queue Architecture

```
HTTP Request
     │
     ▼
Controller validates + persists preliminary state to DB
     │
     ▼
Enqueue Job (small JSON payload) ──────► Redis (BullMQ backing store)
     │                                         │
     ▼                                         │
Return 202 Accepted to client                  │ (asynchronously)
                                               ▼
                                    Worker Process picks up job
                                               │
                                    ┌──────────┴──────────┐
                                    ▼                      ▼
                             Twitter API          LinkedIn API
                                    │
                                    ▼
                            Update Post.status in DB
```

### Components

**Producer**: The HTTP API. Its only job is to validate input, save minimal state, push a job, and return immediately. It never waits for the job to complete.

**Queue Store (Redis)**: Persists job payloads durably. If the worker crashes mid-job, Redis still holds the payload. Jobs survive process restarts.

**Consumer (Worker)**: A long-running process that continuously polls the queue. It executes the actual heavy work (API calls, file processing, etc.). The worker and the API server are separate processes — they scale independently.

---

## 3. Job Lifecycle

```
WAITING → ACTIVE → COMPLETED
              │
              └─(if throws)──► DELAYED (auto-retry with backoff)
                                    │
                              (if max retries)──► FAILED (Dead Letter)
```

| State | Description |
|---|---|
| `WAITING` | Ready to be picked up. Sitting in Redis. |
| `DELAYED` | Scheduled for the future, or waiting for backoff between retries. |
| `ACTIVE` | A worker is currently executing it. |
| `COMPLETED` | Finished successfully. Optionally archived or removed. |
| `FAILED` | Exhausted all retry attempts. Moved to the Dead Letter Queue. |

---

## 4. Retry Strategies & Exponential Backoff

Transient failures (network blips, brief API outages) are normal. The correct response is a retry — but not immediately. Immediate retries hammer an already struggling API.

**Exponential Backoff with Jitter**:
```
Attempt 1 fails → wait 1s  + random(0–500ms) → retry
Attempt 2 fails → wait 2s  + random(0–500ms) → retry
Attempt 3 fails → wait 4s  + random(0–500ms) → retry
Attempt 4 fails → wait 8s  + random(0–500ms) → retry → FAILED
```

Why jitter (randomness)? Without it, many parallel jobs that all failed together will all retry at the exact same time, creating a "Thundering Herd" that floods the downstream API.

**Generally avoid retrying 4xx client errors**, but retry 408 (Request Timeout), 425 (Too Early), and 429 (Too Many Requests/Rate Limited). A `400 Bad Request` or `403 Forbidden` will fail again no matter how many times you retry it.

---

## 5. The Dead Letter Queue (DLQ)

Jobs that fail all retries enter the DLQ. The DLQ is not a discard bin — it's an investigation queue:
- The exact failed payload is preserved.
- The error reason is recorded.
- Engineers inspect the DLQ, fix the root cause, and replay jobs manually.
- DLQ retention window: keep for 7 days (enough time for an on-call team to see the alert and act).

---

## 6. Idempotency — A Required Property

Workers can fail mid-execution and restart. If a job is partially complete and retried, it must be safe to re-execute **without corrupting state**.

Example problem:
```
Worker starts → Publishes to Twitter (success) → Crashes before updating DB → Retries → Publishes AGAIN
Result: duplicate tweet
```

Solution: Check state before acting.
```typescript
async function publishPost(jobData) {
  const post = await postRepo.findById(jobData.postId);
  if (post.status === PostStatus.Published) return; // Already done — idempotent exit
  // ... proceed with publishing
}
```

---

## 📚 Sources & References

### Books
| Book | What to read | Why |
|---|---|---|
| *Designing Data-Intensive Applications* — Kleppmann | Chapter 11 "Stream Processing" | Message queue theory, exactly-once semantics |
| *Release It!* — Nygard | Chapter 5 "Stability Antipatterns" | Why synchronous external calls cause cascading failures |

### Videos
| Video | Link | Why |
|---|---|---|
| "Message Queues" — ByteByteGo | https://www.youtube.com/watch?v=oUJbuFMyRev | Visual walkthrough of producer/consumer pattern |
| "BullMQ Deep Dive" — Rocketseat (Portuguese with subtitles) | Search "BullMQ NestJS Rocketseat" | NestJS-specific BullMQ setup |
| "Idempotency in API Design" — Arpit Bhayani | https://www.youtube.com/watch?v=I08syTslan8 | Why idempotency matters and how to achieve it |

### Articles
| Article | Link |
|---|---|
| BullMQ — Official Patterns Guide | https://docs.bullmq.io/patterns |
| "What is a Dead Letter Queue?" — AWS | https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html |
| "Exponential Backoff and Jitter" — AWS Architecture Blog | https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/ |

### Official Docs
| Resource | Link |
|---|---|
| BullMQ — Getting Started | https://docs.bullmq.io/ |
| BullMQ — Job Lifecycle | https://docs.bullmq.io/guide/jobs |
| NestJS — Queues (BullMQ) | https://docs.nestjs.com/techniques/queues |
| ioredis (Redis client) | https://github.com/redis/ioredis |

---

### 📌 Version Snapshot
*This document was last verified against:*

| Technology | Version | Migration guide if upgrading |
|---|---|---|
| BullMQ | v5.x | https://github.com/taskforcesh/bullmq/blob/master/CHANGELOG.md |
| `@nestjs/bullmq` | v10.x | https://docs.nestjs.com/techniques/queues |
| ioredis | v5.x | https://github.com/redis/ioredis/blob/main/CHANGELOG.md |
| Redis | v7.x | https://redis.io/docs/latest/operate/oss_and_stack/management/upgrade/ |

> [!NOTE]
> BullMQ had significant breaking changes between v3 → v4 (job options API). If upgrading BullMQ, check the changelog and re-verify `reference/background-jobs.md` retry policy config syntax.
