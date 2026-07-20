# Flutter app (Android-first)

v0.2: auth + posts CRUD (ADR-009 stack). v1.0: Facebook connect + publish.

## Prerequisites

- Backend running locally (`npm run db:up`, backend dev server on port from `APP_PORT`)
- Flutter SDK 3.2+ (tested with 3.38.x / Dart 3.10)

## Run (emulator)

```bash
cd frontend
flutter pub get
flutter run --dart-define=API_BASE_URL=http://10.0.2.2:3000/api/v1
```

## Run (physical device)

Use your machine LAN IP instead of `10.0.2.2`:

```bash
cd frontend
flutter run --dart-define=API_BASE_URL=http://192.168.x.x:3000/api/v1
```

Cleartext HTTP is enabled in `android/app/src/main/AndroidManifest.xml` for local dev only.

## Build APK (v0.2 demo)

Point at your demo API (LAN IP or staging URL):

```bash
cd frontend
flutter pub get
flutter build apk --dart-define=API_BASE_URL=http://192.168.x.x:3000/api/v1
```

Output: `build/app/outputs/flutter-apk/app-release.apk`

## Manual demo script

See [`docs/ai/SPS-9-v02-apk-demo-verification.md`](../docs/ai/SPS-9-v02-apk-demo-verification.md) §5.

Flow: register (chains to login) → create → edit → delete → logout → kill app → relaunch.

## API client

Typed client lives in `packages/api_client/` (mirrors `backend/openapi/openapi.json`).
Hand-maintained for SPS-9; regenerate via OpenAPI tooling when Java/build_runner pipeline is available.

## Tests

```bash
cd frontend
flutter test
flutter analyze
```
