# Flutter app (Android-first)

v0.2: auth + posts CRUD. v1.0: LinkedIn connect + publish.

## Run

```bash
cd frontend
flutter pub get
flutter run --dart-define=API_BASE_URL=http://10.0.2.2:3000/api/v1
```

Use your machine LAN IP instead of `10.0.2.2` on a physical device.

## Backend mock OAuth

Set on the API: `LINKEDIN_USE_MOCK=true` for local demos without LinkedIn app credentials.
