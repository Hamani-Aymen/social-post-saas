import 'package:dio/dio.dart';
import 'package:flutter_bloc/flutter_bloc.dart';

import '../../../core/networking/api_client.dart';
import '../domain/entities/post.dart';
import '../domain/use_cases/list_posts_use_case.dart';

part 'posts_state.dart';

class PostsCubit extends Cubit<PostsState> {
  PostsCubit(this._listPostsUseCase) : super(const PostsInitial());

  final ListPostsUseCase _listPostsUseCase;

  Future<void> loadPosts() async {
    emit(const PostsLoading());
    try {
      final posts = await _listPostsUseCase.execute();
      emit(PostsLoaded(posts));
    } on DioException catch (e) {
      emit(PostsFailure(messageFromDioError(e), offline: isOfflineDioError(e)));
    } catch (e) {
      emit(PostsFailure(e.toString()));
    }
  }
}
