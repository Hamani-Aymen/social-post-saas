import { Injectable } from '@nestjs/common';
import {
  ConversationStatus as PrismaConversationStatus,
  MessageDirection as PrismaMessageDirection,
} from '@prisma/client';
import { PrismaService } from 'database/prisma.service';
import { Conversation, ConversationStatus } from '../domain/entities/conversation.entity';
import { Message, MessageDirection } from '../domain/entities/message.entity';
import {
  ConversationRepository,
  MessageRepository,
} from '../domain/repositories/conversation.repository';

@Injectable()
export class PrismaConversationRepository implements ConversationRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(conversation: Conversation): Promise<void> {
    await this.prisma.conversation.upsert({
      where: { id: conversation.id },
      create: {
        id: conversation.id,
        pageId: conversation.pageId,
        customerPsid: conversation.customerPsid,
        customerName: conversation.customerName,
        lastMessageAt: conversation.lastMessageAt,
        status: conversation.status as PrismaConversationStatus,
        unreadCount: conversation.unreadCount,
        createdAt: conversation.createdAt,
        updatedAt: conversation.updatedAt,
      },
      update: {
        customerName: conversation.customerName,
        lastMessageAt: conversation.lastMessageAt,
        status: conversation.status as PrismaConversationStatus,
        unreadCount: conversation.unreadCount,
        updatedAt: new Date(),
      },
    });
  }

  async findById(id: string): Promise<Conversation | null> {
    const record = await this.prisma.conversation.findUnique({ where: { id } });
    if (!record) return null;
    return this.toEntity(record);
  }

  async findByPageId(pageId: string): Promise<Conversation[]> {
    const records = await this.prisma.conversation.findMany({
      where: { pageId },
      orderBy: { lastMessageAt: 'desc' },
    });
    return records.map((r) => this.toEntity(r));
  }

  async findByPageAndPsid(pageId: string, customerPsid: string): Promise<Conversation | null> {
    const record = await this.prisma.conversation.findUnique({
      where: { pageId_customerPsid: { pageId, customerPsid } },
    });
    if (!record) return null;
    return this.toEntity(record);
  }

  async updateStatus(id: string, status: ConversationStatus): Promise<void> {
    await this.prisma.conversation.update({
      where: { id },
      data: { status: status as PrismaConversationStatus, updatedAt: new Date() },
    });
  }

  async markRead(id: string): Promise<void> {
    // Clear unread only — do not force status OPEN (opening must not un-archive).
    await this.prisma.conversation.update({
      where: { id },
      data: { unreadCount: 0, updatedAt: new Date() },
    });
  }

  async touchWithIncoming(
    id: string,
    lastMessageAt: Date,
    status: ConversationStatus,
  ): Promise<void> {
    await this.prisma.conversation.update({
      where: { id },
      data: {
        lastMessageAt,
        status: status as PrismaConversationStatus,
        unreadCount: { increment: 1 },
        updatedAt: new Date(),
      },
    });
  }

  private toEntity(record: {
    id: string;
    pageId: string;
    customerPsid: string;
    customerName: string;
    lastMessageAt: Date;
    status: string;
    unreadCount: number;
    createdAt: Date;
    updatedAt: Date;
  }): Conversation {
    return new Conversation(
      record.id,
      record.pageId,
      record.customerPsid,
      record.customerName,
      record.lastMessageAt,
      record.status as ConversationStatus,
      record.unreadCount,
      record.createdAt,
      record.updatedAt,
    );
  }
}

@Injectable()
export class PrismaMessageRepository implements MessageRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(message: Message): Promise<void> {
    await this.prisma.message.create({
      data: {
        id: message.id,
        conversationId: message.conversationId,
        direction: message.direction as PrismaMessageDirection,
        text: message.text,
        metaMessageId: message.metaMessageId,
        sentAt: message.sentAt,
        createdAt: message.createdAt,
      },
    });
  }

  async findByConversationId(conversationId: string): Promise<Message[]> {
    const records = await this.prisma.message.findMany({
      where: { conversationId },
      orderBy: { sentAt: 'asc' },
    });
    return records.map((r) => this.toEntity(r));
  }

  async findByMetaMessageId(metaMessageId: string): Promise<Message | null> {
    const record = await this.prisma.message.findUnique({
      where: { metaMessageId },
    });
    if (!record) return null;
    return this.toEntity(record);
  }

  private toEntity(r: {
    id: string;
    conversationId: string;
    direction: string;
    text: string;
    metaMessageId: string | null;
    sentAt: Date;
    createdAt: Date;
  }): Message {
    return new Message(
      r.id,
      r.conversationId,
      r.direction as MessageDirection,
      r.text,
      r.metaMessageId,
      r.sentAt,
      r.createdAt,
    );
  }
}
