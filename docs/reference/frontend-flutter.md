# Frontend — Rules & Conventions (Flutter)

> **Trio nav**: You are in `reference/` (rules).
> For architecture theory → [`learning/flutter-architecture.md`](../learning/flutter-architecture.md)
> For coding standards → [`reference/coding-standards.md`](./coding-standards.md)
> For ADRs → [`adr/ADR-004`](../adr/ADR-004-flutter-state-management-bloc.md), [`adr/ADR-009`](../adr/ADR-009-flutter-client-stack-v1-ready.md) (supersedes ADR-005)

> [!IMPORTANT]
> **Docs-first rule (same as backend):** Agents must not introduce libraries or patterns not listed in an **Accepted** ADR. Propose an ADR + owner approval before changing state management, routing, HTTP client, or storage.

> [!NOTE]
> **SPS-8 prototype:** Code on `feature/SPS-8-*` may still use ADR-005 patterns (`RepositoryProvider`, Navigator 1.0). **Do not extend those patterns.** New work and migrations follow **ADR-009**.

---

## 1. Project structure

```
frontend/lib/
  main.dart                 # await setupServiceLocator(); runApp(...)
  app.dart                  # MaterialApp.router
  core/
    di/                     # get_it composition root
    routing/                # go_router (app_router.dart)
    api/                    # openapi_generator config
    networking/             # Dio factory, interceptors
    config/                 # API_BASE_URL (dart-define)
    storage/                # TokenStorage, SessionNotifier
    theme/                  # app_colors, app_theme (ADR-011)
    design/                 # spacing, AppLayout breakpoints
    settings/               # locale + theme preferences
    widgets/                # AppLoading/Empty/Error, AppAlerts
    utils/                  # logger
  packages/api_client/      # generated OpenAPI dart-dio (path dep)
  features/<feature>/
    domain/
      entities/
      repositories/         # I*Repository ports
      use_cases/
    data/
      repositories/         # *RepositoryImpl
      mappers/
    presentation/
      *_cubit.dart, screens, widgets/
```

---

## 2. State management (ADR-004)

**Primary:** **Bloc/Cubit** via `flutter_bloc`.

Rules:

- Cubits under `features/<feature>/presentation/`.
- Cubits call **use cases** only — not repositories or Dio (ADR-009).
- Provide Cubits via `BlocProvider`; resolve use cases from get_it in `create:`.
- Sealed / final state classes (`AuthState`, `PostsState`).
- **Local ephemeral UI** (text fields): `StatefulWidget` is fine.
- **Do not** add Riverpod, Provider-as-global-state, or GetX without a new ADR.

---

## 3. Dependency injection (ADR-009)

- **get_it** — `setupServiceLocator()` in `core/di/service_locator.dart`.
- Register: Dio, `TokenStorage`, generated API client, repository impls, use cases, `SessionNotifier`.
- **No** `GetIt.instance` in Cubits, use cases, or widgets.

See [`testing.md`](./testing.md) for test isolation rules.

---

## 4. Navigation (go_router)

Router: `core/routing/app_router.dart`.

| Route             | Screen                              |
| ----------------- | ----------------------------------- |
| `/`               | redirect → `/posts` or `/login`     |
| `/login`          | `LoginScreen`                       |
| `/posts`          | `PostListScreen` (shell: Posts tab) |
| `/inbox`          | `InboxScreen` (shell: Inbox tab)    |
| `/account`        | `AccountScreen` (connect + logout)  |
| `/posts/new`      | `PostEditorScreen`                  |
| `/posts/:id`      | `PostEditorScreen`                  |
| `/inbox/:id`      | `ConversationThreadScreen`          |

Bottom nav shell: Posts / Inbox / Account via `StatefulShellRoute.indexedStack`.

**SessionNotifier:** `refreshListenable` on `GoRouter`; `redirect` reads in-memory auth flag only. Startup: `await setupServiceLocator()` before `runApp()`; token read in try/catch (failure → unauthenticated). See ADR-009.

---

## 5. Networking and API contract (ADR-009)

- **OpenAPI-generated** client in `frontend/packages/api_client/`.
- Shared **Dio** with JWT interceptor passed into generated client constructor.
- Repositories implement domain ports; **mappers** convert generated DTOs → domain entities.
- Base URL: `ApiConfig.baseUrl` from `--dart-define=API_BASE_URL=...`.

**Dev URLs:**

| Target                      | Example `API_BASE_URL`                               |
| --------------------------- | ---------------------------------------------------- |
| Android emulator            | `http://10.0.2.2:3000/api/v1`                        |
| Physical phone (PC hotspot) | `http://192.168.137.1:3000/api/v1` (hotspot gateway) |

Physical-device HTTP: `android:usesCleartextTraffic="true"` (dev only).

**Backend:** committed `backend/openapi/openapi.json` — required for Flutter codegen (v0.2).

---

## 6. Error handling and UX

- Map `DioException` in **data layer**; Cubits emit domain-friendly failure states.
- SnackBars or inline errors on screens.
- Avoid generic messages for known validation errors.

---

## 7. Theming and i18n

- **Brand / design system:** [`ADR-011`](../adr/ADR-011-dellali-branding-design-system-i18n.md). Color values live only in `lib/core/theme/app_colors.dart` (enforced by `tool/check_color_literals.dart`). Widgets use `Theme.of(context).colorScheme` and `AppSemanticColors`.
- **Spacing / breakpoints:** `lib/core/design/app_spacing.dart`, `app_layout.dart`.
- **i18n (fr/ar/en + RTL):** ARB files under `lib/l10n/`; key parity via `test/arb_parity_test.dart` (and `tool/check_arb_parity.dart` when used as a standalone CLI). Locale + theme persisted in Account. Arabic count strings use full ICU plural categories. **SPS-76 plans:** day-1 flow ARB intake + **D-DIGITS** Western digits for `ar`; OAuth HTML interstitial is Nest disposition A (outside Flutter ARB).
- **Realtime (SPS-76 / ADR-013 plans):** Flutter `socket_io_client` connects with `handshake.auth.token`; finite reconnect (8 attempts); on `realtime_disabled` suppress auto-reconnect; InboxCubit generation guard required; REST remains SoT.
- **OAuth deep link (SPS-76 plans):** `app_links` + Android `dellali://oauth/callback` exact path; refetch = current connection state (not causal OAuth success). **go_router:** `errorBuilder` recovers only `dellali://…` via `routerRecoveryLocation` (`/account` or `/login`); other unmatched routes show a visible page-not-found (not silent `/posts` bounce). OAuth handling stays on `OAuthDeepLinkService`. Smoke iteratively with `flutter run` (default `API_BASE_URL`); release APK only for friend-beta / G6.
- **Logging:** `lib/core/utils/logger.dart` + structural Dio interceptor — never log `/conversations` bodies (PII).

---

## 8. Testing

See [`testing.md`](./testing.md).

- **Cubit unit tests:** constructor-inject fake use cases — never `GetIt.instance`.
- **Repository tests:** mock generated API or Dio; test mappers separately.
- **Widget tests:** `BlocProvider` + fakes; `GetIt.instance.reset()` in setUp/tearDown if locator used.
- Run: `flutter analyze`, `flutter test`.

---

## 9. Product version screen map

**v0.2 (Android)** — routes above; APIs unchanged from prototype.

**v1.0** — Facebook OAuth, publish UX; see [`SCOPE.md`](../product/SCOPE.md).

**Stack:** Bloc, get_it, go_router, Dio, flutter_secure_storage, OpenAPI client. ADR-004 + ADR-009.
