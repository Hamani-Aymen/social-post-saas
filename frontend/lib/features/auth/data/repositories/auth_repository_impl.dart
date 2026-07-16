import 'package:api_client/api_client.dart';
import 'package:dio/dio.dart';

import '../../../../core/storage/token_storage.dart';
import '../../domain/entities/user.dart';
import '../../domain/repositories/i_auth_repository.dart';
import '../mappers/user_mapper.dart';

class AuthRepositoryImpl implements IAuthRepository {
  AuthRepositoryImpl(this._client, this._tokenStorage);

  final SocialPostApiClient _client;
  final TokenStorage _tokenStorage;

  @override
  Future<void> register(String email, String password) async {
    await _client.auth.register(email: email, password: password);
  }

  @override
  Future<User> login(String email, String password) async {
    final response = await _client.auth.login(email: email, password: password);
    await _tokenStorage.saveToken(response.accessToken);
    return UserMapper.fromAuthUserDto(response.user);
  }

  @override
  Future<User?> validateSession() async {
    final token = await _tokenStorage.readToken();
    if (token == null || token.isEmpty) return null;

    try {
      final user = await _client.auth.me();
      return UserMapper.fromAuthUserDto(user);
    } on DioException catch (e) {
      if (e.response?.statusCode == 401) {
        await _tokenStorage.clear();
        return null;
      }
      rethrow;
    }
  }

  @override
  Future<void> logout() => _tokenStorage.clear();
}
