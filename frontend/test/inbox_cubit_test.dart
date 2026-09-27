import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';
import 'package:social_post_saas/features/inbox/domain/entities/conversation.dart';
import 'package:social_post_saas/features/inbox/domain/use_cases/list_conversations_use_case.dart';
import 'package:social_post_saas/features/inbox/presentation/inbox_cubit.dart';

class _MockListConversationsUseCase extends Mock
    implements ListConversationsUseCase {}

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
}
