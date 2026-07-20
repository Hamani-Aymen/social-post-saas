import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart';

import '../config/api_config.dart';
import '../storage/token_storage.dart';

Dio createDio(TokenStorage tokenStorage) {
  final dio = Dio(
    BaseOptions(
      baseUrl: ApiConfig.baseUrl,
      connectTimeout: const Duration(seconds: 15),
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
        handler.next(options);
      },
    ),
  );

  // Dev-only HTTP trace — look for lines starting with `***` / `uri:` in
  // `flutter run` output. There is no separate "dart logger" package yet.
  if (kDebugMode) {
    dio.interceptors.add(
      LogInterceptor(
        requestBody: true,
        responseBody: true,
        error: true,
        logPrint: (object) => debugPrint(object.toString()),
      ),
    );
  }

  return dio;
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
