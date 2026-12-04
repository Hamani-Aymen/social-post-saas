class Conversation {
  const Conversation({
    required this.id,
    required this.pageId,
    required this.customerPsid,
    required this.customerName,
    required this.lastMessageAt,
    required this.status,
    required this.unreadCount,
  });

  final String id;
  final String pageId;
  final String customerPsid;
  final String customerName;
  final DateTime lastMessageAt;
  final String status;
  final int unreadCount;
}

class Message {
  const Message({
    required this.id,
    required this.conversationId,
    required this.direction,
    required this.text,
    this.metaMessageId,
    required this.sentAt,
  });

  final String id;
  final String conversationId;
  final String direction;
  final String text;
  final String? metaMessageId;
  final DateTime sentAt;
}
