# Frontend — Rules & Conventions (Flutter)

> **Trio nav**: You are in `reference/` (rules).
> For coding standards (naming, error handling) → [`reference/coding-standards.md`](./coding-standards.md)

---

## 1. Project structure

Expected Flutter layout:

- `frontend/lib/main.dart`
  - Entrypoint that initializes the app and calls `runApp`.
  - Sets up dependency injection / providers and base configuration.
- `frontend/lib/app.dart`
  - Root widget that:
    - Configures theme.
    - Sets up routing/navigation.
    - Provides global state providers if needed.
- `frontend/lib/features/`
  - Feature-first folders, e.g.:
    - `auth/`
    - `posts/`
    - `scheduling/`
    - `settings/`
  - Each feature should have a roughly consistent internal layout:
    - `data/` – DTOs, API clients, repositories.
    - `domain/` – entities, value objects, use-cases.
    - `presentation/` – screens, widgets, and state notifiers/blocs.
- `frontend/lib/core/`
  - Shared infrastructure:
    - `networking/` – HTTP client (e.g., Dio/http), interceptors.
    - `errors/` – error models and mapping utilities.
    - `theme/` – design tokens, color schemes, typography.
    - `routing/` – route definitions and helpers.
    - `widgets/` – reusable UI pieces.
    - `localization/` – i18n utilities.

---

## 2. State management

Choose a single primary state management solution (e.g., **Riverpod** or **Bloc**) and use it consistently.

Guidelines (tool-agnostic but compatible with both):

- Each feature should own its state:
  - Authentication state lives in `features/auth`.
  - Post composition/scheduling state lives in `features/posts` and `features/scheduling`.
- Favor:
  - Immutable state objects.
  - Single source of truth per logical concern.
- Avoid:
  - Ad-hoc `setState` scattered across the app for complex flows.
  - Cross-feature state coupling without going through a shared, documented interface in `core/`.

When adding new state:

- Place state-related classes (notifiers/blocs/providers) under `features/<feature>/presentation` or a subfolder like `presentation/state/`.
- Document any non-obvious behavior in code comments and, if cross-cutting, in this doc.

---

## 3. Networking and data layer

All HTTP communication with the backend should go through:

- A centrally configured client in `core/networking/` (e.g., Dio/http with:
  - Base URL.
  - Auth headers and interception.
  - Error mapping to domain errors).

Per-feature repositories:

- Live under `features/<feature>/data/`.
- Expose methods in terms of domain concepts (e.g., `schedulePost`, `linkSocialAccount`) rather than raw HTTP calls.
- Convert between:
  - DTOs (JSON) ↔ domain entities.

Avoid:

- Performing raw HTTP calls directly from widgets.
- Duplicating base URLs or header logic in features.

---

## 4. Error handling and UX

Error handling should be:

- **Centralized** for cross-cutting concerns (e.g., network down, auth expired).
- **Explicit** in domain logic (e.g., invalid schedule time, post too long for platform).

Patterns:

- Map low-level errors (network, HTTP status) to domain errors in the data layer.
- Expose domain-friendly error types to the presentation layer.
- Provide:
  - Consistent user-facing error messages.
  - Retry options where it makes sense (e.g., retry scheduling).

Avoid:

- Throwing raw exceptions into the widget tree without mapping.
- Showing generic “Something went wrong” for predictable, known errors.

---

## 5. Theming, layout, and responsiveness

- Define theme configuration in `core/theme/`:
  - Colors, typography, spacing, elevations, shapes.
  - Light/dark mode support as needed.
- Use consistent spacing and typography tokens instead of magic numbers.
- Ensure layouts:
  - Work across common device sizes.
  - Degrade gracefully on narrow or wide screens.

Accessibility:

- Use semantic widgets and proper contrast.
- Respect text scaling and accessibility settings where possible.

Details and concrete tokens should be documented in this file as they are introduced.

---

## 6. Testing (frontend)

See [`reference/testing.md`](./testing.md) for testing strategy. High-level expectations:

- **Unit tests**:
  - For pure logic (state notifiers/blocs, repositories, utilities).
- **Widget tests**:
  - For key screens and widgets (e.g., post composer, schedule picker, account linking).
- **Integration tests**:
  - For flows that cross multiple screens (e.g., log in → link account → schedule post).

Conventions:

- `test/`:
  - Unit and widget tests.
- `integration_test/`:
  - Integration tests using `integration_test` package.

Critical user flows should always have at least widget or integration test coverage.

---

## 7. Product version screen map

**v0.2 (Android only)**

| Screen | Route / entry | API |
|--------|----------------|-----|
| Splash | `SplashScreen` | Optional `GET /auth/me` |
| Login | `LoginScreen` | `POST /auth/login` |
| Register | `RegisterScreen` | `POST /auth/register` |
| Post list | `PostListScreen` | `GET /posts` |
| Create / edit post | `PostEditorScreen` | `POST /posts`, `PATCH /posts/:id` |

**v1.0 additions (MVP wedge A — see [`SCOPE.md`](../product/SCOPE.md))**

| Screen | API |
|--------|-----|
| Connect platform (FB / IG / TikTok) | `POST /integrations/{platform}/connect` + callback |
| Post detail + Publish video | `POST /posts/:id/publish`, show per-target status |

State management: **Riverpod**. Base URL via `--dart-define=API_BASE_URL=...` or env config file.

