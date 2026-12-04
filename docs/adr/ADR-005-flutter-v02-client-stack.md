# ADR-005: Flutter v0.2 Client Stack

> **Superseded by [ADR-009](./ADR-009-flutter-client-stack-v1-ready.md).** Do not edit this record. New Flutter work follows ADR-009.

**Date**: 2026-06-20
**Status**: Superseded by ADR-009
**Deciders**: Engineering Team (owner confirmed Bloc; stack ratified docs-first)

---

## Context

The v0.2 Android shell must talk to the NestJS API (`/api/v1`) with JWT auth and secure token storage. Several libraries were copied from an unstashed prototype without ADRs. This record locks the v0.2 client stack and lists **deferred** decisions so agents do not invent them.

## Decision

### Accepted for v0.2

| Concern              | Choice                                | Notes                                                                                     |
| -------------------- | ------------------------------------- | ----------------------------------------------------------------------------------------- |
| HTTP client          | **Dio**                               | Interceptors for JWT; shared `createDio()` in `core/networking/`                          |
| Token storage        | **flutter_secure_storage**            | JWT in platform secure store; never plain SharedPreferences                               |
| API base URL         | **`--dart-define=API_BASE_URL=...`**  | Compile-time override; default `http://10.0.2.2:3000/api/v1` for Android emulator         |
| Physical device dev  | Cleartext HTTP + LAN IP               | `android:usesCleartextTraffic="true"` in debug/dev builds only; production requires HTTPS |
| Dependency injection | **RepositoryProvider** (flutter_bloc) | Repositories wired in `main.dart`; no service locator                                     |
| Navigation           | **Navigator 1.0** (imperative)        | `MaterialPageRoute` for v0.2 shell                                                        |
| Feature layout       | **Feature-first**                     | `data/` + `presentation/` per feature; domain layer optional until complexity warrants it |
| State management     | **Bloc/Cubit**                        | See [ADR-004](./ADR-004-flutter-state-management-bloc.md)                                 |

### Explicitly deferred (do not implement without new ADR)

| Concern                           | Status   | Earliest revisit                                          |
| --------------------------------- | -------- | --------------------------------------------------------- |
| Declarative routing (`go_router`) | Deferred | v0.3+ or when deep links needed (Facebook OAuth callback) |
| i18n (French, Arabic, English)    | Deferred | Before public beta; see [`SCOPE.md`](../product/SCOPE.md) |
| Client-side domain/use-case layer | Deferred | When publish/OAuth flows exceed repository-only logic     |
| OpenAPI-generated Dart client     | Deferred | SPS-9 / optional v0.2 task                                |
| Offline cache / local DB          | Deferred | Phase 3+ product decision                                 |

## Rationale

- Dio + interceptors matches backend JWT model and is widely documented for Flutter.
- `dart-define` keeps secrets out of source; LAN IP varies per developer machine.
- Navigator 1.0 is enough for login → list → editor in v0.2; OAuth return URLs need a routing ADR later.

## Consequences

- **Positive**: Clear agent boundaries; README can document emulator vs physical-device URLs.
- **Negative**: No deep linking until routing ADR; no generated API client until OpenAPI task.

## Alternatives considered

| Option                       | Rejected because                                      |
| ---------------------------- | ----------------------------------------------------- |
| `http` package               | Less ergonomic interceptors; Dio already in prototype |
| SharedPreferences for JWT    | Insecure for auth tokens                              |
| Hard-coded API URL in source | Breaks physical-device testing                        |
| go_router now                | Over-engineering for three-screen v0.2 shell          |

## Implementation

- `frontend/lib/core/networking/api_client.dart` — `createDio()`
- `frontend/lib/core/config/api_config.dart` — `String.fromEnvironment`
- `frontend/lib/core/storage/token_storage.dart`
- `frontend/lib/main.dart` — repository + auth cubit wiring

## References

- [ADR-004](./ADR-004-flutter-state-management-bloc.md)
- [`docs/reference/frontend-flutter.md`](../reference/frontend-flutter.md)
- [`docs/features/auth.md`](../features/auth.md)
