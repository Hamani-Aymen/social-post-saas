import '../repositories/i_conversations_repository.dart';

class SimulateIncomingMessageUseCase {
  SimulateIncomingMessageUseCase(this._repository);

  final IConversationsRepository _repository;

  Future<void> execute({
    required String text,
    String? pageId,
    String? customerName,
  }) =>
      _repository.simulateIncomingMessage(
        text: text,
        pageId: pageId,
        customerName: customerName,
      );
}
