# ADR-013: Inbox realtime via Socket.IO (single recipient)

**Date**: 2026-09-26  
**Status**: Accepted  
**Deciders**: Product owner (G3 on SPS-76); Engineering

**G3 evidence:** SPS-76 Jira structured comments for D-49, D-46, D-PR, D-SCHEME, D-R1, D-DIGITS, D-47 conditional policy, and this ADR design (Plan 01 G3 PASS). Verification: [`docs/ai/SPS-76-first-seller-enrichment-verification.md`](../ai/SPS-76-first-seller-enrichment-verification.md).

---

## Context

Friend-beta inbox is REST-only. First-seller enrichment needs near-real-time invalidation when Messenger webhooks persist inbound messages, without Redis/queues (learning roadmap phase gate) and without claiming multi-instance fan-out.

## Decision

### Stack (exact versions)

| Package | Version | Evidence |
| ------- | ------- | -------- |
| NestJS (`@nestjs/common` et al.) | `^10.0.0` (resolved **10.4.22**) | `backend/package.json` |
| `@nestjs/websockets` | **10.4.22** | npm peers with Nest 10.4.x |
| `@nestjs/platform-socket.io` | **10.4.22** | same |
| `socket.io` (transitive) | as resolved by platform-socket.io 10.4.22 | lockfile after install |
| Flutter `socket_io_client` | **3.1.6** | pub.dev latest at G0 |
| Flutter `app_links` | **7.2.1** | OAuth deep-link (Plan 02) |

Transport: **websocket only** (`transports: ['websocket']` server; `setTransports(['websocket'])` client). Long-polling off.

### Shared JWT verification

One injectable **`AuthJwtVerifier`** performs verify + `UserRepository.findById` for HTTP (`JwtStrategy.validate` delegates) and WS handshake. No second secret, claim policy, or inline `JwtService.verify` in the gateway.

- WS token **only** from `handshake.auth.token` (query JWT forbidden).
- Room = `user:` + verified `user.id`.
- Access tokens always carry `exp` (`JWT_ACCESS_EXPIRATION` via `JwtModule.registerAsync`).
- Per-socket timer disconnects at `exp`; cleared on disconnect / before reschedule.

### Recipient (D-R1)

Emit recipients = the exact `Page.userId` retained from the Page used for **this** request’s persistence. Cardinality 0..1. **Forbidden:** persist then re-query Page for emit. Other CONNECTED users for the same Meta Page get neither persist nor emit — **KNOWN LIMITATION** tracked as technical-debt **R1**.

### Application port

```text
InboxRealtimePort.publishInboxInvalidation({
  recipientUserIds: string[];  // 0..1
  conversationId: string;
  messageId: string;
}): Promise<void>
```

Adapter catches transport failures (no throw to use case). `ReceiveIncomingMessageUseCase` also wraps port call in try/catch. After successful `messageRepository.save`, realtime failure never fails the webhook path.

Emit **only** when `stored === true`, **after** final `messageRepository.save` resolves.

### Event contract

```text
Name: inbox.message.v1
Payload: { version: 1, type: "inbox.message", conversationId, messageId }
```

Client refetches REST for body. **No** client-side dedupe/coalesce this pass (`KNOWN LIMITATION`).

### Kill switch `INBOX_REALTIME_ENABLED`

Same token set/semantics as `VIDEO_PUBLISH_ENABLED` (`true`/`1`/`false`/`0`; unset → enabled; invalid → fail boot). When disabled: gateway **remains registered**; every handshake rejected with app error **`realtime_disabled`**; NoOp port; no emits. Flutter stops automatic reconnect on that code.

### Client reconnect (finite)

Socket.IO **library** auto-reconnect is **disabled** (`disableReconnection()`)
so every reconnect re-reads the **current** JWT from `TokenStorage` (stale
auth-blob fix). Timing is owned by `InboxRealtimeService` and matches the
frozen Socket.IO Manager / backo2 contract:

```text
maxAttempts: 8
reconnectionDelay (base): 1000
reconnectionDelayMax: 5000
factor: 2                          // exponential
randomizationFactor (jitter): 0.5  // backo2 ±deviation
timeout: 20000                     // Socket.IO connect timeout
```

At most **one** delayed retry is scheduled per session generation (coalesced).
`realtime_disabled` → terminal client `disabled` (no further auto reconnect).
After **8 failed** attempts the client leaves `connecting` → `disconnected`
(`markReconnectExhausted`). `_unexpectedAttempts` resets only on a successful
`connected` (not on `resumed`) — so each later foreground gets at most one
more attempt until success, matching this ADR (not a fresh 8-budget per resume).
Logout: cancel pending retry, bump session generation, disconnect, clear callbacks.
`AppLifecycleState.resumed` must not call `connect()` when already
`connected`/`connecting` (avoids tear-down on notification-shade / dialog resume).

### CORS / TLS

| Item | Value |
| ---- | ----- |
| HTTP gate | `shouldEnableCors(appEnv)` — `backend/src/common/http/cors.policy.ts` |
| HTTP apply | `main.ts`: enable only when `APP_ENV !== 'production'` via `app.enableCors()` (Nest **default** CORS options — reflects request `Origin`; **no** explicit allow-list array in repo) |
| Production HTTP | CORS **disabled** by this gate |
| Socket.IO | `InboxRealtimeGateway`: `cors: { origin: true }`, `transports: ['websocket']` |
| TLS | Production requires WSS |
| Residual | Proxies that block WebSockets → REST + pull-to-refresh; explicit origin allow-list = follow-up if required |

Align with existing Nest CORS behavior above (Plan 01 A8 freeze).

## Rationale

Socket.IO is Nest’s first-class gateway with handshake auth and client reconnect. Shared verifier prevents auth drift. Retained Page.userId matches D-R1 without a second lookup race. Handshake `realtime_disabled` gives Flutter a machine-readable disable signal (preferred over unregistering the gateway).

## Consequences

- **Positive**: REST remains SoT; thin invalidation path; single-instance deploy without Redis adapter.
- **Negative**: No multi-instance WS without adapter (G1 blocks); redundant REST loads on duplicate events; R1 single-winner residual.

## Alternatives considered

| Option | Rejected because |
|--------|------------------|
| Unregister gateway when disabled | No machine-readable disable for Flutter reconnect policy |
| Fan-out to all CONNECTED Pages | Requires D-R1 override; not this pass |
| Redis / BullMQ pub-sub | Learning phase gate; G1 single-instance |
| Client coalesce of duplicate WS loads | Package freeze: KNOWN LIMITATION for traffic only; stale overwrite still forbidden via Cubit generation guard |
| Query-string JWT | Forbidden (leak / log risk) |

## Residuals

See verification ledger: R1 tracker, WebSocket-blocked networks, no client coalesce, OAuth state replay (Plan 02), Nest HTML disposition A.
