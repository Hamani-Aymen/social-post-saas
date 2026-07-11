# ADR-009: Flutter Client Stack (v1.0-Ready Foundation)

**Date**: 2026-07-05
**Status**: Accepted
**Deciders**: Engineering Team (owner confirmed direction 2026-07-05)

> **Supersedes** [ADR-005](./ADR-005-flutter-v02-client-stack.md) for all new Flutter work. ADR-005 remains as historical record (RepositoryProvider, Navigator 1.0 prototype merged under SPS-8).

---

## Context

ADR-005 accepted a minimal v0.2 shell: `RepositoryProvider` in `main.dart`, Navigator 1.0, `data/` + `presentation/` only, and hand-written Dio paths. That shipped under SPS-8 as an intentional prototype.

v1.0 adds Facebook OAuth callbacks, media upload, publish orchestration, and more endpoints. Keeping ADR-005 patterns would force expensive refactors at the highest-risk milestone:

| ADR-005 choice                      | Why it breaks later                                                                                     |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `RepositoryProvider` in `main.dart` | Integrations and publish services do not scale; `go_router` redirects need deps without `BuildContext`  |
| Navigator 1.0                       | Facebook OAuth requires deep-link / callback routes; rewriting screens off `MaterialPageRoute` is risky |
| Domain layer deferred               | Publish status machines and validation land in Cubits/repos and must be extracted later                 |
| Hand-written Dio                    | Every new endpoint duplicates paths/DTOs; contract drift vs NestJS is likely                            |

ADR-005 deferred go_router, domain layer, and OpenAPI client. **This ADR accepts those three** in ADR-009's own tables below. ADR-005's deferred table is **not edited** (supersede governance).

State management remains **Bloc/Cubit** per [ADR-004](./ADR-004-flutter-state-management-bloc.md).

---

## Decision

### Accepted stack

| Concern              | Choice                                      | Notes                                                                    |
| -------------------- | ------------------------------------------- | ------------------------------------------------------------------------ |
| State management     | **Bloc/Cubit**                              | ADR-004; Cubits call **use cases**, not repositories                     |
| Dependency injection | **get_it**                                  | Composition root in `core/di/`; Cubits receive use cases via constructor |
| Navigation           | **go_router**                               | `MaterialApp.router`; auth redirect; `/oauth/callback` reserved for v1.0 |
| Feature layout       | **domain + data + presentation** (required) | Aligns with [`domain-patterns.md`](../reference/domain-patterns.md)      |
| API contract         | **OpenAPI-generated dart-dio client**       | Local package `frontend/packages/api_client/`                            |
| HTTP transport       | **Dio**                                     | Shared instance + JWT interceptor passed into generated client           |
| Token storage        | **flutter_secure_storage**                  | Unchanged                                                                |
| API base URL         | **`--dart-define=API_BASE_URL`**            | Unchanged                                                                |

### Dependency rule

`presentation → domain ← data`. Domain has **zero** Flutter, Dio, or generated-import dependencies.

### Feature folder layout

```
features/<feature>/
  domain/
    entities/
    repositories/       # ports (IAuthRepository, IPostsRepository)
    use_cases/
  data/
    repositories/       # *RepositoryImpl
    mappers/              # DTO → entity (isolates backend churn)
  presentation/
    *_cubit.dart, screens, widgets/
```

**Mapper payoff:** backend DTO changes touch only `data/mappers/`, never `domain/` or `presentation/`.

### Thin use case rule

v0.2 allows one-line passthrough use cases. They are **required** — Cubits do not call repositories directly.

**Passthrough (allowed in v0.2):**

```dart
class LoginUseCase {
  LoginUseCase(this._authRepository);
  final IAuthRepository _authRepository;

  Future<User> execute(String email, String password) =>
      _authRepository.login(email, password);
}
```

**Graduates to a "real" use case** when it orchestrates more than one repository call, enforces invariants, or maps domain errors (e.g. v1.0 `PublishPostUseCase`).

Agents must not skip use cases because "it's only one line" without owner exception in the feature doc.

### get_it registration modules

```
core/di/
  service_locator.dart   # setupServiceLocator() — called from main()
  inject_core.dart       # TokenStorage, Dio, ApiClient, SessionNotifier
  inject_data.dart       # repository implementations
  inject_domain.dart     # use cases
```

Cubits: `BlocProvider(create: (_) => AuthCubit(getIt<LoginUseCase>(), ...))` or `registerFactory` for screen-scoped Cubits.

### go_router routes (v0.2)

| Route             | Screen             | Notes                                |
| ----------------- | ------------------ | ------------------------------------ |
| `/`               | redirect           | → `/posts` if session, else `/login` |
| `/login`          | `LoginScreen`      |                                      |
| `/posts`          | `PostListScreen`   | auth guard                           |
| `/posts/new`      | `PostEditorScreen` |                                      |
| `/posts/:id`      | `PostEditorScreen` |                                      |
| `/oauth/callback` | placeholder        | v1.0 Facebook OAuth return URL       |

Router: `core/routing/app_router.dart`.

### SessionNotifier and startup (required)

`flutter_secure_storage` reads are async. **`redirect` must not await storage on every navigation.**

#### Startup — `main()` before `runApp()`

```dart
Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await setupServiceLocator();
  runApp(SocialPostApp(router: createAppRouter()));
}
```

Inside `setupServiceLocator()`:

1. Register core deps (Dio, `TokenStorage`, generated API client, repos, use cases).
2. **Await** token read inside **try/catch**.
3. On success: `SessionNotifier(isAuthenticated: token != null)`.
4. On failure (corrupted storage, plugin not ready): log if needed, set **unauthenticated** — do not rethrow.
5. Register `SessionNotifier` singleton in GetIt.

**`runApp()` must always run.** Uncaught exceptions in `main()` exit with no Flutter error UI.

**Native splash:** Android `launch_background` (`android:windowBackground` in `values/styles.xml`) covers the `await setupServiceLocator()` window. No Flutter frame (router included) exists until `runApp()` — user sees native splash slightly longer, not a `/login` flash.

#### Steady state

1. `GoRouter(refreshListenable: sessionNotifier)`.
2. `redirect` reads in-memory `sessionNotifier.isAuthenticated` only.
3. On login/logout: write storage, then update `SessionNotifier` — router re-evaluates.

Do not use `BlocListener` + `Navigator.pushReplacement` for auth routing (ADR-005 prototype pattern).

### OpenAPI pipeline

**Backend prerequisite (v0.2 — required):**

- `@nestjs/swagger` on NestJS app
- Committed spec: `backend/openapi/openapi.json`
- Regenerate when controllers/DTOs change (document in [`backend-nestjs.md`](../reference/backend-nestjs.md))
- Jira: reuse **SPS-9** if it exists (`project = SPS AND summary ~ "OpenAPI"`); do not duplicate

**Flutter generation:**

- Tool: [`openapi_generator`](https://pub.dev/packages/openapi_generator) + `openapi_generator_annotations` (`Generator.dio`)
- Config: `frontend/lib/core/api/openapi_config.dart`
- Output: `frontend/packages/api_client/` (path dependency in root `pubspec.yaml`)
- Run: `dart run build_runner build --delete-conflicting-outputs`
- **Not** florval (Riverpod-centric; conflicts with ADR-004)

**Repository pattern over SDK:**

- Generated models stay in `api_client` (DTOs)
- `data/mappers/` convert DTO → domain entity
- `data/repositories/*_repository_impl.dart` implements `domain/repositories/i_*_repository.dart`

### Explicitly deferred (ADR-009 only — do not edit ADR-005)

| Concern                             | Defer until | Notes                                                     |
| ----------------------------------- | ----------- | --------------------------------------------------------- |
| i18n (French, Arabic, English)      | Public beta | **ADR-007**; references ADR-005 deferral history in prose |
| Offline cache / local DB            | Phase 3+    | Product decision                                          |
| `injectable` code-gen on GetIt      | Optional    | Manual registration sufficient for ~10 deps               |
| `freezed` / `equatable` on entities | Optional    | Plain Dart classes for v0.2                               |

---

## Rationale

- get_it + go_router + domain layer are cheap to establish now; retrofit at v1.0 OAuth is brutal.
- OpenAPI client prevents contract drift as `/publish` and OAuth endpoints land.
- Mapper layer confines DTO churn to `data/`.
- `SessionNotifier` + `refreshListenable` is the standard go_router auth pattern.

---

## Consequences

- **Positive**: v1.0-ready foundation; testable Cubits (constructor-inject use cases); single OpenAPI source of truth.
- **Negative**: Migration from SPS-8 prototype required (phased: auth pilot, then posts); backend must export OpenAPI before Flutter codegen.

---

## Alternatives considered

| Option                     | Rejected because                                               |
| -------------------------- | -------------------------------------------------------------- |
| Keep `RepositoryProvider`  | Does not scale; no context-free DI for router redirects        |
| Navigator 1.0 until v1.0   | OAuth deep links force full navigation rewrite at v1.0         |
| Hand-written Dio forever   | Contract drift; duplicate DTOs per endpoint                    |
| florval / Riverpod codegen | Owner chose Bloc (ADR-004)                                     |
| Defer domain until publish | Business logic accumulates in Cubits/repos under time pressure |
| Amend ADR-005 in place     | Erases historical record; supersede governance applies         |

---

## Implementation

**Migration order (after this ADR Accepted):**

1. Backend OpenAPI export
2. Generate `packages/api_client/`
3. **Auth pilot branch** — DI, router, auth domain/use-cases/repos, tests
4. **Posts migration branch** — remove ADR-005 prototype patterns

**SPS-8 code** (`RepositoryProvider`, Navigator 1.0, hand-rolled Dio) remains until migration branches merge. Do not expand SPS-8 PR with ADR-009 implementation.

---

## References

- [ADR-004](./ADR-004-flutter-state-management-bloc.md)
- [ADR-005](./ADR-005-flutter-v02-client-stack.md) (superseded)
- [`docs/learning/flutter-architecture.md`](../learning/flutter-architecture.md)
- [`docs/reference/frontend-flutter.md`](../reference/frontend-flutter.md)
- [`docs/reference/domain-patterns.md`](../reference/domain-patterns.md)
- [get_it](https://pub.dev/packages/get_it) · [go_router](https://pub.dev/packages/go_router) · [openapi_generator](https://pub.dev/packages/openapi_generator)
