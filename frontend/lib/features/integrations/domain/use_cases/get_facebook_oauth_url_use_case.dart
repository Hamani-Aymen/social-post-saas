import '../repositories/i_integrations_repository.dart';

class GetFacebookOAuthUrlUseCase {
  GetFacebookOAuthUrlUseCase(this._repository);

  final IIntegrationsRepository _repository;

  Future<String> execute() => _repository.getFacebookOAuthUrl();
}
