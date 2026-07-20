import 'package:api_client/api_client.dart';

import '../../domain/entities/post.dart';

class PostMapper {
  static Post fromDto(PostResponseDto dto) {
    return Post(
      id: dto.id,
      content: dto.content,
      status: dto.status,
      scheduledFor:
          dto.scheduledFor != null ? DateTime.parse(dto.scheduledFor!) : null,
      createdAt: DateTime.parse(dto.createdAt),
    );
  }
}
