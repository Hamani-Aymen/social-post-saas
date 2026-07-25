import 'package:get_it/get_it.dart';

import '../../features/auth/domain/repositories/i_auth_repository.dart';
import '../../features/auth/domain/use_cases/check_session_use_case.dart';
import '../../features/auth/domain/use_cases/login_use_case.dart';
import '../../features/auth/domain/use_cases/logout_use_case.dart';
import '../../features/auth/domain/use_cases/register_use_case.dart';
import '../../features/inbox/domain/repositories/i_conversations_repository.dart';
import '../../features/inbox/domain/use_cases/get_messages_use_case.dart';
import '../../features/inbox/domain/use_cases/list_conversations_use_case.dart';
import '../../features/inbox/domain/use_cases/reply_to_conversation_use_case.dart';
import '../../features/inbox/domain/use_cases/simulate_incoming_message_use_case.dart';
import '../../features/inbox/domain/use_cases/update_conversation_use_case.dart';
import '../../features/integrations/domain/repositories/i_integrations_repository.dart';
import '../../features/integrations/domain/use_cases/connect_page_use_case.dart';
import '../../features/integrations/domain/use_cases/disconnect_page_use_case.dart';
import '../../features/integrations/domain/use_cases/get_facebook_oauth_url_use_case.dart';
import '../../features/integrations/domain/use_cases/list_available_pages_use_case.dart';
import '../../features/integrations/domain/use_cases/list_connected_pages_use_case.dart';
import '../../features/integrations/presentation/active_page_cubit.dart';
import '../../features/posts/domain/repositories/i_media_repository.dart';
import '../../features/posts/domain/repositories/i_posts_repository.dart';
import '../../features/posts/domain/use_cases/create_post_use_case.dart';
import '../../features/posts/domain/use_cases/delete_post_use_case.dart';
import '../../features/posts/domain/use_cases/get_post_use_case.dart';
import '../../features/posts/domain/use_cases/list_posts_use_case.dart';
import '../../features/posts/domain/use_cases/publish_post_use_case.dart';
import '../../features/posts/domain/use_cases/update_post_use_case.dart';
import '../../features/posts/domain/use_cases/upload_media_use_case.dart';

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
  getIt.registerLazySingleton(
      () => PublishPostUseCase(getIt<IPostsRepository>()));
  getIt.registerLazySingleton(
      () => UploadMediaUseCase(getIt<IMediaRepository>()));

  getIt.registerLazySingleton(
    () => ListAvailablePagesUseCase(getIt<IIntegrationsRepository>()),
  );
  getIt.registerLazySingleton(
    () => GetFacebookOAuthUrlUseCase(getIt<IIntegrationsRepository>()),
  );
  getIt.registerLazySingleton(
    () => ConnectPageUseCase(getIt<IIntegrationsRepository>()),
  );
  getIt.registerLazySingleton(
    () => ListConnectedPagesUseCase(getIt<IIntegrationsRepository>()),
  );
  getIt.registerLazySingleton(
    () => DisconnectPageUseCase(getIt<IIntegrationsRepository>()),
  );
  getIt.registerLazySingleton(
    () => ActivePageCubit(getIt<ListConnectedPagesUseCase>()),
  );

  getIt.registerLazySingleton(
    () => ListConversationsUseCase(getIt<IConversationsRepository>()),
  );
  getIt.registerLazySingleton(
    () => GetMessagesUseCase(getIt<IConversationsRepository>()),
  );
  getIt.registerLazySingleton(
    () => ReplyToConversationUseCase(getIt<IConversationsRepository>()),
  );
  getIt.registerLazySingleton(
    () => UpdateConversationUseCase(getIt<IConversationsRepository>()),
  );
  getIt.registerLazySingleton(
    () => SimulateIncomingMessageUseCase(getIt<IConversationsRepository>()),
  );
}
