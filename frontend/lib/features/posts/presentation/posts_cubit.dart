import 'package:flutter_bloc/flutter_bloc.dart';

import '../data/posts_repository.dart';

part 'posts_state.dart';

class PostsCubit extends Cubit<PostsState> {
  PostsCubit(this._repository) : super(const PostsInitial());

  final PostsRepository _repository;

  Future<void> loadPosts() async {
    emit(const PostsLoading());
    try {
      final posts = await _repository.listPosts();
      emit(PostsLoaded(posts));
    } catch (e) {
      emit(PostsFailure(e.toString()));
    }
  }
}
