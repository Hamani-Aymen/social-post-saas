# Feature Blueprint: Posts

> **Context**: This directory serves as documentation for high-level module architecture. Use it to understand how the core business logic of a specific feature spans across the codebase.

## 1. Domain Entities
- **Feature**: `Post`
  - Encapsulates the text, attached media, and scheduled timestamp constraint rules.
  - Manages its own Status (`Draft`, `Scheduled`, `Published`, `Failed`).

## 2. Core Workflows (Use Cases)

1. **`CreatePostUseCase`**: Handles incoming text, validates bounds, saves to DB via repository. Returns created Entity.
2. **`UpdatePostUseCase`**: Re-evaluates status (e.g., an updated text post cannot be scheduled for a past timestamp).
3. **`SchedulePostUseCase`**: Evaluates platform compliance, persists to Postgres, and places a payload containing the `postId` into the background queue (Redis).
4. **`PublishPostWorker`** (Infrastructure): Picks up the job, retrieves the Post, uses the Integration Adapter to make a network request to Twitter/LinkedIn, and ultimately updates the postgres Entity status to `Published`.

## 3. Storage Dependencies
- **PostgreSQL**: Stores the canonical state of all posts.
- **Redis**: Queue backend storing the jobs and delayed executions.

## 4. Frontend Integration
Flutter communicates primary via REST endpoints, mapping to Application Use Cases. It listens to WebSocket or Pulls (refresh) to notice background status transformations from `Scheduled` to `Published`.
