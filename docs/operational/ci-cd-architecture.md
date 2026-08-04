# CI/CD Architecture — Rules & Operational Reference

> **Trio nav**: You are in `operational/` (DevOps playbooks).
> For the theory (reverse proxies, process models, trust chains) → [`learning/architecture.md`](../learning/architecture.md)
> For the deployment workflow → [`operational/release-management.md`](./release-management.md)
> For the Phase 3+ scaling plan → [`roadmaps/ci-cd-roadmap.md`](../roadmaps/ci-cd-roadmap.md)

---

## 1. The Trust Proxy Rule (Required — Phase 2)

Our NestJS API runs behind a reverse proxy (Nginx in production). Without configuration, Express sees all requests as coming from the proxy's IP address — making rate limiting ineffective.

**You must configure this in `main.ts` before rate limiting works correctly**:

```typescript
// In main.ts
const app = await NestFactory.create(AppModule);

// If behind 1 proxy (standard Nginx setup):
app.set('trust proxy', 1);

// If behind 2 proxies (e.g., Cloud CDN → Nginx → Node):
app.set('trust proxy', 2);
```

After this, `req.ip` resolves to the real client IP from the `X-Forwarded-For` header.

> [!CAUTION]
> Setting `trust proxy` to a higher value than the actual number of proxy hops in your topology allows forged `X-Forwarded-For` headers from clients. Match this number exactly to your deployment topology.

---

## 2. PM2 Configuration

### Current Mode: Fork (Phase 2)

Single process. Best for this phase — simpler debugging, no shared-state concerns.

```json
{
  "apps": [{
    "name": "social-post-saas-api",
    "script": "dist/main.js",
    "instances": 1,
    "exec_mode": "fork",
    "max_memory_restart": "512M",
    "error_file": "./logs/pm2-error.log",
    "out_file": "./logs/pm2-out.log",
    "env_production": {
      "NODE_ENV": "production"
    }
  }]
}
```

### Future Mode: Cluster (Phase 3 trigger)

Switch when CPU utilization on a single worker exceeds 70% sustained. All in-process state (rate limit counters, sessions) must move to Redis before enabling cluster mode:

```json
{
  "instances": "max",
  "exec_mode": "cluster"
}
```

> [!WARNING]
> Switching to cluster mode with in-memory rate limiting causes each worker to have an independent counter. Users can bypass rate limits by hitting different workers. Move rate limiting to Redis before enabling cluster.

---

## 3. Deployment — Zero-Downtime Reload

Always use `pm2 reload` (not `pm2 restart`) to deploy new code:

```bash
# restart kills the process then starts it → brief downtime
pm2 restart social-post-saas-api   # ❌ causes downtime

# reload does a rolling restart → zero-downtime
pm2 reload social-post-saas-api    # ✅ graceful rolling restart
```

**Post-deploy health check**: After `pm2 reload`, ping both health probes before marking the deployment successful:
- `GET /liveness` → must return `200`
- `GET /readiness` → must return `200` (DB + Redis reachable)

If either fails: roll back by redeploying the previous artifact.

---

## 4. Health Probes

| Endpoint | Checks | Used by | Returns |
|---|---|---|---|
| `/liveness` | Is Node.js event loop responsive? | PM2 / Systemd | `200 { status: 'ok' }` always |
| `/readiness` | Is DB reachable? Is Redis reachable? | CI/CD post-deploy check | `200` if all healthy, `503` if not |

The `/liveness` probe must **never** check external dependencies — if DB is temporarily slow, the process is still alive. A failed liveness probe causes PM2 to restart the process, which is the wrong response.

---

## 5. Nginx Reverse Proxy Config (Reference)

Our architecture:

```
Internet → Nginx (port 80/443) → Node.js (port 3000, internal only)
```

Key Nginx directives:
```nginx
location /api/ {
    proxy_pass          http://127.0.0.1:3000;
    proxy_set_header    X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header    X-Real-IP $remote_addr;
    # ≥120s so Nest can return structured VIDEO_PROCESSING_TIMEOUT before proxy cut
    # (Dio publish receive ≥100s; adapter ≤90s). See SPS-41 verification.
    proxy_read_timeout  120s;
    # ≥26m for raw multipart video (Nest caps video at 25 MiB). Photos are ≤5 MiB.
    client_max_body_size 26m;
}
```

`proxy_set_header X-Forwarded-For` is what makes `app.set('trust proxy', 1)` in Express work correctly.

> Friend/demo path may use Nest + ngrok without nginx. Nest still enforces multer size + magic-byte independently.

---

### 📌 Version Snapshot

| Technology | Version | Migration guide |
|---|---|---|
| PM2 | v5.x | https://pm2.keymetrics.io/docs/usage/pm2-doc-single-page/ |
| Nginx | v1.24.x | https://nginx.org/en/CHANGES |
| Node.js | v22.x LTS | https://nodejs.org/en/about/previous-releases |

> [!NOTE]
> Node.js v22 is the current LTS (upgraded from v20 in CI on 2026-03-17 — see AGENTS_LOG). The `--experimental-loader` flag was stabilised in v22. If upgrading Node.js, re-validate the PM2 startup script and GitHub Actions `node-version` field in `.github/workflows/pr-checks.yml`.
