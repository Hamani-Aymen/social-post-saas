import '../entities/conversation.dart';
import '../repositories/i_conversations_repository.dart';

class ReplyToConversationUseCase {
  ReplyToConversationUseCase(this._repository);

  final IConversationsRepository _repository;

  Future<Message> execute({
    required String conversationId,
    required String text,
  }) =>
      _repository.reply(conversationId: conversationId, text: text);
}
