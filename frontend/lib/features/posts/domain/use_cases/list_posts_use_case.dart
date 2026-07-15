import '../entities/post.dart';
import '../repositories/i_posts_repository.dart';

class ListPostsUseCase {
  ListPostsUseCase(this._repository);

  final IPostsRepository _repository;

  Future<List<Post>> execute() => _repository.listPosts();
}
