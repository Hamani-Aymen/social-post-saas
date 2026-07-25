import 'package:api_client/api_client.dart';

import '../../domain/entities/conversation.dart';
import '../../domain/repositories/i_conversations_repository.dart';
import '../mappers/conversation_mapper.dart';

class ConversationsRepositoryImpl implements IConversationsRepository {
  ConversationsRepositoryImpl(this._client);

  final SocialPostApiClient _client;

  @override
  Future<List<Conversation>> listConversations({String? pageId}) async {
    final dtos =
        await _client.conversations.listConversations(pageId: pageId);
    return dtos.map(ConversationMapper.fromDto).toList();
  }

  @override
  Future<List<Message>> getMessages(String conversationId) async {
    final dtos = await _client.conversations.getMessages(conversationId);
    return dtos.map(ConversationMapper.messageFromDto).toList();
  }

  @override
  Future<Message> reply({
    required String conversationId,
    required String text,
  }) async {
    final dto = await _client.conversations.reply(
      conversationId: conversationId,
      text: text,
    );
    return ConversationMapper.messageFromDto(dto);
  }

  @override
  Future<void> updateConversation({
    required String conversationId,
    String? status,
    bool? markRead,
  }) async {
    await _client.conversations.updateConversation(
      conversationId: conversationId,
      status: status,
      markRead: markRead,
    );
  }

  @override
  Future<void> simulateIncomingMessage({
    required String text,
    String? pageId,
    String? customerName,
  }) async {
    await _client.conversations.simulateIncomingMessage(
      text: text,
      pageId: pageId,
      customerName: customerName,
    );
  }
}
