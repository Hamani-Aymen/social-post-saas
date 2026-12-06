# Security — Rules & Conventions

**Trio nav:** You are in `reference/` (rules). For CI/CD trust proxy configuration, see [`operational/ci-cd-architecture.md`](../operational/ci-cd-architecture.md).

**Learning sources:** [OWASP Top 10](https://owasp.org/www-project-top-ten/) · [JWT Best Practices RFC 8725](https://datatracker.ietf.org/doc/html/rfc8725) · [NestJS Security](https://docs.nestjs.com/security/helmet)

> [!IMPORTANT]
> **Phase gate for Redis rate limiting**: Per-user Redis-backed rate limiting is Phase 3. Phase 2 uses in-memory per-IP rate limiting on auth routes only.

---

## 1. Principles

- **Least privilege**: grant only the permissions required to perform a task.
- **Defense in depth**: layer protections (validation, auth, authorization, rate limiting, logging).
- **Secure by default**: choose secure defaults even if they are slightly less convenient.
- **No secrets in code**: never commit secrets to the repository.

---

## 2. Authentication and authorization

Backend auth model (high-level):

- Users authenticate via:
  - Email/password, SSO, or other methods (to be concretely defined).
  - Tokens (e.g., JWT) issued with limited lifetimes.
- Recommended pattern:
  - Short-lived access tokens.
  - Longer-lived refresh tokens with rotation.
  - Server-side revocation/blacklist where applicable.

Authorization:

- Use Nest guards and/or interceptors to enforce permissions.
- Centralize authorization logic:
  - Avoid custom, duplicated permission checks spread across controllers.
  - **Development vs. Production**: Any `JWT_SECRET` fallback in code (e.g., in `JwtStrategy`) is strictly a dev-only context, and you should consider using a stronger dev default. In production, tokens MUST rely on environment variables.
- For multi-tenant or workspace scenarios:
  - Always verify that the current user is allowed to act on the workspace/resource.

Frontend:

- Never store high-value secrets or long-lived tokens in plain storage.
- Use secure storage mechanisms where available.
- Ensure logout clears all authentication state.

---

## 3. Secrets and configuration

- Secrets (DB passwords, API keys, OAuth client secrets, JWT secrets) must:
  - Not be committed to version control.
  - Be loaded via environment variables or secret management tools.
- Production environments should:
  - Use a dedicated secrets store (e.g., cloud secret manager, vault).
  - Separate config by environment (dev/staging/prod).

When adding new integrations:

- Document necessary secrets and scopes.
- Avoid overbroad OAuth scopes; request only what is needed.

---

## 4. Input validation and output encoding

Backend:

- All external input must be validated:
  - Use DTOs with `class-validator`.
  - Apply a global validation pipe (`whitelist: true`, `forbidNonWhitelisted: true` where appropriate).
- Sanitize and normalize input where necessary (e.g., trimming, normalizing casing).

Frontend:

- Validate user inputs locally for better UX, but never rely solely on client-side validation.
- Avoid rendering untrusted HTML directly; sanitize where necessary.

---

## 5. Data protection and privacy

- Do not log:
  - Passwords.
  - Access or refresh tokens.
  - Full OAuth tokens or secrets.
  - Sensitive personal data beyond what is necessary for debugging (and then ensure logs are strictly access-controlled).
- Mask or omit sensitive fields in error messages and logs.
- For PII and business-sensitive data:
  - Consider encryption at rest where required by compliance or risk profile.

---

## 6. Rate limiting and abuse protection

### Phase 2 (in-memory, per-IP)

- Use in-memory rate limiting for authentication routes (login, password reset) and high-risk endpoints.
- Implementers may use simple `rateLimit({...})` calls or a basic in-memory Rate Limiter Factory for standardized headers, custom messages, and logging.

### Phase 3 (Redis-backed, per-user)

- Upgrade to Redis-backed, per-user rate limiting for centralized control.
- Use a **Rate Limiter Factory**: Replace raw `rateLimit({...})` calls with a factory function that centralizes:
  - Standardized headers (e.g., `draft-7`)
  - Custom message structures
  - Logging for exceeded limits
  - Transparent error messages
- Apply to:
  - Authentication endpoints (login, password reset)
  - High-risk endpoints (account linking, posting, scheduling)
- Implement reasonable limits per IP and per user.

Consider:

- Basic DoS protections (timeouts, payload size limits).

---

## 7. Secure HTTP and headers

- Enable:
  - HTTP security headers via a package like Helmet. Ensure it's the very first middleware.
  - CORS with explicitly allowed origins, methods, and headers.
  - **Trust Proxy**: If the backend is behind a reverse proxy (like Nginx or a cloud API gateway), you MUST set `app.set('trust proxy', 1)` so rate limiters see the real client IP instead of the proxy's IP.
  - **Request Size Limits**: Prevent oversized request bodies from exhausting memory (e.g., `express.json({ limit: '10mb' })`).
- Enforce:
  - HTTPS in production environments.

### 7.1 Process-Level & Graceful Shutdown

- **Graceful Shutdown**: Intercept `SIGTERM` and `SIGINT` to safely close the HTTP server and database connection pools before exiting.
- **Crash Guards**: Log `uncaughtException` as `ERROR` and exit gracefully. Log `unhandledRejection` but do not exit blindly unless the state is unrecoverable.

Document any deviations from secure defaults and why they are necessary.

---

## 8. External integrations

For social network integrations:

- Store tokens using secure storage.
- Handle token refresh securely:
  - Avoid leaking tokens via logs or unencrypted transport.
  - Use well-defined lifetimes and revocation strategies.
- Validate and sanitize data received from external APIs.

All new integration code should be audited for:

- Error handling (e.g., timeouts, retries, circuit breakers).
- Proper validation of responses.

---

## 9. GitHub repository security

For this public repository, maintainers keep these GitHub controls enabled:

- Secret scanning and push protection.
- Dependabot vulnerability alerts and security updates.
- Private vulnerability reporting; reporters should use the repository **Security** tab, not public issues or discussions (see [`SECURITY.md`](../../SECURITY.md)).

Dependabot security-update pull requests require normal human review and CI before merge; do not enable automatic merging without a separate decision.
