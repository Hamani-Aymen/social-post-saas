import '../entities/user.dart';

abstract class IAuthRepository {
  Future<void> register(String email, String password);

  Future<User> login(String email, String password);

  /// Validates stored token via GET /auth/me.
  /// Clears token and returns null on 401 or network error (v0.2 rule).
  Future<User?> validateSession();

  Future<void> logout();
}
