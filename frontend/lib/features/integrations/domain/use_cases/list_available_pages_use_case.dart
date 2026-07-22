import '../entities/page.dart';
import '../repositories/i_integrations_repository.dart';

class ListAvailablePagesUseCase {
  ListAvailablePagesUseCase(this._repository);

  final IIntegrationsRepository _repository;

  Future<List<AvailablePage>> execute() => _repository.listAvailablePages();
}
