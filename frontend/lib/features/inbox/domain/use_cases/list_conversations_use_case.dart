import '../entities/conversation.dart';
import '../repositories/i_conversations_repository.dart';

class ListConversationsUseCase {
  ListConversationsUseCase(this._repository);

  final IConversationsRepository _repository;

  Future<List<Conversation>> execute({String? pageId}) =>
      _repository.listConversations(pageId: pageId);
}
