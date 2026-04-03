## Security guidelines – social-post-saas

This document outlines security principles and concrete expectations for both backend (NestJS) and frontend (Flutter).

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

- Use Redis-backed rate limiting for:
  - Authentication endpoints (login, password reset).
  - High-risk endpoints (account linking, posting, scheduling).
- Implement:
  - Reasonable limits per IP and per user.
  - Transparent error messages when limits are exceeded.

Consider:

- Basic DoS protections (timeouts, payload size limits).

---

## 7. Secure HTTP and headers

- Enable:
  - HTTP security headers via a package like Helmet (or equivalent).
  - CORS with explicitly allowed origins, methods, and headers.
- Enforce:
  - HTTPS in production environments.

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

