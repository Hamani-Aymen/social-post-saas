import '../repositories/i_posts_repository.dart';

class DeletePostUseCase {
  DeletePostUseCase(this._repository);

  final IPostsRepository _repository;

  Future<void> execute(String id) => _repository.deletePost(id);
}
