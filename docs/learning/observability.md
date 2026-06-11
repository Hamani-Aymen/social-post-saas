# Observability — Theory & Mental Models

> **Trio nav**: You are in `learning/` (theory).
> For logging rules in NestJS → [`reference/backend-nestjs.md`](../reference/backend-nestjs.md)
> For Correlation ID implementation in background jobs → [`learning/background-jobs.md`](./background-jobs.md)
> For SLI/SLO targets → [`operational/sre-slos.md`](../operational/sre-slos.md)

---

## 1. Monitoring vs Observability

These are not the same thing:

| | Monitoring | Observability |
|---|---|---|
| **Answers** | *Is* the system broken? | *Why* is the system broken? |
| **Example** | "CPU is at 95%" | "The Meta Graph API adapter's bulkhead is full because token refresh is hanging" |
| **Approach** | Pre-defined metrics and dashboards | Query arbitrary questions from external outputs |
| **Outputs** | Metrics, uptime checks | Logs + Metrics + Traces (the "three pillars") |

Monitoring tells you *that* your `/readiness` probe returned `503`. Observability tells you *which* component caused it and why.

---

## 2. The Three Pillars of Observability

### Pillar 1: Logs
A log is a time-stamped record of a discrete event.

**The problem with `console.log`**:
```text
// Unqueryable. Can't extract "all Instagram publish errors today".
2026-04-01 10:15:30 [INFO] User usr_123 failed to publish post_456 to Instagram. Rate limit 429.
```

**The solution — Structured JSON Logging**:
```json
{
  "timestamp": "2026-04-01T10:15:30.000Z",
  "level": "warn",
  "message": "Instagram publish failed",
  "context": {
    "action": "publish_post",
    "userId": "usr_123",
    "postId": "post_456",
    "platform": "instagram",
    "errorCode": "429",
    "correlationId": "a1b2c3d4-..."
  }
}
```

A log aggregator (Loki, ELK, Datadog) automatically indexes every key in `context`. You can now query:
```sql
SELECT count(*) FROM logs
WHERE context.platform = 'instagram' AND level = 'warn'
GROUP BY context.userId
ORDER BY count DESC
```

### Pillar 2: Metrics
A metric is a **numeric measurement** over time with labels. Unlike logs (discrete events), metrics are aggregated continuously.

Key metrics for this system:

| Metric | Type | Labels | Purpose |
|---|---|---|---|
| `http_requests_total` | Counter | `method`, `route`, `status` | Request rate, error rate |
| `http_request_duration_seconds` | Histogram | `route` | Latency (P95, P99) |
| `job_queue_length` | Gauge | `queue` | Job backlog |
| `posts_published_total` | Counter | `platform`, `status` | Business health |

### Pillar 3: Traces
A trace stitches together the complete path of a single request across services or async boundaries. Each step is a **span**.

```
Trace: a1b2c3d4
  ├── Span: HTTP POST /posts           (2ms)
  ├── Span: CreatePostUseCase.execute  (1ms)
  ├── Span: PrismaPostRepository.save  (15ms)
  └── Span: Redis LPUSH publish-queue  (3ms)
```

> **Phase gate**: Full distributed tracing (OpenTelemetry) is a Phase 4 concern. For now, Correlation IDs in logs give us 80% of the value.

---

## 3. Correlation IDs — The Phase 2 Solution

Before full tracing, **Correlation IDs** give you the ability to trace a request through logs:

1. On every incoming HTTP request, generate (or extract from `X-Request-ID` header) a UUID.
2. Attach it to every log entry produced during that request.
3. Pass it as a job payload field when enqueuing background work.
4. Workers include it in their logs.

Result: if a scheduled post fails at 3 AM in a background worker, you find the error log, grab the `correlationId`, and can reconstruct the exact chain of events back to the original HTTP request that created the schedule — even across async boundaries.

---

## 4. Log Levels — What Goes Where

| Level | Use case | Examples |
|---|---|---|
| `error` | Unrecoverable failure requiring investigation | DB connection lost, uncaught exception |
| `warn` | Recoverable failure or unexpected condition | Rate limit hit, retry attempt 2/3, cache miss storm |
| `info` | Normal significant business events | Post published, user registered, token refreshed |
| `debug` | Verbose detail for development only | SQL query, Redis key, DTO values |
| `verbose` | Extremely detailed (almost never needed) | Middleware intercepts, every request body |

**Rule**: Production logs must be `info` level and above. `debug` is disabled in production to reduce log volume and I/O cost.

---

## 5. What to Log Per Layer

| Layer | Log | Don't log |
|---|---|---|
| Controller | Incoming request method + path + correlationId | Full request body (may contain PII) |
| Use Case | Key domain event (post scheduled for platform X) | All DTO fields |
| Repository | Slow queries (> 100ms) | Full query results |
| External adapter | Request to external API (URL, status, latency) | OAuth tokens or API keys |
| Worker | Job start + job end + retries | Full job payload if it contains user content |

---

## 📚 Sources & References

### Books
| Book | What to read | Why |
|---|---|---|
| *Observability Engineering* — Charity Majors, Liz Fong-Jones (O'Reilly 2022) | Chapters 1–5 | The definitive modern book on this topic |
| *Site Reliability Engineering* — Google (free online) | Chapter 6 "Monitoring Distributed Systems" | Google's production philosophy on metrics and alerting |
| *The Art of Monitoring* — James Turnbull | Chapter 3 "Logging" | Practical structured logging implementation |

### Videos
| Video | Link | Why |
|---|---|---|
| "Observability vs Monitoring" — ByteByteGo | https://www.youtube.com/watch?v=IsRXA1cKO7I | Fast visual explanation of the three pillars |
| "Structured Logging in Node.js" — Hussein Nasser | Search "Hussein Nasser structured logging" | NestJS-applicable examples |
| "OpenTelemetry Explained" — ByteByteGo | https://www.youtube.com/watch?v=dfpGU0P7ySo | What tracing actually looks like |

### Articles
| Article | Link |
|---|---|
| "Logs vs Metrics vs Traces" — Honeycomb | https://www.honeycomb.io/blog/metrics-logs-traces/ |
| "Structured Logging: The Key to Efficient Log Analysis" — Datadog | https://www.datadoghq.com/blog/structured-logging/ |
| "Correlation IDs" — Martin Fowler | https://martinfowler.com/articles/correlation-ids.html |

### Official Docs
| Resource | Link |
|---|---|
| NestJS — Logger | https://docs.nestjs.com/techniques/logger |
| Winston — Configuration | https://github.com/winstonjs/winston#usage |
| OpenTelemetry (future reference) | https://opentelemetry.io/docs/instrumentation/js/ |

---

### 📌 Version Snapshot
*This document was last verified against:*

| Technology | Version | Migration guide if upgrading |
|---|---|---|
| NestJS | v10.x | https://docs.nestjs.com/migration-guide |
| Winston | v3.x | https://github.com/winstonjs/winston/blob/master/CHANGELOG.md |

> [!NOTE]
> If Winston v4 ships and changes the transport/format API, re-verify the logging setup in `reference/backend-nestjs.md` section 7.
