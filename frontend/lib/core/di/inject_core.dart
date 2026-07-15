import 'package:api_client/api_client.dart';
import 'package:dio/dio.dart';
import 'package:get_it/get_it.dart';

import '../../features/auth/domain/use_cases/check_session_use_case.dart';
import '../networking/api_client.dart';
import '../storage/session_notifier.dart';
import '../storage/token_storage.dart';

void injectCore(GetIt getIt) {
  final tokenStorage = TokenStorage();
  final dio = createDio(tokenStorage);
  final apiClient = SocialPostApiClient(dio);

  getIt.registerSingleton<TokenStorage>(tokenStorage);
  getIt.registerSingleton<Dio>(dio);
  getIt.registerSingleton<SocialPostApiClient>(apiClient);
}

Future<SessionNotifier> resolveSessionNotifier(GetIt getIt) async {
  final user = await getIt<CheckSessionUseCase>().execute();
  return SessionNotifier(isAuthenticated: user != null);
}
