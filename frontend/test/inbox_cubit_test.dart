import 'dart:async';
import 'dart:math';

import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';
import 'package:social_post_saas/core/storage/session_notifier.dart';
import 'package:social_post_saas/core/storage/token_storage.dart';
import 'package:social_post_saas/features/inbox/data/inbox_realtime_client.dart';
import 'package:social_post_saas/features/inbox/data/inbox_realtime_service.dart';
import 'package:social_post_saas/features/inbox/domain/entities/conversation.dart';
import 'package:social_post_saas/features/inbox/domain/use_cases/list_conversations_use_case.dart';
import 'package:social_post_saas/features/inbox/presentation/inbox_cubit.dart';

class _MockListConversationsUseCase extends Mock
    implements ListConversationsUseCase {}

class _MockTokenStorage extends Mock implements TokenStorage {}

Conversation _conversation(String id) => Conversation(
      id: id,
      pageId: 'page',
      customerPsid: 'psid',
      customerName: id,
      lastMessageAt: DateTime.utc(2026),
      status: 'OPEN',
      unreadCount: 0,
    );

void main() {
  test('InboxCubit ignores stale load completion', () async {
    final listUseCase = _MockListConversationsUseCase();
    final cubit = InboxCubit(listUseCase);

    when(() => listUseCase.execute(pageId: any(named: 'pageId'))).thenAnswer(
      (_) async {
        await Future<void>.delayed(const Duration(milliseconds: 40));
        return [_conversation('slow')];
      },
    );

    final first = cubit.load(pageId: 'p1');
    when(() => listUseCase.execute(pageId: any(named: 'pageId')))
        .thenAnswer((_) async => [_conversation('fast')]);
    await cubit.load(pageId: 'p1');
    await first;

    expect(cubit.state, isA<InboxLoaded>());
    expect((cubit.state as InboxLoaded).conversations.single.id, 'fast');
    await cubit.close();
  });

  test('realtime_disabled handler enters disabled; late disconnect does not reconnect',
      () {
    final client = InboxRealtimeClient();
    var unexpected = 0;
    client.onUnexpectedDisconnect = () => unexpected++;

    // Same path as socket.on('error') → _handleServerSignal (not a synthetic bypass).
    client.debugEmitServerError({'code': 'realtime_disabled'});
    expect(client.state, InboxRealtimeConnectionState.disabled);
    expect(unexpected, 0);

    client.debugSimulateDisconnectEvent();
    expect(unexpected, 0);
    expect(client.state, InboxRealtimeConnectionState.disabled);
  });

  test('auth_failed fires unexpected once; late disconnect does not double-fire',
      () {
    final client = InboxRealtimeClient();
    var unexpected = 0;
    client.onUnexpectedDisconnect = () => unexpected++;

    client.debugEmitServerError({'code': 'auth_failed'});
    expect(client.state, InboxRealtimeConnectionState.disconnected);
    expect(unexpected, 1);

    client.debugSimulateDisconnectEvent();
    expect(unexpected, 1);
  });

  test('after connect, network drop schedules unexpected reconnect', () async {
    final client = InboxRealtimeClient()..debugSkipNetwork = true;
    var unexpected = 0;
    client.onUnexpectedDisconnect = () => unexpected++;

    await client.connect(token: 'a');
    expect(client.state, InboxRealtimeConnectionState.connected);

    client.debugSimulateDisconnectEvent();
    expect(unexpected, 1);
    expect(client.state, InboxRealtimeConnectionState.connecting);
  });

  test('suspend then connect clears suspended; drop still reconnects', () async {
    final client = InboxRealtimeClient()..debugSkipNetwork = true;
    var unexpected = 0;
    client.onUnexpectedDisconnect = () => unexpected++;

    await client.connect(token: 'a');
    client.suspendReconnect();
    expect(client.state, InboxRealtimeConnectionState.disconnected);

    await client.connect(token: 'b');
    client.debugSimulateDisconnectEvent();
    expect(unexpected, 1);
  });

  test('markReconnectExhausted leaves connecting for disconnected only', () async {
    final client = InboxRealtimeClient()..debugSkipNetwork = true;
    await client.connect(token: 'a');
    expect(client.state, InboxRealtimeConnectionState.connected);
    client.markReconnectExhausted();
    expect(client.state, InboxRealtimeConnectionState.connected);

    client.debugSimulateDisconnectEvent();
    expect(client.state, InboxRealtimeConnectionState.connecting);
    client.markReconnectExhausted();
    expect(client.state, InboxRealtimeConnectionState.disconnected);
  });

  test('logout generation blocks in-flight connect after signOut', () async {
    final storage = _MockTokenStorage();
    final client = InboxRealtimeClient()..debugSkipNetwork = true;
    final session = SessionNotifier(isAuthenticated: true);
    final service = InboxRealtimeService(storage, client);

    final gate = Completer<void>();
    when(() => storage.readToken()).thenAnswer((_) async {
      await gate.future;
      return 'stale-token';
    });

    service.bindSession(session);
    // First connect is in-flight waiting on gate.
    await Future<void>.delayed(Duration.zero);

    session.signOut();
    await Future<void>.delayed(Duration.zero);
    expect(service.sessionGeneration, greaterThan(0));

    gate.complete();
    await Future<void>.delayed(Duration.zero);

    // After logout, in-flight connect must not leave client connected.
    expect(client.state, isNot(InboxRealtimeConnectionState.connected));
    await service.dispose();
  });

  test('connect request during in-flight is retried after first completes', () async {
    final storage = _MockTokenStorage();
    final client = InboxRealtimeClient()..debugSkipNetwork = true;
    final session = SessionNotifier(isAuthenticated: true);
    final service = InboxRealtimeService(storage, client);

    final gate = Completer<void>();
    var reads = 0;
    when(() => storage.readToken()).thenAnswer((_) async {
      reads++;
      if (reads == 1) {
        await gate.future;
      }
      return 'tok-$reads';
    });

    service.bindSession(session);
    await Future<void>.delayed(Duration.zero);
    // Second request while first readToken is still gated.
    final pending = service.connectIfAuthenticatedForTest();
    await Future<void>.delayed(Duration.zero);

    gate.complete();
    await pending;
    await Future<void>.delayed(const Duration(milliseconds: 30));

    expect(reads, greaterThanOrEqualTo(2));
    expect(client.debugLastConnectToken, 'tok-2');
    await service.dispose();
  });

  test('unexpected reconnect rereads TokenStorage (token A → B)', () async {
    final storage = _MockTokenStorage();
    final client = InboxRealtimeClient()..debugSkipNetwork = true;
    final session = SessionNotifier(isAuthenticated: true);
    final service = InboxRealtimeService(storage, client)
      ..debugFixedRetryDelay = Duration.zero;

    when(() => storage.readToken()).thenAnswer((_) async => 'token-A');
    service.bindSession(session);
    await Future<void>.delayed(Duration.zero);
    expect(client.debugLastConnectToken, 'token-A');

    when(() => storage.readToken()).thenAnswer((_) async => 'token-B');
    client.onUnexpectedDisconnect?.call();
    await Future<void>.delayed(const Duration(milliseconds: 20));

    expect(client.debugLastConnectToken, 'token-B');
    await service.dispose();
  });

  test('coalesces multiple unexpected disconnects into one scheduled retry',
      () async {
    final storage = _MockTokenStorage();
    final client = InboxRealtimeClient()..debugSkipNetwork = true;
    final session = SessionNotifier(isAuthenticated: true);
    final service = InboxRealtimeService(storage, client)
      ..debugFixedRetryDelay = const Duration(milliseconds: 50);

    when(() => storage.readToken()).thenAnswer((_) async => 'tok');
    service.bindSession(session);
    await Future<void>.delayed(Duration.zero);

    client.onUnexpectedDisconnect?.call();
    expect(service.retryScheduled, isTrue);
    client.onUnexpectedDisconnect?.call();
    client.onUnexpectedDisconnect?.call();
    // Still a single pending timer (second/third coalesced).
    expect(service.retryScheduled, isTrue);

    await Future<void>.delayed(const Duration(milliseconds: 80));
    await service.dispose();
  });

  test('resumed while connected does not tear down socket', () async {
    final storage = _MockTokenStorage();
    final client = InboxRealtimeClient()..debugSkipNetwork = true;
    final session = SessionNotifier(isAuthenticated: true);
    final service = InboxRealtimeService(storage, client);

    when(() => storage.readToken()).thenAnswer((_) async => 'tok');
    service.bindSession(session);
    await Future<void>.delayed(Duration.zero);
    expect(client.state, InboxRealtimeConnectionState.connected);
    expect(client.debugLastConnectToken, 'tok');

    when(() => storage.readToken()).thenAnswer((_) async => 'tok-2');
    await service.onAppLifecycle(AppLifecycleState.resumed);
    expect(client.state, InboxRealtimeConnectionState.connected);
    expect(client.debugLastConnectToken, 'tok');

    await service.dispose();
  });

  test('inboxRealtimeReconnectDelayMs stays within ADR bounds with jitter', () {
    final random = Random(42);
    for (var attempt = 1; attempt <= 8; attempt++) {
      final ms = inboxRealtimeReconnectDelayMs(
        attempt: attempt,
        random: random,
      );
      expect(ms, inInclusiveRange(0, 5000), reason: 'attempt $attempt');
    }
    // Early attempts with zero jitter path still grow toward max.
    final noJitter = inboxRealtimeReconnectDelayMs(
      attempt: 1,
      random: Random(1),
      randomizationFactor: 0,
    );
    expect(noJitter, 1000);
    final attempt3 = inboxRealtimeReconnectDelayMs(
      attempt: 3,
      random: Random(1),
      randomizationFactor: 0,
    );
    expect(attempt3, 4000);
    final attempt4 = inboxRealtimeReconnectDelayMs(
      attempt: 4,
      random: Random(1),
      randomizationFactor: 0,
    );
    expect(attempt4, 5000);
  });
}
