# Background Jobs — Rules & Conventions

> **Trio nav**: You are in `reference/` (rules).
> For the theory (why queues exist, job lifecycle) → [`learning/background-jobs.md`](../learning/background-jobs.md)
> For the NestJS+BullMQ build plan → [`roadmaps/background-jobs-roadmap.md`](../roadmaps/background-jobs-roadmap.md)

> [!IMPORTANT]
> **Phase gate**: Do NOT implement background jobs before Phase 3. See [`roadmaps/learning-roadmap.md`](../roadmaps/learning-roadmap.md) for the phase gate table.

---

## 1. Queue Naming Convention

Queue names must be lowercase, hyphen-separated, domain-prefixed:

```
<domain>-<action>

posts-publish       ← Publishing posts to social platforms
posts-analytics     ← Fetching analytics from platforms
notifications-email ← Sending transactional emails
```

**Never**: `queue1`, `myQueue`, `jobQueue`, `test`.

---

## 2. Job Payload Rules

- Every job payload must be a typed interface defined in `infrastructure/jobs/types.ts` within the module.
- Payloads must be the **minimum information needed** for the worker to execute — pass IDs, not full entity objects.
- Never put sensitive data (tokens, passwords) in job payloads. Workers must fetch them fresh from the database.

```typescript
// ✅ Correct: minimal identifiers
interface PublishPostJob {
  postId: string;
  userId: string;
  platform: 'facebook' | 'instagram' | 'tiktok';
  scheduledAt: string; // ISO 8601
}

// ❌ Wrong: full entity + sensitive data
interface PublishPostJob {
  post: PrismaPost;          // Full Prisma object — bloated, stale on retry
  twitterBearerToken: string; // Sensitive data in queue — never
}
```

---

## 3. Retry Policy — Required Configuration

Every job added to a queue must specify explicit retry settings:

```typescript
await queue.add('publish-post', jobPayload, {
  attempts: 4,
  backoff: {
    type: 'exponential',
    delay: 1_000,  // 1s base → 2s → 4s → 8s
  },
  removeOnComplete: 500,   // Keep last 500 completed for audit
  removeOnFail: 100,       // Keep last 100 failed jobs (count-based; time-based DLQ retention handled separately)
});
```

**Retry rules**:
- Platform API calls (Meta, TikTok): 4 attempts max
- Internal operations (DB writes): 3 attempts max
- Analytics (non-critical): 2 attempts max
- Never retry if the error is a `4xx` (bad request, forbidden) — these won't fix themselves

---

## 4. Worker Rules

- Each queue has exactly one dedicated Worker class.
- Workers live in `backend/src/workers/` or `<module>/infrastructure/workers/`.
- Workers must check idempotency at the start of `process()`:

```typescript
async process(job: Job<PublishPostJob>) {
  const post = await this.postRepo.findById(job.data.postId);

  // Idempotency guard — exit early if already done
  if (post.status === PostStatus.Published) {
    this.logger.warn('Job skipped: post already published', { jobId: job.id });
    return;
  }

  // ... proceed
}
```

- Workers must emit structured logs on `completed` and `failed` events with `jobId`, `queue`, `attempts`.
- Workers run as a **separate PM2 process** from the HTTP server — never combine.

---

## 5. Dead Letter Queue (DLQ) Procedure

1. An alert fires when DLQ size for any queue exceeds 10 items.
2. Engineer inspects failed jobs via Bull Board dashboard.
3. Identify root cause (check `failedReason` field on the job).
4. Fix the bug and deploy.
5. Manually replay jobs using `job.retry()`.
6. If replay is unsafe, drain DLQ with `queue.clean(0, 100, 'failed')`.
7. Document the incident in `AGENTS_LOG.md`.

---

## 6. Priority Levels

| Priority | Value | Use case |
|---|---|---|
| Critical | 1 | User-triggered immediate actions (manual "publish now") |
| Normal | 5 | Scheduled post delivery |
| Low | 10 | Analytics fetch, audit logging |

BullMQ processes lower priority numbers first.
