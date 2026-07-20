import '../entities/user.dart';
import '../repositories/i_auth_repository.dart';

class LoginUseCase {
  LoginUseCase(this._authRepository);

  final IAuthRepository _authRepository;

  Future<User> execute(String email, String password) {
    return _authRepository.login(email, password);
  }
}
