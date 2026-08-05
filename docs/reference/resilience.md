# Resilience — Rules & Conventions

> **Trio nav**: You are in `reference/` (rules).
> For the theory (circuit breaker states, bulkhead explanation, chaos engineering) → [`learning/resilience.md`](../learning/resilience.md)
> For planned chaos experiments → [`roadmaps/chaos-engineering.md`](../roadmaps/chaos-engineering.md)

> [!IMPORTANT]
> **Phase gate**: Full resilience patterns (circuit breakers, bulkheads) are Phase 3+. In Phase 2, apply timeouts and basic retry only for any new external API calls. The full stack is implemented when BullMQ workers and social platform integrations are built.

---

## 1. Mandatory Pattern Order for Every External Call

When building any external adapter (social platform API, email service, webhook), apply patterns in this exact order:

```
1. Bulkhead      → limit concurrent connections (p-limit)
2. Circuit Breaker → fail fast if unhealthy (opossum)
3. Timeout        → never wait forever (axios timeout config)
4. Retry          → recover from transient failures (axios-retry)
```

---

## 2. Timeout Hierarchy (must be consistent — external calls only)

> Applies to external integrations: social platform APIs (Meta Graph, TikTok, etc.), email services, webhooks. DB queries follow separate patterns (not part of this hierarchy).

```
HTTP adapter timeout (10s)
  < Circuit breaker timeout (15s)
  < NestJS request global timeout (30s)
```

If the inner timeout is longer than the outer timeout, the outer fires first and the inner keeps running as a zombie (wasting resources).

### Phase 2 — Meta Graph HTTP client (`RealFacebookAdapter`)

Most Graph calls use undici `graphFetch` + shared `Agent` (`backend/src/common/http/graph-http.ts`):

| Setting | Value | Why |
| --- | --- | --- |
| TCP `connect` timeout | **60s** | Default Node/undici global `fetch` uses **10s**; Nest hit `UND_ERR_CONNECT_TIMEOUT` while interactive Node + video Graph succeeded |
| `headersTimeout` / `bodyTimeout` | 60s / 120s | Multip-bound uploads |
| Photo upload | **global `fetch`** + FormData/Blob (July 22 shape) | Undici multipart to `/me/photos` triggers Meta `(#324) Requires upload file`; one retry on `UND_ERR_CONNECT_TIMEOUT` |

Do not route photo multipart through undici without revisiting Meta `#324`.

### Phase 2 exception — synchronous Facebook video publish (SPS-41)

The hierarchy above remains the **default** for short Graph calls (Send API, OAuth). **Video publish** intentionally exceeds it:

| Layer | Budget |
| --- | --- |
| Adapter (transfer+finish + poll) | ≤90s |
| Client Dio publish receive | ≥100s |
| nginx `proxy_read_timeout` (when used) | ≥120s |

See [`docs/ai/SPS-41-w1-1-video-verification.md`](../ai/SPS-41-w1-1-video-verification.md). Do not silently apply the 10s/30s defaults to the video Graph path.

This exception applies **only** to synchronous Facebook Page **video** publish phase budgets (SPS-41). Photo uses global `fetch` (see table above); Send/OAuth use the Graph Agent; future Instagram/TikTok budgets stay on the default hierarchy unless separately documented.

---

## 3. Retry Rules

| Condition | Retry? |
|---|---|
| Network timeout | ✅ Yes — up to 4 times with exponential backoff |
| `5xx` server error | ✅ Yes — but only if operation is idempotent |
| `429 Too Many Requests` | ✅ Yes — respect `Retry-After` header delay |
| `4xx` (except 429) | ❌ Never — bad request / forbidden won't fix on retry |
| Auth error (`401`) | ❌ Never automatically — requires token refresh flow |

---

## 4. Circuit Breaker Settings (Phase 3 defaults)

| Platform | Volume Threshold | Error Threshold | Reset Timeout |
|---|---|---|---|
| Meta Graph API | 10 calls in 60-second rolling window | 50% failure | 30s |
| TikTok API | 10 calls in 60-second rolling window | 50% failure | 30s |
| Generic webhook | 5 calls in 60-second rolling window | 60% failure | 60s |

> [!NOTE]
> The Volume Threshold uses a rolling time window to compute error rates. If error count exceeds the threshold within the window, the circuit transitions to `OPEN`.

---

## 5. Bulkhead Concurrency Limits (Phase 3 defaults)

| Adapter | Max concurrent |
|---|---|
| Meta Graph API | 10 |
| TikTok API | 10 |
| Email service | 5 |
| Generic webhook | 3 |

---

## 6. What to Log on Resilience Events

| Event | Level | Required fields |
|---|---|---|
| Circuit breaker opens | `warn` | `adapter`, `errorRate`, `circuitState` |
| Circuit breaker half-open test | `info` | `adapter`, `circuitState` |
| Circuit breaker closes | `info` | `adapter`, `circuitState` |
| Retry attempt | `warn` | `adapter`, `attempt`, `maxAttempts`, `error` |
| Bulkhead at capacity | `warn` | `adapter`, `active`, `limit` |
