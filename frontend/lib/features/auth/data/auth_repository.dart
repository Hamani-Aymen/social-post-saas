import 'package:dio/dio.dart';

import '../../../core/storage/token_storage.dart';

class AuthRepository {
  AuthRepository(this._dio, this._storage);

  final Dio _dio;
  final TokenStorage _storage;

  Future<void> register(String email, String password) async {
    await _dio.post('/auth/register', data: {'email': email, 'password': password});
  }

  Future<void> login(String email, String password) async {
    final res = await _dio.post<Map<String, dynamic>>(
      '/auth/login',
      data: {'email': email, 'password': password},
    );
    final token = res.data?['accessToken'] as String?;
    if (token == null) throw Exception('No access token in response');
    await _storage.saveToken(token);
  }

  Future<void> logout() => _storage.clear();

  Future<bool> hasSession() async {
    final token = await _storage.readToken();
    return token != null && token.isNotEmpty;
  }
}
