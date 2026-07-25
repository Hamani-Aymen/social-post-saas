export type MessageDirection = 'IN' | 'OUT';

export class Message {
  constructor(
    public readonly id: string,
    public readonly conversationId: string,
    public readonly direction: MessageDirection,
    public readonly text: string,
    public readonly metaMessageId: string | null,
    public readonly sentAt: Date,
    public readonly createdAt: Date,
  ) {}
}
