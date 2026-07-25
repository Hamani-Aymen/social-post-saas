class PostMedia {
  const PostMedia({
    required this.id,
    required this.type,
    required this.path,
    required this.url,
    required this.sortOrder,
  });

  final String id;
  final String type;
  final String path;
  final String url;
  final int sortOrder;
}

class PostTarget {
  const PostTarget({
    required this.id,
    required this.platform,
    required this.status,
    this.pageId,
    this.platformPostId,
    this.errorMessage,
  });

  final String id;
  final String platform;
  final String status;
  final String? pageId;
  final String? platformPostId;
  final String? errorMessage;
}

class Post {
  const Post({
    required this.id,
    required this.content,
    required this.status,
    this.scheduledFor,
    required this.createdAt,
    this.media = const [],
    this.targets = const [],
  });

  final String id;
  final String content;
  final String status;
  final DateTime? scheduledFor;
  final DateTime createdAt;
  final List<PostMedia> media;
  final List<PostTarget> targets;
}

class CreatedPost {
  const CreatedPost({
    required this.id,
    required this.status,
    this.scheduledFor,
  });

  final String id;
  final String status;
  final DateTime? scheduledFor;
}
