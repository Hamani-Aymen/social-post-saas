# Feature: Authentication

> Cross-cutting JWT auth for API and Flutter (v0.2+).

---

## Implemented today (API)

| Endpoint | Description |
|----------|-------------|
| `POST /api/v1/auth/register` | Create account, returns JWT |
| `POST /api/v1/auth/login` | Login, returns JWT |
| `GET /api/v1/auth/me` | Current user (JWT required) |

- Passwords hashed with bcrypt; never stored plain text.
- Guard: `JwtAuthGuard` on protected routes.

---

## v0.2 — Flutter (Android)

| Screen / flow | API |
|---------------|-----|
| Register | `POST /auth/register` |
| Login | `POST /auth/login` |
| Session restore | Secure storage + `GET /auth/me` |
| Logout | Clear local token |

State: Riverpod (see [`frontend-flutter.md`](../reference/frontend-flutter.md)).

---

## v1.0+

- No change to JWT model for app login.
- Social OAuth is separate under [`integrations.md`](./integrations.md) (LinkedIn tokens stored per user, not mixed with app JWT).

---

## Security references

- [`reference/security.md`](../reference/security.md)
- Rate limiting on login/register (Phase 2)
