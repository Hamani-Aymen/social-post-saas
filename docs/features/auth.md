# Feature: Authentication

> Cross-cutting JWT auth for API and Flutter (v0.2+).

---

## Implemented today (API)

| Endpoint                     | Description                                        |
| ---------------------------- | -------------------------------------------------- |
| `POST /api/v1/auth/register` | Create account, returns **user DTO only** (no JWT) |
| `POST /api/v1/auth/login`    | Login, returns `{ accessToken, user }`             |
| `GET /api/v1/auth/me`        | Current user (JWT required)                        |

- Passwords hashed with bcrypt; never stored plain text.
- Guard: `JwtAuthGuard` on protected routes.
- **Register does not issue a JWT.** The client obtains a session after register by
  chaining a `login` call with the same credentials (see the Flutter register flow below).

---

## v0.2 — Flutter (Android)

| Screen / flow   | API                                                         |
| --------------- | ----------------------------------------------------------- |
| Register        | `POST /auth/register` **then** `POST /auth/login` (chained) |
| Login           | `POST /auth/login`                                          |
| Session restore | Secure storage + `GET /auth/me`                             |
| Logout          | Clear local token                                           |

**Register flow (v0.2):** `RegisterUseCase` calls `register()`, then immediately `login()` with
the same credentials to obtain the JWT. If `register()` succeeds but the chained `login()` fails
(network blip, backend hiccup), the account exists server-side but there is no session — the app
surfaces a distinct _"Account created — please log in"_ error and leaves the user on the login
screen. **No automatic login retry** in v0.2.

State: Bloc/Cubit ([ADR-004](../adr/ADR-004-flutter-state-management-bloc.md)). Target stack: get_it, go_router, domain use cases ([ADR-009](../adr/ADR-009-flutter-client-stack-v1-ready.md)). SPS-8 prototype uses Navigator 1.0 until migration.

---

## Session expiry / 401 (owner disposition A — 2026-09-29)

**Boot (SPS-9, unchanged):** Stored token is cleared only when `GET /auth/me` returns HTTP **401**. Transient network / 5xx failures **preserve** the token and surface an error.

**Runtime (target — [SPS-77](https://hamaniaymen123.atlassian.net/browse/SPS-77)):** Any authenticated HTTP **401** (not only `/auth/me`) must:

1. Clear the secure access token **once** (coalesce concurrent 401s).
2. Disconnect inbox Socket.IO (`logoutDisconnect`).
3. Navigate to Login (optional EN/FR/AR “session expired” copy).
4. **Stop** automatic retries / polling for that session.

| Status | Client behavior |
| ------ | --------------- |
| **401** | Force-logout path above |
| **403** | Do **not** logout — permission / resource error |
| Offline / 5xx | Do **not** clear token |

**Not chosen:** Silent password re-login; lengthening `JWT_ACCESS_EXPIRATION` alone as the fix.

**Later:** Access + refresh tokens with rotation = [SPS-78](https://hamaniaymen123.atlassian.net/browse/SPS-78). Refresh failure still uses the SPS-77 force-logout floor. Do not rewrite the v1.0 JWT model bullet below until SPS-78 is owner-scoped at Start work.

**Gap today:** Dio has no global 401 handler; only `/auth/me` clears the session → Inbox can 401-flood Nest until manual logout (SPS-76 G7 residual).

---

## v1.0+

- No change to JWT model for app login (access token only) until [SPS-78](https://hamaniaymen123.atlassian.net/browse/SPS-78) is owner-scoped.
- Social OAuth is separate under [`integrations.md`](./integrations.md) (platform tokens stored per user, not mixed with app JWT).

---

## Security references

- [`reference/security.md`](../reference/security.md)
- Rate limiting on login/register (Phase 2)
- Force-logout on 401: [SPS-77](https://hamaniaymen123.atlassian.net/browse/SPS-77)
- Refresh tokens (later): [SPS-78](https://hamaniaymen123.atlassian.net/browse/SPS-78)
