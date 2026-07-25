import 'package:api_client/api_client.dart';

import '../../domain/entities/page.dart';
import '../../domain/repositories/i_integrations_repository.dart';
import '../mappers/page_mapper.dart';

class IntegrationsRepositoryImpl implements IIntegrationsRepository {
  IntegrationsRepositoryImpl(this._client);

  final SocialPostApiClient _client;

  @override
  Future<List<AvailablePage>> listAvailablePages() async {
    final dtos = await _client.integrations.listAvailablePages();
    return dtos.map(PageMapper.fromAvailableDto).toList();
  }

  @override
  Future<ConnectedPage> connectPage(String platformPageId) async {
    final dto = await _client.integrations.connectPage(platformPageId);
    return PageMapper.fromConnectedDto(dto);
  }

  @override
  Future<List<ConnectedPage>> listConnectedPages() async {
    final dtos = await _client.integrations.listConnectedPages();
    return dtos.map(PageMapper.fromConnectedDto).toList();
  }

  @override
  Future<void> disconnectPage(String id) async {
    await _client.integrations.disconnectPage(id);
  }

  @override
  Future<String> getFacebookOAuthUrl() {
    return _client.integrations.getFacebookOAuthUrl();
  }
}
