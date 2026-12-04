# ADR-012: Meta Graph HTTP client (scoped Undici Agent)

**Date**: 2026-08-05  
**Status**: Accepted  
**Deciders**: Product owner + engineering (ChatGPT architecture review incorporated)  
**Ticket**: SPS-41 (tactical); scale-out follow-up [SPS-68](https://hamaniaymen123.atlassian.net/browse/SPS-68) (Aymen Hamani, To Do)

---

## Context

Nest photo publish to Meta failed with `(#324) Requires upload file` after routing `/me/photos` through undici `fetch` + DOM `FormData`. July 22 smoke used Node `globalThis.fetch` + FormData/Blob + form `access_token` and succeeded. A proposed `setGlobalDispatcher()` would couple every Nest `fetch` to Meta timeouts.

SPS-41 video remains **single-instance bounded rollout; not horizontally scalable production.**

---

## Decision

1. **Injectable `GraphHttpClient`** owns one `undici.Agent` (`connect.timeout` 60s) for **JSON/form** Graph calls. **No** `setGlobalDispatcher`.
2. **JSON/form Graph calls** use undici `fetch` with that Agent + per-request `AbortSignal` total deadline.
3. **Multipart** (photo + video chunks) uses the named **July 22 compatibility transport** (`july22-global-fetch`: `globalThis.fetch` + FormData/Blob + body `access_token`). The owned Agent’s 60s connect **does not** apply to multipart. Adapters never build FormData/fetch themselves.
4. **Timeouts:** Agent connect 60s (JSON/form only); per-request **AbortSignal** deadlines. Photo multipart retry shares **one** outer profile deadline (including backoff). No fake per-profile `connectMs`.
5. **Retry:** photo multipart **1×** only on `UND_ERR_CONNECT_TIMEOUT`, within the outer deadline. OAuth/read/video start-transfer-finish: **no** auto-retry.
6. **Shutdown:** `app.enableShutdownHooks()` so `OnModuleDestroy` runs; track in-flight AbortControllers; stop accepting → `GraphHttpUnavailableError` (HTTP 503); wait ≤5s; abort remainder; `agent.destroy()`.
7. **Video multipart** passes **chunk buffers** only, never the full ≤25 MiB file. Live **video smoke is a merge blocker** while multipart uses the July 22 transport.

### Profiles

| Profile         | totalDeadlineMs                 | retry                        |
| --------------- | ------------------------------- | ---------------------------- |
| `oauth`         | 45_000                          | none                         |
| `read`          | 60_000                          | none                         |
| `photoUpload`   | 120_000                         | 1× `UND_ERR_CONNECT_TIMEOUT` |
| `videoTransfer` | caller/`withDeadline` remaining | none                         |
| `videoPoll`     | caller/`withDeadline` remaining | none                         |

---

## Consequences

- Integrations adapter + OAuth inject `GraphHttpClient`; dep-cruise forbids direct `undici` / raw Graph `fetch` outside the client module.
- Graph HTTP PRs require wire multipart contract tests + **mandatory live photo and video smoke** (or explicit owner waiver). Video smoke is a merge blocker while multipart uses `july22-global-fetch`.
- Scale-out (S3, ownership, async publish, reconcile) is [SPS-68](https://hamaniaymen123.atlassian.net/browse/SPS-68) — not this ADR’s implementation scope.

---

## Rejected

| Option                               | Why                                                      |
| ------------------------------------ | -------------------------------------------------------- |
| `setGlobalDispatcher`                | Hidden coupling for all Nest fetch                       |
| Dual adapter-level fetch paths       | Regression surface (photo `#324` incident)               |
| Per-profile connectMs on one Agent   | Not enforceable; AbortSignal ≠ `UND_ERR_CONNECT_TIMEOUT` |
| Separate Agents per profile          | Deferred; tactical PR keeps one Agent                    |
| Blind photo/video POST retry         | Duplicate / ghost risk                                   |
| Claiming SPS-41 multi-instance ready | Explicit non-goal                                        |

---

## References

- [`docs/operational/incidents/postmortem-2026-08-graph-photo-324.md`](../operational/incidents/postmortem-2026-08-graph-photo-324.md)
- [`docs/reference/resilience.md`](../reference/resilience.md)
- [`backend/src/common/http/graph-http.client.ts`](../../backend/src/common/http/graph-http.client.ts)
