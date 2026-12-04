import 'package:get_it/get_it.dart';
import 'package:go_router/go_router.dart';

import '../../features/inbox/data/inbox_realtime_service.dart';
import '../routing/app_router.dart';
import '../settings/app_preferences_controller.dart';
import '../storage/session_notifier.dart';
import 'inject_core.dart';
import 'inject_data.dart';
import 'inject_domain.dart';

final getIt = GetIt.instance;

Future<GoRouter> setupServiceLocator() async {
  injectCore(getIt);
  injectData(getIt);
  injectDomain(getIt);

  await getIt<AppPreferencesController>().load();

  final sessionNotifier = await resolveSessionNotifier(getIt);
  getIt.registerSingleton<SessionNotifier>(sessionNotifier);
  registerOAuthDeepLinkService(getIt);
  getIt<InboxRealtimeService>().bindSession(sessionNotifier);

  final router = createAppRouter(sessionNotifier);
  getIt.registerSingleton<GoRouter>(router);

  return router;
}
