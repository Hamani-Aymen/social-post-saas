import { Conversation, ConversationStatus } from '../entities/conversation.entity';
import { Message } from '../entities/message.entity';

export interface ConversationRepository {
  save(conversation: Conversation): Promise<void>;
  findById(id: string): Promise<Conversation | null>;
  findByPageId(pageId: string): Promise<Conversation[]>;
  findByPageAndPsid(pageId: string, customerPsid: string): Promise<Conversation | null>;
  updateStatus(id: string, status: ConversationStatus): Promise<void>;
  markRead(id: string): Promise<void>;
  touchWithIncoming(id: string, lastMessageAt: Date, status: ConversationStatus): Promise<void>;
}

export const CONVERSATION_REPOSITORY = Symbol('ConversationRepository');

export interface MessageRepository {
  save(message: Message): Promise<void>;
  findByConversationId(conversationId: string): Promise<Message[]>;
  findByMetaMessageId(metaMessageId: string): Promise<Message | null>;
}

export const MESSAGE_REPOSITORY = Symbol('MessageRepository');
