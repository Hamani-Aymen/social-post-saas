class AuthUserDto {
  AuthUserDto({required this.id, required this.email});

  factory AuthUserDto.fromJson(Map<String, dynamic> json) {
    return AuthUserDto(
      id: json['id'] as String,
      email: json['email'] as String,
    );
  }

  final String id;
  final String email;
}

class UserResponseDto {
  UserResponseDto(
      {required this.id, required this.email, required this.createdAt});

  factory UserResponseDto.fromJson(Map<String, dynamic> json) {
    return UserResponseDto(
      id: json['id'] as String,
      email: json['email'] as String,
      createdAt: json['createdAt'] as String,
    );
  }

  final String id;
  final String email;
  final String createdAt;
}

class LoginResponseDto {
  LoginResponseDto({required this.accessToken, required this.user});

  factory LoginResponseDto.fromJson(Map<String, dynamic> json) {
    return LoginResponseDto(
      accessToken: json['accessToken'] as String,
      user: AuthUserDto.fromJson(json['user'] as Map<String, dynamic>),
    );
  }

  final String accessToken;
  final AuthUserDto user;
}

class CreatePostResponseDto {
  CreatePostResponseDto({
    required this.id,
    required this.status,
    required this.scheduledFor,
  });

  factory CreatePostResponseDto.fromJson(Map<String, dynamic> json) {
    return CreatePostResponseDto(
      id: json['id'] as String,
      status: json['status'] as String,
      scheduledFor: json['scheduledFor'] as String?,
    );
  }

  final String id;
  final String status;
  final String? scheduledFor;
}

class PostMediaDto {
  PostMediaDto({
    required this.id,
    required this.type,
    required this.path,
    required this.url,
    required this.sortOrder,
  });

  factory PostMediaDto.fromJson(Map<String, dynamic> json) {
    return PostMediaDto(
      id: json['id'] as String,
      type: json['type'] as String,
      path: json['path'] as String,
      url: json['url'] as String,
      sortOrder: (json['sortOrder'] as num).toInt(),
    );
  }

  final String id;
  final String type;
  final String path;
  final String url;
  final int sortOrder;
}

class PostTargetDto {
  PostTargetDto({
    required this.id,
    required this.platform,
    required this.status,
    required this.pageId,
    required this.platformPostId,
    required this.errorMessage,
  });

  factory PostTargetDto.fromJson(Map<String, dynamic> json) {
    return PostTargetDto(
      id: json['id'] as String,
      platform: json['platform'] as String,
      status: json['status'] as String,
      pageId: json['pageId'] as String?,
      platformPostId: json['platformPostId'] as String?,
      errorMessage: json['errorMessage'] as String?,
    );
  }

  final String id;
  final String platform;
  final String status;
  final String? pageId;
  final String? platformPostId;
  final String? errorMessage;
}

class PostResponseDto {
  PostResponseDto({
    required this.id,
    required this.content,
    required this.status,
    required this.scheduledFor,
    required this.createdAt,
    this.media,
    this.targets,
  });

  factory PostResponseDto.fromJson(Map<String, dynamic> json) {
    final mediaJson = json['media'] as List<dynamic>?;
    final targetsJson = json['targets'] as List<dynamic>?;
    return PostResponseDto(
      id: json['id'] as String,
      content: json['content'] as String,
      status: json['status'] as String,
      scheduledFor: json['scheduledFor'] as String?,
      createdAt: json['createdAt'] as String,
      media: mediaJson
          ?.map((e) => PostMediaDto.fromJson(e as Map<String, dynamic>))
          .toList(),
      targets: targetsJson
          ?.map((e) => PostTargetDto.fromJson(e as Map<String, dynamic>))
          .toList(),
    );
  }

  final String id;
  final String content;
  final String status;
  final String? scheduledFor;
  final String createdAt;
  final List<PostMediaDto>? media;
  final List<PostTargetDto>? targets;
}

class PublishPostTargetDto {
  PublishPostTargetDto({
    required this.id,
    required this.platform,
    required this.status,
    required this.pageId,
    required this.platformPostId,
    required this.errorMessage,
  });

  factory PublishPostTargetDto.fromJson(Map<String, dynamic> json) {
    return PublishPostTargetDto(
      id: json['id'] as String,
      platform: json['platform'] as String,
      status: json['status'] as String,
      pageId: json['pageId'] as String?,
      platformPostId: json['platformPostId'] as String?,
      errorMessage: json['errorMessage'] as String?,
    );
  }

  final String id;
  final String platform;
  final String status;
  final String? pageId;
  final String? platformPostId;
  final String? errorMessage;
}

class PublishPostResponseDto {
  PublishPostResponseDto({
    required this.postId,
    required this.status,
    required this.target,
  });

  factory PublishPostResponseDto.fromJson(Map<String, dynamic> json) {
    return PublishPostResponseDto(
      postId: json['postId'] as String,
      status: json['status'] as String,
      target: PublishPostTargetDto.fromJson(
        json['target'] as Map<String, dynamic>,
      ),
    );
  }

  final String postId;
  final String status;
  final PublishPostTargetDto target;
}

class UpdatePostResponseDto {
  UpdatePostResponseDto({
    required this.id,
    required this.content,
    required this.status,
    required this.scheduledFor,
    required this.updatedAt,
  });

  factory UpdatePostResponseDto.fromJson(Map<String, dynamic> json) {
    return UpdatePostResponseDto(
      id: json['id'] as String,
      content: json['content'] as String,
      status: json['status'] as String,
      scheduledFor: json['scheduledFor'] as String?,
      updatedAt: json['updatedAt'] as String,
    );
  }

  final String id;
  final String content;
  final String status;
  final String? scheduledFor;
  final String updatedAt;
}

class PaginationMetaDto {
  PaginationMetaDto({
    required this.total,
    required this.page,
    required this.limit,
    required this.totalPages,
  });

  factory PaginationMetaDto.fromJson(Map<String, dynamic> json) {
    return PaginationMetaDto(
      total: (json['total'] as num).toInt(),
      page: (json['page'] as num).toInt(),
      limit: (json['limit'] as num).toInt(),
      totalPages: (json['totalPages'] as num).toInt(),
    );
  }

  final int total;
  final int page;
  final int limit;
  final int totalPages;
}

class PaginatedPostsResponseDto {
  PaginatedPostsResponseDto({required this.posts, required this.meta});

  factory PaginatedPostsResponseDto.fromJson(Map<String, dynamic> json) {
    final postsJson = json['posts'] as List<dynamic>;
    return PaginatedPostsResponseDto(
      posts: postsJson
          .map((e) => PostResponseDto.fromJson(e as Map<String, dynamic>))
          .toList(),
      meta: PaginationMetaDto.fromJson(json['meta'] as Map<String, dynamic>),
    );
  }

  final List<PostResponseDto> posts;
  final PaginationMetaDto meta;
}

class DeletePostResponseDto {
  DeletePostResponseDto({required this.success});

  factory DeletePostResponseDto.fromJson(Map<String, dynamic> json) {
    return DeletePostResponseDto(success: json['success'] as bool);
  }

  final bool success;
}

/// PATCH `/posts/:id` body that distinguishes omit / null / present for
/// [scheduledFor] (OpenAPI Generator `useOptional` contract, hand-maintained).
class UpdatePostDto {
  const UpdatePostDto({
    this.content,
    Object? scheduledFor = omit,
  }) : _scheduledFor = scheduledFor;

  /// Sentinel: field must not appear in [toJson].
  static const Object omit = Object();

  final String? content;
  final Object? _scheduledFor;

  bool get includesScheduledFor => !identical(_scheduledFor, omit);

  String? get scheduledFor =>
      includesScheduledFor ? _scheduledFor as String? : null;

  Map<String, dynamic> toJson() {
    final map = <String, dynamic>{};
    if (content != null) {
      map['content'] = content;
    }
    if (includesScheduledFor) {
      map['scheduledFor'] = _scheduledFor;
    }
    return map;
  }
}

class AvailablePageDto {
  AvailablePageDto({required this.platformPageId, required this.name});

  factory AvailablePageDto.fromJson(Map<String, dynamic> json) {
    return AvailablePageDto(
      platformPageId: json['platformPageId'] as String,
      name: json['name'] as String,
    );
  }

  final String platformPageId;
  final String name;
}

class ConnectedPageDto {
  ConnectedPageDto({
    required this.id,
    required this.platformPageId,
    required this.name,
    required this.status,
    required this.connectedAt,
  });

  factory ConnectedPageDto.fromJson(Map<String, dynamic> json) {
    return ConnectedPageDto(
      id: json['id'] as String,
      platformPageId: json['platformPageId'] as String,
      name: json['name'] as String,
      status: json['status'] as String,
      connectedAt: json['connectedAt'] as String,
    );
  }

  final String id;
  final String platformPageId;
  final String name;
  final String status;
  final String connectedAt;
}

class DisconnectPageResponseDto {
  DisconnectPageResponseDto({required this.success});

  factory DisconnectPageResponseDto.fromJson(Map<String, dynamic> json) {
    return DisconnectPageResponseDto(success: json['success'] as bool);
  }

  final bool success;
}

class MediaUploadDto {
  MediaUploadDto({
    required this.id,
    required this.path,
    required this.url,
  });

  factory MediaUploadDto.fromJson(Map<String, dynamic> json) {
    return MediaUploadDto(
      id: json['id'] as String,
      path: json['path'] as String,
      url: json['url'] as String,
    );
  }

  final String id;
  final String path;
  final String url;
}

class ConversationDto {
  ConversationDto({
    required this.id,
    required this.pageId,
    required this.customerPsid,
    required this.customerName,
    required this.lastMessageAt,
    required this.status,
    required this.unreadCount,
  });

  factory ConversationDto.fromJson(Map<String, dynamic> json) {
    return ConversationDto(
      id: json['id'] as String,
      pageId: json['pageId'] as String,
      customerPsid: json['customerPsid'] as String,
      customerName: json['customerName'] as String,
      lastMessageAt: json['lastMessageAt'] as String,
      status: json['status'] as String,
      unreadCount: (json['unreadCount'] as num).toInt(),
    );
  }

  final String id;
  final String pageId;
  final String customerPsid;
  final String customerName;
  final String lastMessageAt;
  final String status;
  final int unreadCount;
}

class MessageDto {
  MessageDto({
    required this.id,
    required this.conversationId,
    required this.direction,
    required this.text,
    required this.metaMessageId,
    required this.sentAt,
  });

  factory MessageDto.fromJson(Map<String, dynamic> json) {
    return MessageDto(
      id: json['id'] as String,
      conversationId: json['conversationId'] as String,
      direction: json['direction'] as String,
      text: json['text'] as String,
      metaMessageId: json['metaMessageId'] as String?,
      sentAt: json['sentAt'] as String,
    );
  }

  final String id;
  final String conversationId;
  final String direction;
  final String text;
  final String? metaMessageId;
  final String sentAt;
}

class SimulateIncomingResponseDto {
  SimulateIncomingResponseDto({
    required this.conversationId,
    required this.messageId,
  });

  factory SimulateIncomingResponseDto.fromJson(Map<String, dynamic> json) {
    return SimulateIncomingResponseDto(
      conversationId: json['conversationId'] as String,
      messageId: json['messageId'] as String,
    );
  }

  final String conversationId;
  final String messageId;
}

class UpdateConversationResponseDto {
  UpdateConversationResponseDto({required this.success});

  factory UpdateConversationResponseDto.fromJson(Map<String, dynamic> json) {
    return UpdateConversationResponseDto(success: json['success'] as bool);
  }

  final bool success;
}
