/// API base URL — override at run time:
/// `flutter run --dart-define=API_BASE_URL=http://10.0.2.2:3000/api/v1`
class ApiConfig {
  static const String baseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: 'http://10.20.13.9:3001/api/v1',
  );
}
