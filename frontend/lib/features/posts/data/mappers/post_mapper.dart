import 'package:api_client/api_client.dart';

import '../../domain/entities/post.dart';

class PostMapper {
  static Post fromDto(PostResponseDto dto) {
    return Post(id: dto.id, content: dto.content, status: dto.status);
  }
}
