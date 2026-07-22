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
      media: (dto.media ?? const [])
          .map(
            (m) => PostMedia(
              id: m.id,
              type: m.type,
              path: m.path,
              url: m.url,
              sortOrder: m.sortOrder,
            ),
          )
          .toList(),
      targets: (dto.targets ?? const [])
          .map(
            (t) => PostTarget(
              id: t.id,
              platform: t.platform,
              status: t.status,
              pageId: t.pageId,
              platformPostId: t.platformPostId,
              errorMessage: t.errorMessage,
            ),
          )
          .toList(),
    );
  }

  static CreatedPost fromCreateDto(CreatePostResponseDto dto) {
    return CreatedPost(
      id: dto.id,
      status: dto.status,
      scheduledFor:
          dto.scheduledFor != null ? DateTime.parse(dto.scheduledFor!) : null,
    );
  }
}
