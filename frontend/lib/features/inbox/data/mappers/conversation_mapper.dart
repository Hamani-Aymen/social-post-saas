import 'package:api_client/api_client.dart';

import '../../domain/entities/conversation.dart';

class ConversationMapper {
  static Conversation fromDto(ConversationDto dto) {
    return Conversation(
      id: dto.id,
      pageId: dto.pageId,
      customerPsid: dto.customerPsid,
      customerName: dto.customerName,
      lastMessageAt: DateTime.parse(dto.lastMessageAt),
      status: dto.status,
      unreadCount: dto.unreadCount,
    );
  }

  static Message messageFromDto(MessageDto dto) {
    return Message(
      id: dto.id,
      conversationId: dto.conversationId,
      direction: dto.direction,
      text: dto.text,
      metaMessageId: dto.metaMessageId,
      sentAt: DateTime.parse(dto.sentAt),
    );
  }
}
