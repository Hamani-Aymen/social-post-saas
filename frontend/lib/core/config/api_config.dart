import 'package:flutter/foundation.dart';

/// API base URL — override at run time:
/// `flutter run --dart-define=API_BASE_URL=http://10.0.2.2:3000/api/v1`
///
/// Release builds must pass an `https://` URL (see [ensureReleaseApiBaseIsHttps]).
class ApiConfig {
  static const String baseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'http://10.0.2.2:3000/api/v1',
  );

  /// WebSocket origin (strip `/api/v1` suffix from [baseUrl]).
  static String get wsOrigin {
    const suffix = '/api/v1';
    if (baseUrl.endsWith(suffix)) {
      return baseUrl.substring(0, baseUrl.length - suffix.length);
    }
    final uri = Uri.parse(baseUrl);
    return uri.replace(path: '').toString().replaceAll(RegExp(r'/$'), '');
  }

  /// Call from [main] before [runApp]. Blocks release packages that still point at HTTP/LAN.
  static void ensureReleaseApiBaseIsHttps() {
    if (kReleaseMode && !baseUrl.startsWith('https://')) {
      throw StateError(
        'Release builds require --dart-define=API_BASE_URL=https://… '
        '(got: $baseUrl). Use a debug build or an HTTPS tunnel for device demos.',
      );
    }
  }
}
