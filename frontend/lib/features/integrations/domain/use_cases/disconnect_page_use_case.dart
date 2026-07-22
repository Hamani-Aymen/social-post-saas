import '../repositories/i_integrations_repository.dart';

class DisconnectPageUseCase {
  DisconnectPageUseCase(this._repository);

  final IIntegrationsRepository _repository;

  Future<void> execute(String id) => _repository.disconnectPage(id);
}
