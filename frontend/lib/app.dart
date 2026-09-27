import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:go_router/go_router.dart';
import 'package:social_post_saas/l10n/app_localizations.dart';

import 'core/deeplink/oauth_deep_link_service.dart';
import 'core/di/service_locator.dart';
import 'core/settings/app_preferences_controller.dart';
import 'core/theme/app_theme.dart';

class SocialPostApp extends StatelessWidget {
  const SocialPostApp({
    super.key,
    required this.router,
    required this.preferences,
  });

  final GoRouter router;
  final AppPreferencesController preferences;

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: preferences,
      builder: (context, _) {
        return MaterialApp.router(
          onGenerateTitle: (context) => AppLocalizations.of(context).appName,
          debugShowCheckedModeBanner: false,
          theme: AppTheme.light,
          darkTheme: AppTheme.dark,
          themeMode: preferences.themeMode,
          locale: preferences.locale,
          supportedLocales: AppLocalizations.supportedLocales,
          localizationsDelegates: const [
            AppLocalizations.delegate,
            GlobalMaterialLocalizations.delegate,
            GlobalWidgetsLocalizations.delegate,
            GlobalCupertinoLocalizations.delegate,
          ],
          routerConfig: router,
        );
      },
    );
  }
}

Future<void> bootstrapApp() async {
  final router = await setupServiceLocator();
  final preferences = getIt<AppPreferencesController>();
  await getIt<OAuthDeepLinkService>().start();
  runApp(SocialPostApp(router: router, preferences: preferences));
}
