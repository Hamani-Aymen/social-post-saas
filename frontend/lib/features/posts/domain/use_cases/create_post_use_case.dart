import '../repositories/i_posts_repository.dart';

class CreatePostUseCase {
  CreatePostUseCase(this._repository);

  final IPostsRepository _repository;

  Future<void> execute(String content) => _repository.createPost(content);
}
