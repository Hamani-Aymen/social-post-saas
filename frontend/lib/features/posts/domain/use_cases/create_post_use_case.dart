import '../entities/post.dart';
import '../repositories/i_posts_repository.dart';

class CreatePostUseCase {
  CreatePostUseCase(this._repository);

  final IPostsRepository _repository;

  Future<CreatedPost> execute(
    String content, {
    List<String>? mediaPaths,
    String? scheduledFor,
  }) =>
      _repository.createPost(
        content,
        mediaPaths: mediaPaths,
        scheduledFor: scheduledFor,
      );
}
