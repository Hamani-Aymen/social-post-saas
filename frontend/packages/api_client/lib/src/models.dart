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

class PostResponseDto {
  PostResponseDto({
    required this.id,
    required this.content,
    required this.status,
    required this.scheduledFor,
    required this.createdAt,
  });

  factory PostResponseDto.fromJson(Map<String, dynamic> json) {
    return PostResponseDto(
      id: json['id'] as String,
      content: json['content'] as String,
      status: json['status'] as String,
      scheduledFor: json['scheduledFor'] as String?,
      createdAt: json['createdAt'] as String,
    );
  }

  final String id;
  final String content;
  final String status;
  final String? scheduledFor;
  final String createdAt;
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
