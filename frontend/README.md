# Dellali (Flutter — Android-first)

Branded client for social-post-saas: Facebook Page connect (fake or real OAuth), multi-photo publish, Messenger inbox. FR / AR / EN with RTL.

**Android applicationId:** `app.dellali.mobile`  
Uninstall any older `com.example.social_post_saas` install before installing a new APK (hard break — not an update).

## Prerequisites

- Backend running (`npm run db:up`, `npm run start:dev` in `backend/`)
- Prototype: `APP_ENV=development`, `FACEBOOK_ADAPTER=fake`
- Real Meta: `FACEBOOK_ADAPTER=real` + OAuth/env credentials — see [`docs/operational/messenger-oauth-runbook.md`](../docs/operational/messenger-oauth-runbook.md)
- Flutter SDK 3.2+

## Connect with Facebook (real adapter)

1. Ensure backend OAuth env is set (`FACEBOOK_APP_ID`, `FACEBOOK_APP_SECRET`, `FACEBOOK_OAUTH_REDIRECT_URI` via ngrok).
2. Account → **Connect with Facebook** → finish Login in the system browser.
3. Return to Dellali → **Connect Facebook Page** → pick a Page from the list.

Env Page tokens remain a fallback when no OAuth token is stored yet.

## Run (emulator)

```bash
cd frontend
flutter pub get
flutter run --dart-define=API_BASE_URL=http://10.0.2.2:3000/api/v1
```

## Run (physical device)

```bash
adb reverse tcp:3000 tcp:3000
cd frontend
flutter run --dart-define=API_BASE_URL=http://127.0.0.1:3000/api/v1
```

Or use your PC LAN / hotspot IP. Cleartext HTTP is allowed only for listed LAN hosts in `android/app/src/main/res/xml/network_security_config.xml`.

## Run (Chrome — agent / visual check)

```bash
cd frontend
flutter run -d chrome --dart-define=API_BASE_URL=http://127.0.0.1:3000/api/v1
```

Backend enables CORS when `APP_ENV` is not `production`.

## Release APK (HTTPS required)

Release builds reject HTTP / LAN API URLs. Pass a public or tunneled HTTPS base:

```powershell
cd frontend
.\tool\build_release.ps1 -ApiBaseUrl "https://api.example.com/api/v1"
# Include inbox simulate button for the receive-loop demo:
.\tool\build_release.ps1 -IncludeSimulator -ApiBaseUrl "https://api.example.com/api/v1"
```

For local HTTP (emulator `10.0.2.2` or device LAN), use a **debug** build — cleartext is debug-only via `android/app/src/debug/`.

Signing: copy `android/key.properties.example` → `android/key.properties`, create a keystore, **back it up outside git**. Without `key.properties`, release falls back to the debug keystore.

## Prototype demo script

1. Register / login (Account → language FR/AR/EN, theme)
2. **Account** → Connect Facebook Page
3. **Posts** → New → add photos → save → Publish
4. **Inbox** → Simulate message (only if built with `-IncludeSimulator`) → reply → archive

## Gates

```bash
cd frontend
dart run tool/check_color_literals.dart
dart run tool/check_arb_parity.dart
flutter analyze
flutter test
```

## Design system

- Colors: only in `lib/core/theme/app_colors.dart` (lint-gated)
- Theme: `lib/core/theme/app_theme.dart` (light/dark + `AppSemanticColors`)
- Spacing / breakpoints: `lib/core/design/`
- ADR: [`docs/adr/ADR-011-dellali-branding-design-system-i18n.md`](../docs/adr/ADR-011-dellali-branding-design-system-i18n.md)

## API client

Typed client in `packages/api_client/` (mirrors `backend/openapi/openapi.json`).
