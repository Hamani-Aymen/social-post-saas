import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';
import 'package:social_post_saas/core/deeplink/oauth_deep_link_service.dart';
import 'package:social_post_saas/core/di/service_locator.dart';
import 'package:social_post_saas/core/storage/session_notifier.dart';
import 'package:social_post_saas/features/integrations/domain/entities/page.dart';
import 'package:social_post_saas/features/integrations/domain/use_cases/get_facebook_oauth_url_use_case.dart';
import 'package:social_post_saas/features/integrations/domain/use_cases/list_connected_pages_use_case.dart';
import 'package:social_post_saas/features/integrations/presentation/active_page_cubit.dart';
import 'package:social_post_saas/features/integrations/presentation/connect_screen.dart';
import 'package:social_post_saas/l10n/app_localizations.dart';
import 'package:social_post_saas/l10n/app_localizations_en.dart';

class _MockListConnectedPages extends Mock
    implements ListConnectedPagesUseCase {}

class _MockGetFacebookOAuthUrl extends Mock
    implements GetFacebookOAuthUrlUseCase {}

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  late SessionNotifier session;
  late ActivePageCubit pages;
  late OAuthDeepLinkService oauth;
  late _MockGetFacebookOAuthUrl getOAuthUrl;

  setUp(() async {
    await getIt.reset();
    session = SessionNotifier(isAuthenticated: true);
    final listPages = _MockListConnectedPages();
    when(() => listPages.execute()).thenAnswer((_) async => <ConnectedPage>[]);
    pages = ActivePageCubit(listPages);
    oauth = OAuthDeepLinkService(
      session,
      pages,
      getInitialLink: () async => null,
      uriLinkStream: const Stream<Uri>.empty(),
    );
    oauth.onAuthState(loading: false, authenticated: true);
    await oauth.start();
    await oauth.enqueueOrHandleForTest(
      'dellali://oauth/callback?status=error&reason=denied',
    );
    expect(oauth.lastErrorReason, 'denied');

    getOAuthUrl = _MockGetFacebookOAuthUrl();
    when(() => getOAuthUrl.execute())
        .thenAnswer((_) async => 'https://facebook.example/oauth');

    getIt.registerSingleton<OAuthDeepLinkService>(oauth);
    getIt.registerSingleton<GetFacebookOAuthUrlUseCase>(getOAuthUrl);
  });

  tearDown(() async {
    await getIt.reset();
  });

  testWidgets('SPS-50-02 reconnect CTA visible and invokes OAuth URL fetch',
      (tester) async {
    await tester.pumpWidget(
      MaterialApp(
        locale: const Locale('en'),
        localizationsDelegates: AppLocalizations.localizationsDelegates,
        supportedLocales: AppLocalizations.supportedLocales,
        home: BlocProvider.value(
          value: pages,
          child: const Scaffold(body: ConnectScreen()),
        ),
      ),
    );
    await tester.pumpAndSettle();

    final l10n = AppLocalizationsEn();
    expect(find.text(l10n.oauthReconnectCta), findsOneWidget);

    await tester.tap(find.text(l10n.oauthReconnectCta));
    await tester.pump();
    verify(() => getOAuthUrl.execute()).called(1);
  });
}
