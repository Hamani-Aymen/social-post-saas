# SPS-41 — W1-1 video publish (Graph path) verification

> **Single-instance bounded rollout; not horizontally scalable production.**

> **Type:** Non-trivial change verification doc (docs-first workflow, Step 0 gate).
> **Ticket:** [SPS-41](https://hamaniaymen123.atlassian.net/browse/SPS-41)
> **Co-delivered:** [SPS-40](https://hamaniaymen123.atlassian.net/browse/SPS-40) Gate 11 / SPS-7 (same branch; `Refs: SPS-40` in commits)
> **Branch:** `feature/SPS-41-w1-1-video-publish-graph-path-container-upload`
> **Owner Step 0:** Approved 2026-08-04

---

## 1. Goal

Ship synchronous Facebook **Page video** publish for Phase 2 friend/demo deployments: Nest Graph chunked upload + Flutter timeout budgets + stable `VIDEO_PROCESSING_TIMEOUT` contract — without multi-instance storage, reconciler, or ownership schema.

---

## 2. Architecture (locked)

Two-step product shape (unchanged):

1. `POST /media` — multipart → local `uploads/<uuid>.ext`
2. `POST /posts` — `mediaPaths` (photos XOR one video)
3. `POST /posts/:id/publish` — JSON `{ pageId }` only; Nest reads disk → Graph

```
Phone → POST /media → local disk
Phone → POST /publish → reads disk → Meta Graph
```

Publish is **not** uploading the file from the phone. That is why the publish client budget can be ≥100s while media upload has its own ≥60s budget.

### Process / storage constraints

| Constraint       | Decision                                                                                                                                                                                                                                                                                                       |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Topology         | **Single Nest instance**; local `uploads/` disk                                                                                                                                                                                                                                                                |
| Horizontal scale | Out of scope until shared volume / object store                                                                                                                                                                                                                                                                |
| Media ownership  | Path traversal closed via `assertSafeExistingUploadPath`; **no** per-user bind                                                                                                                                                                                                                                 |
| Cleanup          | No automated cleanup (same as photos)                                                                                                                                                                                                                                                                          |
| Kill switch      | `VIDEO_PUBLISH_ENABLED` (default true); read via Nest `ConfigService` (boot-validated). Flip via env + **process restart**. Restarting while a publish is in progress may leave an in-flight Graph session whose final state is unknown (same ghost risk documented below). Prefer flip when traffic is quiet. |

### Path safety (source-confirmed)

[`media-storage.service.ts`](../../backend/src/modules/media/media-storage.service.ts) `assertSafeExistingUploadPath`:

- Requires `uploads/<uuid>.ext` under uploads root (blocks traversal)
- Does **not** bind path to requesting user

Cross-user UUID reuse is a documented residual (same as photos).

---

## 3. Contract constants

Stable client error codes (exact string). Change only via explicit API/version discussion:

```
VIDEO_PROCESSING_TIMEOUT
```

| Field       | Contract                                                                                          |
| ----------- | ------------------------------------------------------------------------------------------------- |
| HTTP status | **400** (compatibility with existing publish endpoint; knowingly not 504)                         |
| `code`      | Stable string above                                                                               |
| `message`   | Human copy; **not** contractual                                                                   |
| Retry       | Backend never auto-retries Graph; client never auto-retries; **user** only after warn (SPS-46 UI) |

### Logger event: `ghost_publish_suspected`

| Field  | Value                                         |
| ------ | --------------------------------------------- |
| Level  | `warn`                                        |
| Marker | `ghost_publish_suspected` (grep substring)    |
| Fields | `postId`, `pageId`, `graphVideoId` (if known) |

Emit **only** when returning `VIDEO_PROCESSING_TIMEOUT` after Graph `finish` succeeded (internal `phase === 'poll'`). Pre-finish transfer timeouts use the same public `code` but **must not** emit this marker (incomplete Graph session, not ghost). Diagnostic only — does not trigger automated recovery.

---

## 4. Graph / budgets

Locked to **Graph API v25.0** for this ticket (no version upgrade in scope).

| Item              | Choice                                                                                                            |
| ----------------- | ----------------------------------------------------------------------------------------------------------------- |
| API               | Page Videos chunked `v25.0`: start → transfer → finish → poll status                                              |
| Chunk size        | 4 MiB                                                                                                             |
| Chunk fail        | **Fail closed** (no in-request second `start`)                                                                    |
| Max video size    | ≤ **25 MiB** on-disk; Nest multer + magic-byte                                                                    |
| Adapter           | ≤60s transfer+finish; ≤30s poll @ 2s. **Overall budget (transfer + finish + poll) must never exceed 90 seconds.** |
| Dio media (video) | send/receive ≥60s; connection establishment ≥30s                                                                  |
| Dio publish       | receive ≥100s; connection establishment ≥30s                                                                      |
| nginx (when used) | `proxy_read_timeout ≥ 120s`; `client_max_body_size ≥ 26m`                                                         |

**Uplink note:** Phase-2 demo assumes ~5–8 Mbps for 25 MiB within the media budget — **not measured**. **Strongly recommended before merge:** manually validate a ~25 MiB upload on a constrained network to confirm timeout assumptions. When doing that smoke, also run one real **iPhone**- and **Android**-recorded clip through Nest upload so the stricter `ftyp` major-brand allowlist does not false-reject device output.

Photos remain ≤5 MiB; photo publish path must stay behaviorally unchanged (existing photo publish tests remain green).

**Client connectTimeout:** Dio `BaseOptions.connectTimeout` is raised globally to 30s (per-request `Options` cannot override connect timeout in this Dio version). Media/publish still override send/receive per call; other short JSON APIs now also tolerate a slower TCP handshake.

---

## 5. Residual risks (ownership)

| Risk                                                       | Severity               | Owner / next                                                                                                                                                   |
| ---------------------------------------------------------- | ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Incomplete Graph session (fail before `finish`)            | Low                    | Accept; public `VIDEO_PROCESSING_TIMEOUT` may still apply; **no** `ghost_publish_suspected`                                                                    |
| Ghost publish (`finish` OK, poll timeout, Meta later live) | User-visible           | Accept until reconciler; log marker + runbook below                                                                                                            |
| Hung Graph `fetch` on **video** path                       | Resolved               | Video start/transfer/finish/poll use `withDeadline` + `AbortController` (timer cleared in `finally`); abort → `VIDEO_PROCESSING_TIMEOUT` with correct `phase`. |
| Hung Graph `fetch` on photo upload / `sendMessage`         | Low / ops              | Still unbounded (out of SPS-41 video scope); named follow-up if needed.                                                                                        |
| Duplicate after user confirms retry                        | User-visible           | SPS-46 warn UI                                                                                                                                                 |
| OS background kill mid-publish                             | Client may miss `code` | Outside sync-publish guarantees; SPS-46 later                                                                                                                  |
| Cross-user media UUID reuse                                | Residual               | Ownership table later                                                                                                                                          |
| Local upload storage growth without automated cleanup      | Ops                    | Accept this ticket                                                                                                                                             |
| Single-instance local disk                                 | Scale limit            | Revisit at multi-instance                                                                                                                                      |
| Tokens at rest plaintext                                   | Critical (parked)      | SPS-34 — not this ticket                                                                                                                                       |

### Ghost-publish runbook (manual)

If a seller reports a video live on Meta while Dellali shows FAILED / `VIDEO_PROCESSING_TIMEOUT`:

1. Grep Nest logs for `ghost_publish_suspected` with their `postId` (marker only fires post-`finish`).
2. On Meta Page → Video library / posts, confirm the video exists.
3. If Meta has the video and Dellali target is `failed`: treat as ghost — do **not** tell the seller to republish without checking (duplicate risk). Prefer manually aligning local `PostTarget` / post status once a reconciler exists; until then, document the mismatch for the seller and avoid blind retry.

---

## 6. Test matrix

| Scenario                                                                      | Automated?   |
| ----------------------------------------------------------------------------- | ------------ |
| Happy path Graph phases mocked                                                | Yes          |
| Fail start / transfer / finish                                                | Yes          |
| Mid-transfer → **no second `start`**                                          | Yes          |
| Timeout → `VIDEO_PROCESSING_TIMEOUT` + FAILED + 400+code                      | Yes          |
| Poll timeout → `ghost_publish_suspected`; transfer timeout → **no** ghost log | Yes          |
| Mixed photo+video rejected                                                    | Yes          |
| Kill switch rejects VIDEO                                                     | Yes          |
| Nest rejects oversize / bad type                                              | Yes          |
| Photo non-regression (existing photo publish tests green)                     | Yes          |
| Resume / webhooks / warn dialog                                               | No (SPS-46+) |

---

## 7. Non-goals

> **Single-instance bounded rollout; not horizontally scalable production.**

Multi-instance / shared volume / S3; media ownership table; cleanup worker; reconciler / BullMQ; hot feature flags; graceful drain project; token encrypt (SPS-34); Sentry (SPS-35); Flutter video editor / warn UI (SPS-46); poll jitter. Graph HTTP is via `GraphHttpClient` (ADR-012): AbortSignal profile deadlines; photo multipart July 22 wire with one `UND_ERR_CONNECT_TIMEOUT` retry; video start/transfer/finish fail-closed (no auto-retry).

---

## 8. SPS-40 (same branch)

Gate 11 / SPS-7 discovery closeout: checklist AC tightened; no product invention. Commit trailers use `Refs: SPS-40`. HANDOFF = on-branch until PR merges.

---

## 9. Verification checklist

- [x] Step 0 docs landed (this file + living-doc deltas)
- [x] `npm run verify:backend` green (2026-08-04)
- [x] Clients can receive and branch on structured `VIDEO_PROCESSING_TIMEOUT` (HTTP 400 + `code` via exception filter)
- [x] Existing photo publish path behaviorally unchanged; photo publish tests remain green
- [x] **Merge blocker:** live **photo + video** smoke on a real Page while multipart uses `july22-global-fetch` — **PASS 2026-08-08** (Page Dellali). Photo `platformPostId` feed id; video smoke observed Graph **video id** before `post_id` resolution landed (smoke proves multipart Graph path, not the feed-`post_id` contract — see unit specs for `post_id` fail-closed).
- [ ] Constrained-network ~25 MiB upload smoke (human); include one iPhone + one Android recorded clip against `detectVideoFormat` / upload
