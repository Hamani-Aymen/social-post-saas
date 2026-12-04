import 'package:api_client/api_client.dart';
import 'package:get_it/get_it.dart';

import '../../features/auth/data/repositories/auth_repository_impl.dart';
import '../../features/auth/domain/repositories/i_auth_repository.dart';
import '../../features/inbox/data/repositories/conversations_repository_impl.dart';
import '../../features/inbox/domain/repositories/i_conversations_repository.dart';
import '../../features/integrations/data/repositories/integrations_repository_impl.dart';
import '../../features/integrations/domain/repositories/i_integrations_repository.dart';
import '../../features/posts/data/repositories/media_repository_impl.dart';
import '../../features/posts/data/repositories/posts_repository_impl.dart';
import '../../features/posts/domain/repositories/i_media_repository.dart';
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

  getIt.registerLazySingleton<IMediaRepository>(
    () => MediaRepositoryImpl(getIt<SocialPostApiClient>()),
  );

  getIt.registerLazySingleton<IIntegrationsRepository>(
    () => IntegrationsRepositoryImpl(getIt<SocialPostApiClient>()),
  );

  getIt.registerLazySingleton<IConversationsRepository>(
    () => ConversationsRepositoryImpl(getIt<SocialPostApiClient>()),
  );
}
