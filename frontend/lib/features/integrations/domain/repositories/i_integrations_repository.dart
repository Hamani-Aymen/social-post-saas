import '../entities/page.dart';

abstract class IIntegrationsRepository {
  Future<List<AvailablePage>> listAvailablePages();

  Future<ConnectedPage> connectPage(String platformPageId);

  Future<List<ConnectedPage>> listConnectedPages();

  Future<void> disconnectPage(String id);

  /// Facebook Login dialog URL (open externally, then return to list pages).
  Future<String> getFacebookOAuthUrl();
}
