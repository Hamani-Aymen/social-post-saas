import '../repositories/i_auth_repository.dart';

class LogoutUseCase {
  LogoutUseCase(this._authRepository);

  final IAuthRepository _authRepository;

  Future<void> execute() => _authRepository.logout();
}
