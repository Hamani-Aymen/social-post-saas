import 'package:api_client/api_client.dart';

import '../../domain/entities/page.dart';

class PageMapper {
  static ConnectedPage fromConnectedDto(ConnectedPageDto dto) {
    return ConnectedPage(
      id: dto.id,
      platformPageId: dto.platformPageId,
      name: dto.name,
      status: dto.status,
      connectedAt: DateTime.parse(dto.connectedAt),
    );
  }

  static AvailablePage fromAvailableDto(AvailablePageDto dto) {
    return AvailablePage(
      platformPageId: dto.platformPageId,
      name: dto.name,
    );
  }
}
