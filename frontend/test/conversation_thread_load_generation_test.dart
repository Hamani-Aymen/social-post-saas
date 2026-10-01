import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';
import 'package:social_post_saas/core/di/service_locator.dart';
import 'package:social_post_saas/core/storage/token_storage.dart';
import 'package:social_post_saas/features/inbox/data/inbox_realtime_client.dart';
import 'package:social_post_saas/features/inbox/data/inbox_realtime_service.dart';
import 'package:social_post_saas/features/inbox/domain/entities/conversation.dart';
import 'package:social_post_saas/features/inbox/domain/use_cases/get_messages_use_case.dart';
import 'package:social_post_saas/features/inbox/presentation/conversation_thread_screen.dart';
import 'package:social_post_saas/l10n/app_localizations.dart';

class _MockGetMessages extends Mock implements GetMessagesUseCase {}

class _MockTokenStorage extends Mock implements TokenStorage {}

Message _msg(String id, String text) => Message(
      id: id,
      conversationId: 'c1',
      direction: 'IN',
      text: text,
      sentAt: DateTime.utc(2026),
    );

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  late _MockGetMessages getMessages;

  setUp(() async {
    await getIt.reset();
    getMessages = _MockGetMessages();
    getIt.registerSingleton<GetMessagesUseCase>(getMessages);
    getIt.registerSingleton<InboxRealtimeService>(
      InboxRealtimeService(
        _MockTokenStorage(),
        InboxRealtimeClient()..debugSkipNetwork = true,
      ),
    );
  });

  tearDown(() async {
    await getIt.reset();
  });

  testWidgets(
    'ConversationThreadScreen ignores stale load when a newer load finishes first',
    (tester) async {
      final slowGate = Completer<void>();
      when(() => getMessages.execute('c1')).thenAnswer((_) async {
        await slowGate.future;
        return [_msg('slow', 'slow-body')];
      });

      await tester.pumpWidget(
        const MaterialApp(
          localizationsDelegates: AppLocalizations.localizationsDelegates,
          supportedLocales: AppLocalizations.supportedLocales,
          home: ConversationThreadScreen(
            conversationId: 'c1',
            customerName: 'Buyer',
          ),
        ),
      );
      await tester.pump(); // initial _load blocked on gate

      when(() => getMessages.execute('c1'))
          .thenAnswer((_) async => [_msg('fast', 'fast-body')]);

      final reload = getIt<InboxRealtimeService>().reloadOpenThread;
      expect(reload, isNotNull);
      await reload!();
      await tester.pump();

      expect(find.text('fast-body'), findsOneWidget);
      expect(find.text('slow-body'), findsNothing);

      slowGate.complete();
      await tester.pumpAndSettle();

      expect(find.text('fast-body'), findsOneWidget);
      expect(find.text('slow-body'), findsNothing);
    },
  );
}
