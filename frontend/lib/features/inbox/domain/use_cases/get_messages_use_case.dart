import '../entities/conversation.dart';
import '../repositories/i_conversations_repository.dart';

class GetMessagesUseCase {
  GetMessagesUseCase(this._repository);

  final IConversationsRepository _repository;

  Future<List<Message>> execute(String conversationId) =>
      _repository.getMessages(conversationId);
}
