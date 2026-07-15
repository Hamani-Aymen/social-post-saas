import '../repositories/i_posts_repository.dart';

class UpdatePostUseCase {
  UpdatePostUseCase(this._repository);

  final IPostsRepository _repository;

  Future<void> execute(String id, String content) =>
      _repository.updatePost(id, content);
}
