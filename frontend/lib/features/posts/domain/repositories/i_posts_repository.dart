import '../entities/post.dart';

abstract class IPostsRepository {
  Future<List<Post>> listPosts();

  Future<Post> getPost(String id);

  Future<void> createPost(String content);

  Future<void> updatePost(String id, String content);

  Future<void> deletePost(String id);
}
