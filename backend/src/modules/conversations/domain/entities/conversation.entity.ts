export type ConversationStatus = 'NEW' | 'OPEN' | 'ARCHIVED';

export class Conversation {
  constructor(
    public readonly id: string,
    public readonly pageId: string,
    public readonly customerPsid: string,
    public readonly customerName: string,
    public readonly lastMessageAt: Date,
    public readonly status: ConversationStatus,
    public readonly unreadCount: number,
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
  ) {}
}
