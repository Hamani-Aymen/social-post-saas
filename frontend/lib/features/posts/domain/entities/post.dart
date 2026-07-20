class Post {
  const Post({
    required this.id,
    required this.content,
    required this.status,
    this.scheduledFor,
    required this.createdAt,
  });

  final String id;
  final String content;
  final String status;
  final DateTime? scheduledFor;
  final DateTime createdAt;
}
