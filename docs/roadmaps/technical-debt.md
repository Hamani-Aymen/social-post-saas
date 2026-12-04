# Technical Debt & Future Improvements

This document tracks known technical debt, minor issues, and planned improvements that are **not blockers** but should be revisited in future phases.

Items here were discovered during code reviews, implementation sessions, or architectural discussions. Each item includes context on **why** it was deferred and **when** it should be addressed.

---

## Posts Module

### 1. `updatedAt` set in both use case and repository

- **Discovered**: 2026-04-03 (Code Review — UpdatePost CRUD)
- **Severity**: Low
- **Description**: When updating a post, `updatedAt` is set to `new Date()` in both the `UpdatePostUseCase` (line 78, building the entity) and `PrismaPostRepository.update()` (line 98, in the Prisma `data` object). The two timestamps could differ by a few milliseconds.
- **Impact**: Harmless in practice. The DB value (from the repository) wins since that's what gets persisted.
- **Recommended fix**: Either:
  - Let the DB handle it via Prisma's `@updatedAt` directive in `schema.prisma`, OR
  - Use the entity's timestamp in the repository (`post.updatedAt`) instead of `new Date()`.
- **When**: Phase 2 cleanup or next time `Post` entity is modified.
- **Files**: [update-post.use-case.ts](backend/src/modules/posts/application/use-cases/update-post.use-case.ts#L78), [prisma-post.repository.ts](backend/src/modules/posts/secondary-adapters/prisma-post.repository.ts#L98)

### ~~2. String-based error matching in controller~~ — ✅ Resolved 2026-06-01

- **Resolution**: `AppError` + `unwrapResult()`; typed errors (`PostNotFoundError`, etc.). See ADR-002.

### 3. Status recalculation may override PUBLISHED

- **Discovered**: 2026-04-03 (Code Review — UpdatePost CRUD)
- **Severity**: Low
- **Description**: `UpdatePostUseCase` recalculates status purely based on `scheduledFor`: if present → `SCHEDULED`, if absent → `DRAFT`. This means if a post is currently `PUBLISHED` and the user updates its content (without touching `scheduledFor`), the status would remain based on the existing `scheduledFor` value — but if `scheduledFor` is `null` (common for published posts), it would reset to `DRAFT`.
- **Impact**: No impact today — there is no publishing flow in Phase 1. Posts can only be `DRAFT` or `SCHEDULED`.
- **Recommended fix**: When a publishing flow exists, the status recalculation logic needs to account for the `PUBLISHED` state:
  ```typescript
  // Don't downgrade PUBLISHED posts to DRAFT
  if (existing.status === 'PUBLISHED' && !hasScheduleUpdate) {
    newStatus = 'PUBLISHED';
  }
  ```
- **When**: When the publishing/posting flow is implemented (likely Phase 3+).
- **Files**: [update-post.use-case.ts](backend/src/modules/posts/application/use-cases/update-post.use-case.ts#L75)

---

## Root Configuration

### ~~4. Root `package.json` needs cleanup~~ — ✅ Resolved 2026-04-04

- **Resolved**: 2026-04-04 (branch `feature/SPS-18-improve-documentation`)
- **Resolution**:
  - Replaced 282-line bloated `package.json` with a clean 40-line monorepo manifest.
  - Moved 250 transitive deps from `dependencies` to nothing (they were never direct deps).
  - Added all missing scripts: `prepare`, `commit`, `lint:backend`, `test:backend`, `build:backend`, `format:check:backend`.
  - Added `lint-staged` config at root (removed it from `backend/package.json` where it was never used).
  - Added `commitizen` config (`cz-conventional-changelog`).
  - `"prepare": "husky"` — correct Husky v9 initialization (replaces deprecated `husky install`).
  - Version corrected from `1.0.0` → `0.1.0`.

---

## Auth / Flutter session

### A1 — No global Dio 401 force-logout

- **Discovered**: 2026-09-29 (SPS-76 G7 smoke — Nest Inbox 401 flood until manual re-login)
- **Severity**: Medium (friend-beta UX; Nest log noise; looks “stuck”)
- **Description**: Access JWT only; token cleared on 401 **only** from `/auth/me`. Runtime `GET /conversations` / messages 401s do not clear session or stop retries.
- **Owner disposition A**: Force-logout now; refresh later. Never silent password login.
- **When**: [SPS-77](https://hamaniaymen123.atlassian.net/browse/SPS-77) (Bug — implement next). Docs: [`auth.md`](../features/auth.md) § Session expiry / 401.
- **Files**: [`api_client.dart`](../../frontend/lib/core/networking/api_client.dart); [`auth_repository_impl.dart`](../../frontend/lib/features/auth/data/repositories/auth_repository_impl.dart); AuthCubit / inbox poll paths.

### A2 — Refresh tokens not implemented

- **Discovered**: 2026-09-29 (same session discussion)
- **Severity**: Low–Medium (sellers re-login every access TTL after SPS-77; no silent renew)
- **Description**: Nest issues access JWT only (`JWT_ACCESS_EXPIRATION`). `security.md` / `backend-nestjs.md` Phase 2 table recommend access + refresh with rotation.
- **When**: [SPS-78](https://hamaniaymen123.atlassian.net/browse/SPS-78) (Story — after SPS-77). TTLs owner-TBD at Start work; may need ADR.
- **Blocked by**: SPS-77 (failure-path floor).

### A3 — No Disconnect Facebook Login (FacebookAuth uncleared)

- **Discovered**: 2026-09-29 (SPS-76 / SPS-50-01 OAuth smoke — owner cleared `FacebookAuth` via Studio to re-test)
- **Severity**: Medium (least-privilege; leftover long-lived user tokens; no seller UX)
- **Description**: UI Disconnect only deletes a **Page**. `FacebookAuth` is upserted on OAuth and never deleted by API/client.
- **When**: [SPS-79](https://hamaniaymen123.atlassian.net/browse/SPS-79) — `DELETE …/facebook/auth`, best-effort Graph revoke, cascade Pages, Flutter CTA EN/FR/AR.
- **Files**: [`facebook-auth.repository.ts`](../../backend/src/modules/integrations/domain/repositories/facebook-auth.repository.ts); [`disconnect-page.use-case.ts`](../../backend/src/modules/integrations/application/use-cases/disconnect-page.use-case.ts); Connect UI.

### A4 — Video feed `post_id` resolve after Graph finish (ghost)

- **Discovered**: 2026-09-29 (SPS-76 G7 video smoke)
- **Severity**: High (Meta published; Dellali 400; duplicate risk on retry)
- **Description**: One-shot `GET /{videoId}?fields=post_id` after finish/poll; hard-coded `VIDEO_UPLOAD_BUDGETS` in adapter.
- **When**: [SPS-80](https://hamaniaymen123.atlassian.net/browse/SPS-80) — retry + Page-feed fallback; move budgets to env; phase-specific Flutter UX (no “maybe published” primary copy).
- **Files**: [`real-facebook.adapter.ts`](../../backend/src/modules/integrations/infrastructure/real-facebook.adapter.ts); env validation; Flutter `AppFailure` / ARB.

---

## Integrations / Messenger

### R1 — Cross-tenant same Meta Page → fan-out receive (owner direction)

- **Discovered**: 2026-08-09 (SPS-42 Step 0)
- **Severity**: Medium (rare in v1 max-1 UI; schema allows it)
- **Description**: Multiple users may `CONNECTED` the same `platformPageId`. Webhook uses `findFirst` without `orderBy` — arbitrary tenant selection. SPS-42 does not fix.
- **Owner-acked residual** + **future product:** All CONNECTED local pages for that Meta Page should receive the inbound message and may reply (Messenger-like), not pick one winner. Sketch in [`SPS-42-w1-6-subscribed-apps-verification.md`](../ai/SPS-42-w1-6-subscribed-apps-verification.md) §7 R1.
- **SPS-76 / D-R1 (2026-09-26):** Realtime emit recipients = retained persist-winner `Page.userId` only (cardinality 0..1). Fan-out tests **NOT APPLICABLE** until this debt is implemented. See [ADR-013](../adr/ADR-013-inbox-realtime-websocket.md) and [`SPS-76-first-seller-enrichment-verification.md`](../ai/SPS-76-first-seller-enrichment-verification.md).
- **When**: Follow-up ticket after SPS-42 ships; may need ADR for dedupe/`metaMessageId` semantics under fan-out.
- **Files**: [`prisma-page.repository.ts`](../../backend/src/modules/integrations/infrastructure/prisma-page.repository.ts) (`findByPlatformPageId`); [`receive-incoming-message.use-case.ts`](../../backend/src/modules/conversations/application/use-cases/receive-incoming-message.use-case.ts)

### R5 — Stale Page token after CONNECTED reconcile + reconnect UX

- **Discovered**: 2026-08-09 (SPS-42 Step 0)
- **Severity**: Medium (API re-POST / long-lived Page token drift)
- **Description**: SPS-42 read-only reconcile subscribes with a fresh `/me/accounts` token but does not persist it. Publish/reply/name resolution keep using DB `Page.accessToken`. Reconnect guidance is not universal.
- **Owner-acked residual** + **future product:** Best-practice UX — stable client error on Graph auth failures; clear Disconnect→Connect or dedicated refresh that **persists** token; FR/AR/EN copy. Sketch in verification §7 R5.
- **When**: Follow-up ticket; do not silently mutate tokens inside subscribe-only reconcile.
- **Files**: [`connect-page.use-case.ts`](../../backend/src/modules/integrations/application/use-cases/connect-page.use-case.ts); publish/reply use cases; Flutter connect/inbox error surfacing

---

## How to Use This Document

- **Adding items**: When a code review or implementation uncovers a non-blocking issue, add it here with discovery date, severity, description, and recommended timing.
- **Resolving items**: When an item is fixed, move it to a "Resolved" section at the bottom (or delete it) and note the resolution date and PR.
- **Agents**: Check this document during your pre-flight checklist if working on related modules.

---

## Resolved (2026-06-01 — Product roadmap + pre-v1 refactors)

### Result pattern + hexagonal folder names

- **Resolution**: Full `AppError` hierarchy, `common/domain/result.ts`, `unwrapResult()` in controllers. Renamed `presentation/` → `primary-adapters/`, `infrastructure/` → `secondary-adapters/`. ADR-002, ADR-003.

### OAuth state store in memory

- **Description**: Platform OAuth `state` is stored in a process-local `Map` (integrations module — stashed spike; rewrite for Meta/TikTok).
- **When to revisit**: Phase 3 — Redis-backed state for multi-instance deployments.
