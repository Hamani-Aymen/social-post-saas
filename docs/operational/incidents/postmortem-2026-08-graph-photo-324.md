# Postmortem: Meta Graph photo `#324` / opaque fetch failures (2026-08)

**Status:** Closed (tactical fix)  
**Services:** Nest `RealFacebookAdapter`, Facebook Graph `/me/photos`  
**Severity:** High for seller photo publish (video path remained OK)

---

## Summary

Photo publish to a connected Facebook Page failed after Graph HTTP was moved onto undici `graphFetch`. Meta returned `(#324) Requires upload file` or OAuth “active access token” depending on token placement experiments. Restoring the July 22 multipart shape (`globalThis.fetch` + FormData/Blob + form `access_token`) restored `PUBLISHED`. A follow-up ships a scoped `GraphHttpClient` (ADR-012) so adapters cannot choose fetch/FormData ad hoc.

---

## Timeline (local)

| When | Event |
| --- | --- |
| ~July 22 | Photo smoke OK (global fetch multipart) |
| 2026-08-04 | Opaque `fetch failed` → surface `error.cause`; undici Agent for connect timeouts |
| 2026-08-04–05 | Photo routed through undici multipart → `#324` / token flip-flop |
| 2026-08-05 | OAuth callback raw fetch failed → `graphFetch`; reconnect OK |
| 2026-08-05 | Restore July 22 photo path → `PUBLISHED` (one connect timeout + retry) |
| 2026-08-05 | ADR-012 scoped `GraphHttpClient` (no `setGlobalDispatcher`) |

---

## Impact

- Sellers could not publish photos via Nest/Flutter while video could still publish.
- Reconnect / “Publish already in progress” confused debugging.
- Agent-assisted debugging spent time on FormData/token variants instead of last-known-good diff.

---

## Root cause

**Client multipart encoding change**, not Page token or JWT. Undici `fetch` + DOM FormData/File for `/me/photos` did not present a file Meta accepts. Sweeping all Graph calls onto one undici helper without a photo wire regression test caused the break.

---

## What went wrong (process)

Symptom-driven patches (query vs form token, Blob vs File) before asking “what worked on July 22?” Delayed recovery.

---

## Fix

1. July 22 wire shape restored for photo.
2. ADR-012: injectable `GraphHttpClient`, owned Agent, AbortSignal deadlines, photo-only `UND_ERR_CONNECT_TIMEOUT` retry, video fail-closed, shutdown in-flight tracking.
3. Wire-level multipart contract tests + live smoke gate.
4. Scale-out follow-up tracked separately — not claimed done in the Graph HTTP change.

---

## Action items

- [x] Scoped GraphHttpClient (ADR-012)
- [x] Postmortem + SPS-41 single-instance banner
- [x] Wire contract tests + CONTRIBUTING smoke/waiver
- [ ] Scale-out ticket: [SPS-68](https://hamaniaymen123.atlassian.net/browse/SPS-68) — S3, ownership, async publish, reconcile, cleanup
- [ ] Owner: live photo+video smoke or signed waiver on Graph HTTP PR

---

## References

- [ADR-012](../../adr/ADR-012-meta-graph-http-client.md)
- [SPS-41 verification](../../ai/SPS-41-w1-1-video-verification.md) — single-instance bounded rollout

This incident is also useful as AI-assisted engineering evidence: an agent-suggested transport change broke production-shaped behavior; recovery came from restoring a known-good wire format and locking it behind ADR-012 + tests. See [`docs/ai/AI_USAGE.md`](../../ai/AI_USAGE.md).
