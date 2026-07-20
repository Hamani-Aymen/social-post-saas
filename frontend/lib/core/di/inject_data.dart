import 'package:api_client/api_client.dart';
import 'package:get_it/get_it.dart';

import '../../features/auth/data/repositories/auth_repository_impl.dart';
import '../../features/auth/domain/repositories/i_auth_repository.dart';
import '../../features/posts/data/repositories/posts_repository_impl.dart';
import '../../features/posts/domain/repositories/i_posts_repository.dart';
import '../storage/token_storage.dart';

void injectData(GetIt getIt) {
  getIt.registerLazySingleton<IAuthRepository>(
    () => AuthRepositoryImpl(
      getIt<SocialPostApiClient>(),
      getIt<TokenStorage>(),
    ),
  );

  getIt.registerLazySingleton<IPostsRepository>(
    () => PostsRepositoryImpl(getIt<SocialPostApiClient>()),
  );
}
