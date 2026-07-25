import '../entities/page.dart';
import '../repositories/i_integrations_repository.dart';

class ConnectPageUseCase {
  ConnectPageUseCase(this._repository);

  final IIntegrationsRepository _repository;

  Future<ConnectedPage> execute(String platformPageId) =>
      _repository.connectPage(platformPageId);
}
