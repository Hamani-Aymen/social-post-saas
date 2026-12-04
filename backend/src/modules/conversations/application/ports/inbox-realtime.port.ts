/** Application port — no Socket.IO imports (ADR-013 A6). */
export const INBOX_REALTIME_PORT = Symbol('INBOX_REALTIME_PORT');

export interface InboxRealtimeInvalidationInput {
  recipientUserIds: string[];
  conversationId: string;
  messageId: string;
}

export interface InboxRealtimePort {
  publishInboxInvalidation(input: InboxRealtimeInvalidationInput): Promise<void>;
}
