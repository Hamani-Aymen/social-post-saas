import '../entities/post.dart';

abstract class IPostsRepository {
  Future<List<Post>> listPosts();

  Future<Post> getPost(String id);

  Future<CreatedPost> createPost(
    String content, {
    List<String>? mediaPaths,
    String? scheduledFor,
  });

  Future<void> updatePost(String id, String content);

  Future<void> deletePost(String id);

  Future<void> publishPost({required String id, required String pageId});
}
