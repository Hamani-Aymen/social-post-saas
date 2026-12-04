import '../repositories/i_posts_repository.dart';

class PublishPostUseCase {
  PublishPostUseCase(this._repository);

  final IPostsRepository _repository;

  Future<void> execute({required String postId, required String pageId}) =>
      _repository.publishPost(id: postId, pageId: pageId);
}
