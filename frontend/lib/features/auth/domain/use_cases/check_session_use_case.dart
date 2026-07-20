import '../entities/user.dart';
import '../repositories/i_auth_repository.dart';

class CheckSessionUseCase {
  CheckSessionUseCase(this._authRepository);

  final IAuthRepository _authRepository;

  Future<User?> execute() => _authRepository.validateSession();
}
