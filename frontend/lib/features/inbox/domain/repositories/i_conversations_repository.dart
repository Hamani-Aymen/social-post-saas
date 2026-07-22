import '../entities/conversation.dart';

abstract class IConversationsRepository {
  Future<List<Conversation>> listConversations({String? pageId});

  Future<List<Message>> getMessages(String conversationId);

  Future<Message> reply({
    required String conversationId,
    required String text,
  });

  Future<void> updateConversation({
    required String conversationId,
    String? status,
    bool? markRead,
  });

  Future<void> simulateIncomingMessage({
    required String text,
    String? pageId,
    String? customerName,
  });
}
