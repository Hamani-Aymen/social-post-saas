# ADR-011: Dellali branding, design system, and i18n

- **Status:** Accepted
- **Date:** 2026-07-20
- **Ticket:** SPS-17 (friend-test polish sweep)

## Context

The v1 prototype was functionally complete but visually bare (stock Flutter icon, indigo seed theme, English-only strings). Friend testing requires a production-feel branded Android app with FR/AR/EN and RTL.

## Decision

1. **Brand name: Dellali** (دلّالي) — Maghreb souk-crier / broker metaphor for present+receive.
2. **Android `applicationId`:** `app.dellali.mobile` (hard break from `com.example.social_post_saas` — uninstall old installs).
3. **Colors only in** [`frontend/lib/core/theme/app_colors.dart`](../../frontend/lib/core/theme/app_colors.dart); widgets consume `Theme` / `AppSemanticColors`. Enforced by `dart run tool/check_color_literals.dart`.
4. **Spacing / breakpoints:** `app_spacing.dart`, `app_layout.dart` (phone / tablet / wide).
5. **i18n:** FR template + AR + EN ARB files; Arabic ICU plurals for counts; locale + theme persisted; arb key parity gate.
6. **Logging:** `logger` + structural Dio interceptor; **never** log conversation bodies (PII).
7. **CORS:** enabled only when `APP_ENV !== 'production'` (`shouldEnableCors`).
8. **Simulator:** `--dart-define=SIMULATOR_ENABLED=true` only via `build_release.ps1 -IncludeSimulator` (default-off).

## Deferred (explicit)

- Certificate pinning
- Golden / screenshot tests for RTL + dark mode
- Build flavors (dev/staging/prod)
- Crashlytics / Firebase App Distribution
- Feature-flag framework beyond one-off dart-defines
- Pinned Flutter SDK (fvm)

## Consequences

- Friend APK built with `frontend/tool/build_release.ps1` (optional `-IncludeSimulator`).
- Owner must back up upload keystore + passwords outside git.
- Cleartext HTTP limited to LAN IPs in `network_security_config.xml`; sunsets when HTTPS staging exists.
