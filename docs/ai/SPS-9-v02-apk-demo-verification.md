# SPS-9 — v0.2 APK Demo Verification

> **Type:** Non-trivial change verification doc (docs-first workflow, Step 0 gate).
> **Ticket:** [SPS-9] APK demo: auth + posts CRUD end-to-end.
> **Branch:** `feature/SPS-9-apk-demo-auth-posts-crud-end-to-end`.
> **Doc ID note:** `SPS-9-*` prefix (the `ECA-*` prefix belongs to the phiapi repo — do not reuse it here).

---

## 1. Goal

Deliver an installable Android APK that performs the full v0.2 flow against the NestJS API:
register/login, list/create/edit/delete posts (DRAFT only). This closes the v0.2 exit criteria in
[`PRODUCT_ROADMAP.md`](../product/PRODUCT_ROADMAP.md).

To get there this ticket also stands up the OpenAPI pipeline and migrates the Flutter client from the
SPS-8 ADR-005 prototype to the [ADR-009](../adr/ADR-009-flutter-client-stack-v1-ready.md) target stack
(get_it, go_router, domain layer, generated `api_client`).

---

## 2. Scope

**In scope**

- Backend OpenAPI/Swagger export (`backend/openapi/openapi.json`).
- Backend E2E coverage for `GET /auth/me`, `GET /posts/:id`, `DELETE /posts/:id`.
- Generated Dart `api_client` package.
- ADR-009 migration: auth pilot, then posts.
- Minimal login → posts happy-path widget test.
- Manual APK demo + `flutter build apk`.

**Out of scope (deferred)**

- i18n (French / Arabic / English) — ADR-007 / public beta.
- `scheduledFor` picker in the Flutter UI.
- Facebook OAuth / publish flows (v1.0).
- Full widget/integration test suite.
- CI Flutter build job.
- JWT-on-register backend contract change (rejected — see §4).

---

## 3. API contract notes

| Endpoint              | Response                                                            |
| --------------------- | ------------------------------------------------------------------- |
| `POST /auth/register` | User DTO only (`{ id, email, createdAt }`) — **no JWT**             |
| `POST /auth/login`    | `{ accessToken, user: { id, email } }`                              |
| `GET /auth/me`        | `{ id, email }` (JWT required)                                      |
| `POST /posts`         | `{ id, status, scheduledFor }` — **no `content`**                   |
| `GET /posts`          | `{ posts: PostResponse[], meta }` (paginated)                       |
| `GET /posts/:id`      | `PostResponse` (`{ id, content, status, scheduledFor, createdAt }`) |
| `PATCH /posts/:id`    | `{ id, content, status, scheduledFor, updatedAt }`                  |
| `DELETE /posts/:id`   | `{ success: true }`                                                 |

---

## 4. Owner decisions (pinned)

### 4.1 Post-register session — chained login (no backend change)

`RegisterUseCase.execute(email, password)` calls `register()` then immediately `login()` with the same
credentials, persists the token, and returns the `User`. The plaintext password lives only in local
variables for the duration of the orchestration. Rejected alternative: issuing a JWT on register
(backend contract change rippling into OpenAPI/DTOs).

### 4.2 Register partial failure — distinct error, no retry

If `register()` succeeds but the chained `login()` fails (network blip, backend hiccup):

- The account exists server-side.
- `RegisterUseCase` returns/throws a **distinct** failure that the UI renders as
  _"Account created — please log in"_.
- **No automatic login retry.** The user logs in manually.
- Unit test asserts this exact path (register OK + login fail → distinct failure, not a generic
  register error, and no token persisted).

### 4.3 Cold-launch session — resolve before `runApp`

Session state is fully resolved inside `await setupServiceLocator()` before `runApp()`. The Android
native splash (`launch_background` / `styles.xml`) covers the async window; no Flutter frame (spinner or
login flash) appears until state is resolved. `SessionNotifier` is **binary** (`isAuthenticated` only) —
no "unknown" state is exposed to go_router because resolution completes before the router exists.

```mermaid
sequenceDiagram
  participant main as main
  participant di as setupServiceLocator
  participant storage as TokenStorage
  participant api as GET_auth_me
  participant sn as SessionNotifier
  participant app as runApp_GoRouter

  main->>di: await before runApp
  di->>storage: readToken async
  alt token present
    di->>api: validate via GET /auth/me
    alt 200 OK
      di->>sn: isAuthenticated true
    else 401 unauthorized
      di->>storage: clearToken
      di->>sn: isAuthenticated false
    else network or timeout error
      Note over di,sn: preserve token; optimistic auth if token present
      di->>sn: isAuthenticated true when token still stored
    end
  else no token
    di->>sn: isAuthenticated false
  end
  di-->>main: resolved SessionNotifier
  main->>app: runApp with sync redirect
  Note over app: redirect reads sn.isAuthenticated only never awaits
```

### 4.4 Offline on cold launch — preserve token on transient errors

A stored token is **cleared only on HTTP 401** from `/auth/me`. Transient failures
(timeouts, connection errors, 5xx) **preserve** the token and
`resolveSessionNotifier` treats a present token as authenticated (optimistic) so
the user is not forced through login solely because the network blipped. List/API
calls may still fail until connectivity returns. Rationale: distinguish
unauthenticated vs unavailable checks without a ternary SessionNotifier.

### 4.5 Create-post UX — navigate to list + reload

After a successful `CreatePostUseCase`: `context.go('/posts')` then `PostsCubit.loadPosts()`. The new
post is displayed from the list response (which includes `content`). The client **does not** parse the
create response as a full post entity. Same reload pattern as edit/delete.

### 4.6 Delivery structure — single PR, seven commits

One PR on `feature/SPS-9-apk-demo-auth-posts-crud-end-to-end`; the human approval gate is the PR, not
per-commit PRs. This collapses OpenAPI + auth pilot + posts migration into one review. ADR-009 originally
envisioned the auth pilot as a separate validation step; the owner chose to collapse phases to close the
APK exit criteria in one ticket. Commits remain one-concern-each for bisect/revert:

1. `docs(ai): add SPS-9 verification plan and fix auth.md register contract`
2. `feat(backend): add OpenAPI export and response DTOs`
3. `test(backend): extend auth-posts e2e for me/get/delete`
4. `feat(frontend): add generated api_client package`
5. `refactor(frontend): migrate auth to ADR-009 stack`
6. `refactor(frontend): migrate posts to ADR-009 stack`
7. `test(frontend): widget test login-to-posts plus APK runbook and exit criteria`

### 4.7 Rollback

Pre-v1, no feature flag. Once the ADR-005 prototype code is deleted in Phases 3–4, rollback = revert the
PR branch. There is no runtime fallback to `RepositoryProvider` / Navigator 1.0.

### 4.8 Codegen version pinning

`openapi_generator`, `openapi_generator_annotations`, and `build_runner` are pinned to exact versions
verified compatible together (recorded below at implementation time), because the generated package is
committed and Dart codegen is sensitive to version drift.

| Package                         | Pinned version                                  |
| ------------------------------- | ----------------------------------------------- |
| `openapi_generator`             | 7.0.0 (dev; codegen blocked on Dart 3.10 hooks) |
| `openapi_generator_annotations` | 7.0.0                                           |
| `build_runner`                  | 2.15.1 (dev)                                    |
| `get_it`                        | 9.2.1                                           |
| `go_router`                     | 17.3.0                                          |
| `mocktail`                      | 1.0.4 (dev)                                     |

**Codegen workaround (SPS-9):** `packages/api_client/` is hand-maintained because `dart run build_runner` fails on Dart 3.10 (`dart compile` does not support build hooks) and Java is not installed for `openapi-generator-cli`. Regenerate when toolchain is available; until then update DTOs manually when `openapi.json` changes.

---

## 5. Manual APK demo script

1. Start Docker DB + backend: `npm run db:up`, then backend dev server.
2. Emulator run: `flutter run --dart-define=API_BASE_URL=http://10.0.2.2:3000/api/v1`.
3. Physical device: use LAN IP instead of `10.0.2.2` (cleartext already enabled in `AndroidManifest.xml`).
4. Flow: **Register** (chains to login internally) → **create** post → **edit** → **delete** →
   **logout** → **kill app** → **relaunch** (session restored via `/auth/me` at bootstrap).
5. Build APK: `flutter build apk --dart-define=API_BASE_URL=<demo-api-url>`.

---

## 6. Verification checklist

| Check                                                     | Maps to             |
| --------------------------------------------------------- | ------------------- |
| `npm run verify:backend` green                            | zero-issues gate    |
| E2E: register → login → create → patch → list             | existing happy path |
| E2E: `GET /auth/me` with JWT                              | new                 |
| E2E: `GET /posts/:id`                                     | new                 |
| E2E: `DELETE /posts/:id` + 404 on re-fetch                | new                 |
| `backend/openapi/openapi.json` committed and current      | OpenAPI export      |
| `frontend/packages/api_client/` generated and committed   | codegen             |
| Unit: `RegisterUseCase` happy path + partial failure      | §4.1, §4.2 — covered in `auth_use_cases_test.dart` |
| Unit: `CheckSessionUseCase` (401 clears; network preserves + propagates) | §4.3, §4.4 — use case + `auth_repository_test.dart` |
| Unit: `LoginUseCase`, `SessionNotifier` transitions       | ADR-009 — covered |
| Unit: posts mappers (DTO → entity)                        | ADR-009 — covered |
| Widget: login → posts happy path                          | Jira exit criteria — covered in `widget_test.dart` |
| `flutter analyze` + `flutter test` green                  | frontend gate — verified locally |
| Manual APK demo performed                                 | Jira exit criteria — **owner** on device/emulator (APK `assembleRelease` verified 2026-07-16 → `frontend/build/app/outputs/flutter-apk/app-release.apk`) |
| `PRODUCT_ROADMAP.md` v0.2 exit criteria checked           | roadmap — check after §5 device flow |
| `AGENTS_LOG.md` + `CHANGELOG.md` updated                  | governance — done |

---

## 7. References

- [ADR-009 — Flutter client stack (v1.0-ready)](../adr/ADR-009-flutter-client-stack-v1-ready.md)
- [ADR-004 — Flutter state management (Bloc)](../adr/ADR-004-flutter-state-management-bloc.md)
- [`docs/features/auth.md`](../features/auth.md)
- [`docs/features/posts.md`](../features/posts.md)
- [`docs/reference/frontend-flutter.md`](../reference/frontend-flutter.md)
- [`docs/reference/backend-nestjs.md`](../reference/backend-nestjs.md)
