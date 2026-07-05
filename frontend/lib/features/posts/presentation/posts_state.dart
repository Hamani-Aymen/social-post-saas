part of 'posts_cubit.dart';

sealed class PostsState {
  const PostsState();
}

final class PostsInitial extends PostsState {
  const PostsInitial();
}

final class PostsLoading extends PostsState {
  const PostsLoading();
}

final class PostsLoaded extends PostsState {
  const PostsLoaded(this.posts);

  final List<PostItem> posts;
}

final class PostsFailure extends PostsState {
  const PostsFailure(this.message);

  final String message;
}
