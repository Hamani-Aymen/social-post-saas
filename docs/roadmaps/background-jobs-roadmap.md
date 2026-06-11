# Background Jobs Roadmap (NestJS + BullMQ)

> **Trio nav**: You are in `roadmaps/` (phase-gated plans).
> For the theory (why queues, job lifecycle, idempotency) → [`learning/background-jobs.md`](../learning/background-jobs.md)
> For implementation rules (naming, retry policy, DLQ) → [`reference/background-jobs.md`](../reference/background-jobs.md)

> [!CAUTION]
> **Phase 3 only. Do not implement BullMQ before Phase 3.**
> Background job infrastructure requires Redis to be operational first (Phase 3). Adding it in Phase 2 increases complexity without delivering core Phase 2 features.

---

## Phase 2 — Preparation Only (▶ CURRENT)

Do this now, but don't wire the queue yet:
- `[ ]` Define all job payload interfaces in `backend/src/common/jobs/types.ts`:
  - `PublishPostJob { postId, userId, platform, scheduledAt }`
  - `FetchAnalyticsJob { socialAccountId, platform, fromDate }`
- `[ ]` Decide on queue names following the `<domain>-<action>` convention (see [`reference/background-jobs.md`](../reference/background-jobs.md))
- `[ ]` Read [`learning/background-jobs.md`](../learning/background-jobs.md) end-to-end — especially the idempotency section

---

## Phase 3 — Implementation Plan

### Technology
- **Queue Engine**: [BullMQ](https://docs.bullmq.io/)
- **Data Store**: Redis
- **NestJS integration**: `@nestjs/bullmq`

### Step 1 — Wire BullMQ Module
Integrate `BullModule.forRootAsync(...)` into `AppModule` using the Redis config values from `ConfigService`. Create the first queue (`posts-publish`).

### Step 2 — Fire and Forget (Non-Critical Events)
Build a simple `@Processor('posts-analytics')` to handle asynchronous analytics logging that must not block the HTTP response.

### Step 3 — Core Posting Engine
- Extract social platform publishing into dedicated Worker handlers.
- Enforce explicit retry + backoff configuration per job (see [`reference/background-jobs.md`](../reference/background-jobs.md) section 3).
- Wire idempotency guards in each `process()` function.

### Step 4 — Delayed Jobs (Scheduling)
Enable `delay` option on BullMQ jobs for scheduled post delivery:
```typescript
await postsPublishQueue.add('publish', payload, {
  delay: ms(scheduledAt) - Date.now(),
  ...retryOptions,
});
```

### Step 5 — Dashboard & DLQ Observability
Deploy Bull Board (`@bull-board/express`) in non-production environments. Add an admin-protected route for DLQ inspection.

---

### 📌 Version Snapshot

| Technology | Version | Migration guide |
|---|---|---|
| BullMQ | v5.x | https://github.com/taskforcesh/bullmq/blob/master/CHANGELOG.md |
| `@nestjs/bullmq` | v10.x | https://docs.nestjs.com/techniques/queues |

> [!NOTE]
> BullMQ had significant breaking changes in the job options API between v3 and v4. If upgrading, check the changelog before touching retry configurations.
