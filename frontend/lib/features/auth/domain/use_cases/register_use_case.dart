import '../entities/user.dart';
import '../errors/auth_errors.dart';
import '../repositories/i_auth_repository.dart';

class RegisterUseCase {
  RegisterUseCase(this._authRepository);

  final IAuthRepository _authRepository;

  Future<User> execute(String email, String password) async {
    await _authRepository.register(email, password);
    try {
      return await _authRepository.login(email, password);
    } catch (_) {
      throw RegistrationLoginFailedException();
    }
  }
}
