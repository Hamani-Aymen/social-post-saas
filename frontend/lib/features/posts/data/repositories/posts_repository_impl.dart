import 'package:api_client/api_client.dart';

import '../../domain/entities/post.dart';
import '../../domain/repositories/i_posts_repository.dart';
import '../mappers/post_mapper.dart';

class PostsRepositoryImpl implements IPostsRepository {
  PostsRepositoryImpl(this._client);

  final SocialPostApiClient _client;

  @override
  Future<List<Post>> listPosts() async {
    final response = await _client.posts.listPosts();
    return response.posts.map(PostMapper.fromDto).toList();
  }

  @override
  Future<Post> getPost(String id) async {
    final dto = await _client.posts.getPost(id);
    return PostMapper.fromDto(dto);
  }

  @override
  Future<CreatedPost> createPost(
    String content, {
    List<String>? mediaPaths,
    String? scheduledFor,
  }) async {
    final dto = await _client.posts.createPost(
      content: content,
      mediaPaths: mediaPaths,
      scheduledFor: scheduledFor,
    );
    return PostMapper.fromCreateDto(dto);
  }

  @override
  Future<void> updatePost(String id, String content) async {
    await _client.posts.updatePost(
      id: id,
      body: UpdatePostDto(content: content),
    );
  }

  @override
  Future<void> deletePost(String id) async {
    await _client.posts.deletePost(id);
  }

  @override
  Future<void> publishPost({required String id, required String pageId}) async {
    await _client.posts.publishPost(id: id, pageId: pageId);
  }
}
