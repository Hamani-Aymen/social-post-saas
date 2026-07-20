import '../entities/post.dart';
import '../repositories/i_posts_repository.dart';

class GetPostUseCase {
  GetPostUseCase(this._repository);

  final IPostsRepository _repository;

  Future<Post> execute(String id) => _repository.getPost(id);
}
