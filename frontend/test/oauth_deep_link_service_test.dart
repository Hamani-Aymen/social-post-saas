import 'dart:async';

import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';

import 'package:social_post_saas/core/deeplink/oauth_deep_link_service.dart';
import 'package:social_post_saas/core/storage/session_notifier.dart';
import 'package:social_post_saas/features/integrations/domain/entities/page.dart';
import 'package:social_post_saas/features/integrations/domain/use_cases/list_connected_pages_use_case.dart';
import 'package:social_post_saas/features/integrations/presentation/active_page_cubit.dart';

class _MockListConnectedPages extends Mock
    implements ListConnectedPagesUseCase {}

void main() {
  late SessionNotifier session;
  late _MockListConnectedPages listPages;
  late ActivePageCubit pages;
  late StreamController<Uri> warmLinks;

  OAuthDeepLinkService buildService({
    Future<Uri?> Function()? initial,
  }) {
    return OAuthDeepLinkService(
      session,
      pages,
      getInitialLink: initial ?? () async => null,
      uriLinkStream: warmLinks.stream,
    );
  }

  setUp(() {
    session = SessionNotifier(isAuthenticated: false);
    listPages = _MockListConnectedPages();
    when(() => listPages.execute()).thenAnswer((_) async => <ConnectedPage>[]);
    pages = ActivePageCubit(listPages);
    warmLinks = StreamController<Uri>.broadcast();
  });

  tearDown(() async {
    await warmLinks.close();
  });

  test('AUTH_LOADING defers initial URI until auth known + not loading', () async {
    final initial = Uri.parse('dellali://oauth/callback?status=success');
    final service = buildService(initial: () async => initial);

    await service.start();
    expect(service.queuedUri, initial.toString());
    expect(service.refetchCount, 0);
    expect(service.sessionRequiredAfterDiscard, isFalse);

    session.authenticate();
    service.onAuthState(loading: false, authenticated: true);
    await Future<void>.delayed(Duration.zero);

    expect(service.queuedUri, isNull);
    expect(service.refetchCount, 1);
    expect(service.sessionRequiredAfterDiscard, isFalse);
  });

  test('UNAUTHENTICATED discards with session-required flag', () async {
    final service = buildService();
    service.onAuthState(loading: false, authenticated: false);
    await service.start();
    await service.enqueueOrHandleForTest(
      'dellali://oauth/callback?status=success',
    );

    expect(service.sessionRequiredAfterDiscard, isTrue);
    expect(service.refetchCount, 0);
  });

  test(
    'duplicate callbacks while refresh in-flight queue one follow-up refetch',
    () async {
      session.authenticate();
      final gate = Completer<void>();
      when(() => listPages.execute()).thenAnswer((_) async {
        await gate.future;
        return <ConnectedPage>[];
      });

      final service = buildService();
      service.onAuthState(loading: false, authenticated: true);
      await service.start();

      const uri = 'dellali://oauth/callback?status=error&reason=denied';
      final first = service.enqueueOrHandleForTest(uri);
      // Let first enter _refetchConnectionStateOnce and block on refresh.
      await Future<void>.delayed(Duration.zero);
      expect(service.refetchInFlight, isTrue);
      expect(service.refetchCount, 0);

      final second = service.enqueueOrHandleForTest(uri);
      await Future<void>.delayed(Duration.zero);
      expect(service.refetchInFlight, isTrue);
      expect(service.refetchCount, 0);

      gate.complete();
      await Future.wait([first, second]);
      // Allow pending follow-up (ignoreThrottle) to finish.
      await Future<void>.delayed(Duration.zero);

      expect(service.lastErrorReason, 'denied');
      expect(service.refetchCount, 2);
      expect(service.refetchInFlight, isFalse);
      verify(() => listPages.execute()).called(2);
    },
  );

  test(
    'after in-flight refetch completes, a later callback may refetch again',
    () async {
      session.authenticate();
      final service = buildService();
      service.onAuthState(loading: false, authenticated: true);
      await service.start();

      await service.enqueueOrHandleForTest(
        'dellali://oauth/callback?status=success',
      );
      expect(service.refetchCount, 1);

      // Past the 400ms debounce so a legitimate follow-up is not throttled.
      await Future<void>.delayed(const Duration(milliseconds: 450));
      await service.enqueueOrHandleForTest(
        'dellali://oauth/callback?status=success',
      );
      expect(service.refetchCount, 2);
    },
  );

  test('warm stream uses same handler after auth gate', () async {
    session.authenticate();
    final service = buildService();
    service.onAuthState(loading: false, authenticated: true);
    await service.start();

    warmLinks.add(Uri.parse('dellali://oauth/callback?status=success'));
    await Future<void>.delayed(Duration.zero);

    expect(service.refetchCount, 1);
  });
}
