import 'package:get_it/get_it.dart';

import '../../features/auth/domain/repositories/i_auth_repository.dart';
import '../../features/auth/domain/use_cases/check_session_use_case.dart';
import '../../features/auth/domain/use_cases/login_use_case.dart';
import '../../features/auth/domain/use_cases/logout_use_case.dart';
import '../../features/auth/domain/use_cases/register_use_case.dart';
import '../../features/posts/domain/repositories/i_posts_repository.dart';
import '../../features/posts/domain/use_cases/create_post_use_case.dart';
import '../../features/posts/domain/use_cases/delete_post_use_case.dart';
import '../../features/posts/domain/use_cases/get_post_use_case.dart';
import '../../features/posts/domain/use_cases/list_posts_use_case.dart';
import '../../features/posts/domain/use_cases/update_post_use_case.dart';

void injectDomain(GetIt getIt) {
  getIt.registerLazySingleton(() => LoginUseCase(getIt<IAuthRepository>()));
  getIt.registerLazySingleton(() => RegisterUseCase(getIt<IAuthRepository>()));
  getIt.registerLazySingleton(() => LogoutUseCase(getIt<IAuthRepository>()));
  getIt.registerLazySingleton(
      () => CheckSessionUseCase(getIt<IAuthRepository>()));

  getIt
      .registerLazySingleton(() => ListPostsUseCase(getIt<IPostsRepository>()));
  getIt.registerLazySingleton(() => GetPostUseCase(getIt<IPostsRepository>()));
  getIt.registerLazySingleton(
      () => CreatePostUseCase(getIt<IPostsRepository>()));
  getIt.registerLazySingleton(
      () => UpdatePostUseCase(getIt<IPostsRepository>()));
  getIt.registerLazySingleton(
      () => DeletePostUseCase(getIt<IPostsRepository>()));
}
