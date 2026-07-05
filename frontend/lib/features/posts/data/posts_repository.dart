import 'package:dio/dio.dart';

class PostItem {
  PostItem({
    required this.id,
    required this.content,
    required this.status,
  });

  factory PostItem.fromJson(Map<String, dynamic> json) {
    return PostItem(
      id: json['id'] as String,
      content: json['content'] as String? ?? '',
      status: json['status'] as String? ?? 'DRAFT',
    );
  }

  final String id;
  final String content;
  final String status;
}

class PostsRepository {
  PostsRepository(this._dio);

  final Dio _dio;

  Future<List<PostItem>> listPosts() async {
    final res = await _dio.get<Map<String, dynamic>>('/posts');
    final posts = res.data?['posts'] as List<dynamic>? ?? [];
    return posts.map((e) => PostItem.fromJson(e as Map<String, dynamic>)).toList();
  }

  Future<PostItem> createPost(String content) async {
    final res = await _dio.post<Map<String, dynamic>>('/posts', data: {'content': content});
    return PostItem.fromJson(res.data!);
  }

  Future<void> updatePost(String id, String content) async {
    await _dio.patch('/posts/$id', data: {'content': content});
  }

  Future<void> deletePost(String id) async {
    await _dio.delete('/posts/$id');
  }

  Future<PostItem> getPost(String id) async {
    final res = await _dio.get<Map<String, dynamic>>('/posts/$id');
    return PostItem.fromJson(res.data!);
  }
}
