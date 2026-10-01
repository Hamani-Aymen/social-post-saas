/// API base URL — override at run time:
/// `flutter run --dart-define=API_BASE_URL=http://10.0.2.2:3000/api/v1`
class ApiConfig {
  static const String baseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'http://10.20.13.9:3001/api/v1',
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
}
