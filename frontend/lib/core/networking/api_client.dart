import 'package:dio/dio.dart';

import '../config/api_config.dart';
import '../storage/token_storage.dart';
import 'structural_log_interceptor.dart';

Dio createDio(TokenStorage tokenStorage) {
  final dio = Dio(
    BaseOptions(
      baseUrl: ApiConfig.baseUrl,
      // 30s TCP connect budget. Media/publish raise send/receive via per-request
      // Options; those Options do not change this connect budget.
      connectTimeout: const Duration(seconds: 30),
      receiveTimeout: const Duration(seconds: 15),
      headers: {'Content-Type': 'application/json'},
    ),
  );

  dio.interceptors.add(
    InterceptorsWrapper(
      onRequest: (options, handler) async {
        final token = await tokenStorage.readToken();
        if (token != null && token.isNotEmpty) {
          options.headers['Authorization'] = 'Bearer $token';
        }
        // Never put the raw token into logs elsewhere.
        handler.next(options);
      },
    ),
  );

  dio.interceptors.add(StructuralLogInterceptor());

  return dio;
}

bool isOfflineDioError(DioException e) {
  return e.type == DioExceptionType.connectionError ||
      e.type == DioExceptionType.connectionTimeout ||
      e.type == DioExceptionType.receiveTimeout ||
      e.type == DioExceptionType.sendTimeout;
}

String messageFromDioError(DioException e) {
  final data = e.response?.data;
  if (data is Map && data['message'] != null) {
    final msg = data['message'];
    if (msg is String) return msg;
    if (msg is List) return msg.join(', ');
  }
  if (e.type == DioExceptionType.connectionTimeout ||
      e.type == DioExceptionType.receiveTimeout ||
      e.type == DioExceptionType.sendTimeout) {
    return 'Request timed out after 15s — is the API reachable at ${ApiConfig.baseUrl}?';
  }
  if (e.type == DioExceptionType.connectionError) {
    return 'Cannot reach API at ${ApiConfig.baseUrl}';
  }
  return e.message ?? 'Request failed';
}
