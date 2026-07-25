import '../repositories/i_conversations_repository.dart';

class UpdateConversationUseCase {
  UpdateConversationUseCase(this._repository);

  final IConversationsRepository _repository;

  Future<void> execute({
    required String conversationId,
    String? status,
    bool? markRead,
  }) =>
      _repository.updateConversation(
        conversationId: conversationId,
        status: status,
        markRead: markRead,
      );
}
