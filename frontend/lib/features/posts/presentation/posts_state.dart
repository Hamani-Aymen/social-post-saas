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

  final List<Post> posts;
}

final class PostsFailure extends PostsState {
  const PostsFailure(this.message, {this.offline = false});

  final String message;
  final bool offline;
}
