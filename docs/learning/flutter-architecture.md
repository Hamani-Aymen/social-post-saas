# Flutter Architecture — Learning

> **Trio nav**: You are in `learning/` (theory).
> For daily rules → [`reference/frontend-flutter.md`](../reference/frontend-flutter.md)
> For ADR → [`adr/ADR-009-flutter-client-stack-v1-ready.md`](../adr/ADR-009-flutter-client-stack-v1-ready.md)

---

## 1. Why this layout

The Flutter app mirrors the NestJS hexagonal layout ([`domain-patterns.md`](../reference/domain-patterns.md)):

- **Domain** — entities, repository ports, use cases (pure Dart)
- **Data** — repository implementations, DTO mappers, generated API client usage
- **Presentation** — Cubits, screens, widgets (Flutter + Bloc)

**Dependency rule:** `presentation → domain ← data`. Domain imports nothing from Flutter, Dio, or `packages/api_client`.

This pays off when backend DTOs change: only `data/mappers/` and repository impls update — not Cubits or entities.

---

## 2. Layer responsibilities

| Layer           | Contains                                  | Must not                                     |
| --------------- | ----------------------------------------- | -------------------------------------------- |
| `presentation/` | Cubits, screens, widgets                  | Call Dio or generated APIs directly          |
| `domain/`       | Entities, `I*Repository`, use cases       | Import `package:flutter`, Dio, generated SDK |
| `data/`         | `*RepositoryImpl`, mappers                | Emit UI state or depend on Cubits            |
| `core/`         | DI, routing, Dio factory, config, storage | Feature-specific business rules              |

### Cubits vs use cases

- **Cubit** — UI state machine; calls use cases; maps results to sealed states.
- **Use case** — one `execute()` per class; orchestrates domain ports.

Even thin use cases are required (see ADR-009 `LoginUseCase` example). Cubits never call `IAuthRepository` directly.

---

## 3. Composition root (get_it)

All wiring lives in `core/di/`. **Forbidden:** `GetIt.instance` inside Cubits, use cases, or repositories (except the composition root files).

```
core/di/
  service_locator.dart
  inject_core.dart
  inject_data.dart
  inject_domain.dart
```

`main()` calls `await setupServiceLocator()` **before** `runApp()` (see ADR-009 SessionNotifier).

On logout: clear `TokenStorage`, update `SessionNotifier`, reset session-scoped registrations if added later (v1.0 pattern).

---

## 4. Session and routing

Auth state for `go_router` uses **SessionNotifier** + `refreshListenable` — not secure storage reads inside `redirect`.

Startup resolves session once (with try/catch → unauthenticated on failure). Android native splash covers the await window.

---

## 5. API contract

Hand-written Dio paths in the SPS-8 prototype are **technical debt**. Target: OpenAPI-generated `packages/api_client/` with repository impls wrapping the SDK and mappers producing domain entities.

---

## 6. SPS-8 prototype vs target

| Aspect     | SPS-8 (ADR-005, merged)                 | Target (ADR-009)                      |
| ---------- | --------------------------------------- | ------------------------------------- |
| DI         | `RepositoryProvider` in `main.dart`     | get_it `core/di/`                     |
| Navigation | Navigator 1.0, `BlocListener` redirects | go_router + SessionNotifier           |
| Layers     | `data/` + `presentation/`               | `domain/` + `data/` + `presentation/` |
| HTTP       | Hand-written paths in repositories      | OpenAPI client + mappers              |

Migrate in phases: **auth pilot branch**, then **posts** — not one mega-PR.

---

## References

- [ADR-009](../adr/ADR-009-flutter-client-stack-v1-ready.md)
- [ADR-004](../adr/ADR-004-flutter-state-management-bloc.md) (Bloc)
- [Bloc architecture](https://bloclibrary.dev/#/architecture)
- Sister reference: `espace-client-application` docs portal (MVVM + GetIt patterns; adapt to Bloc)
