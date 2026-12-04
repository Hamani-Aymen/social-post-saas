# Feature Blueprint: Posts

> **Context**: Feature blueprint spanning API and app. Product versions → [`product/PRODUCT_ROADMAP.md`](../product/PRODUCT_ROADMAP.md).

## Implemented today (v0.1 API)

- Post CRUD, pagination, JWT protection
- `PostTarget` in DB (no publish worker yet)

## v0.2 (API + Android)

- Flutter: list / create / edit / delete posts (DRAFT)
- API: Result pattern, hexagonal folders, rate limit, correlation IDs

## v1.0

- Sync publish via [`integrations.md`](./integrations.md) (`POST /posts/:id/publish`)
- Android: publish button + platform status

## Phase 3+ (not v1.0)

- `SchedulePostUseCase` + BullMQ worker (see [`background-jobs-roadmap.md`](../roadmaps/background-jobs-roadmap.md))

---

## 1. Domain Entities
- **Feature**: `Post`
  - Encapsulates the text, attached media, and scheduled timestamp constraint rules.
  - Manages its own Status (`Draft`, `Scheduled`, `Published`, `Failed`).

## 2. Core Workflows (Use Cases)

1. **`CreatePostUseCase`**: Handles incoming text, validates bounds, saves to DB via repository. Returns created Entity.
2. **`UpdatePostUseCase`**: Re-evaluates status (e.g., an updated text post cannot be scheduled for a past timestamp).
3. **`SchedulePostUseCase`**: Evaluates platform compliance, persists to Postgres, and places a payload containing the `postId` into the background queue (Redis).
4. **`PublishPostWorker`** (Infrastructure): Picks up the job, retrieves the Post, uses the Integration Adapter to make a network request to the target social platform API, and ultimately updates the postgres Entity status to `Published`.

## 3. Storage Dependencies
- **PostgreSQL**: Stores the canonical state of all posts.
- **Redis**: Queue backend storing the jobs and delayed executions.

## 4. Frontend Integration
Flutter communicates primarily via REST endpoints, mapping to Application Use Cases. It listens to WebSockets or polls (refreshes) to detect background status changes from `Scheduled` to `Published`.
