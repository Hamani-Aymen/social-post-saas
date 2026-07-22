import 'package:dio/dio.dart';

import '../utils/logger.dart';

/// Structural HTTP logging: method, path, status, duration.
/// Never logs request/response bodies for conversation endpoints (customer PII).
class StructuralLogInterceptor extends Interceptor {
  static const _stopwatchKey = 'dellali_stopwatch';
  static const _piiPathFragments = ['/conversations'];

  bool _isPiiPath(String path) =>
      _piiPathFragments.any(path.toLowerCase().contains);

  @override
  void onRequest(RequestOptions options, RequestInterceptorHandler handler) {
    options.extra[_stopwatchKey] = Stopwatch()..start();
    logger.i('HTTP → ${options.method} ${options.uri.path}');
    // Bodies intentionally omitted for all paths in friend-build; PII paths
    // must never gain body logging even in future debug toggles.
    if (_isPiiPath(options.uri.path)) {
      // no-op marker for reviewers: conversation payloads stay out of logs
    }
    handler.next(options);
  }

  @override
  void onResponse(Response response, ResponseInterceptorHandler handler) {
    final sw = response.requestOptions.extra[_stopwatchKey] as Stopwatch?;
    sw?.stop();
    final timing = sw != null ? ' ${sw.elapsedMilliseconds}ms' : '';
    logger.i(
      'HTTP ← ${response.statusCode} ${response.requestOptions.uri.path}$timing',
    );
    handler.next(response);
  }

  @override
  void onError(DioException err, ErrorInterceptorHandler handler) {
    final sw = err.requestOptions.extra[_stopwatchKey] as Stopwatch?;
    sw?.stop();
    logger.w(
      'HTTP ✕ ${err.response?.statusCode ?? '-'} '
      '${err.requestOptions.uri.path} (${err.type.name})',
    );
    handler.next(err);
  }
}
