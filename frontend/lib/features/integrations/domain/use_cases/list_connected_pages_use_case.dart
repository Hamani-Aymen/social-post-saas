import '../entities/page.dart';
import '../repositories/i_integrations_repository.dart';

class ListConnectedPagesUseCase {
  ListConnectedPagesUseCase(this._repository);

  final IIntegrationsRepository _repository;

  Future<List<ConnectedPage>> execute() => _repository.listConnectedPages();
}
