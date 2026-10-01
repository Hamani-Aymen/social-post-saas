import 'package:api_client/api_client.dart';
import 'package:dio/dio.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:get_it/get_it.dart';

import '../../features/auth/domain/use_cases/check_session_use_case.dart';
import '../../features/inbox/data/inbox_realtime_client.dart';
import '../../features/inbox/data/inbox_realtime_service.dart';
import '../../features/integrations/presentation/active_page_cubit.dart';
import '../deeplink/oauth_deep_link_service.dart';
import '../networking/api_client.dart';
import '../settings/app_preferences_controller.dart';
import '../storage/session_notifier.dart';
import '../storage/token_storage.dart';

void injectCore(GetIt getIt) {
  final tokenStorage = TokenStorage();
  final dio = createDio(tokenStorage);
  final apiClient = SocialPostApiClient(dio);
  final preferences = AppPreferencesController(const FlutterSecureStorage());

  getIt.registerSingleton<TokenStorage>(tokenStorage);
  getIt.registerSingleton<AppPreferencesController>(preferences);
  getIt.registerSingleton<Dio>(dio);
  getIt.registerSingleton<SocialPostApiClient>(apiClient);

  getIt.registerLazySingleton<InboxRealtimeClient>(() => InboxRealtimeClient());
  getIt.registerLazySingleton<InboxRealtimeService>(
    () => InboxRealtimeService(getIt<TokenStorage>(), getIt<InboxRealtimeClient>()),
  );
}

void registerOAuthDeepLinkService(GetIt getIt) {
  getIt.registerLazySingleton<OAuthDeepLinkService>(
    () => OAuthDeepLinkService(
      getIt<SessionNotifier>(),
      getIt<ActivePageCubit>(),
    ),
  );
}

Future<SessionNotifier> resolveSessionNotifier(GetIt getIt) async {
  try {
    final user = await getIt<CheckSessionUseCase>().execute();
    return SessionNotifier(isAuthenticated: user != null);
  } on DioException {
    // Transient /auth/me failure: keep stored token; treat as authenticated so
    // cold launch does not wipe the session (see verification §4.4).
    final token = await getIt<TokenStorage>().readToken();
    return SessionNotifier(
      isAuthenticated: token != null && token.isNotEmpty,
    );
  }
}
