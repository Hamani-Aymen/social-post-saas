import { Inject, Injectable, Logger } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { UseCase } from 'common/interfaces/use-case.interface';
import { Result, ok } from 'common/types/result';
import {
  PAGE_REPOSITORY,
  PageRepository,
} from '../../../integrations/domain/repositories/page.repository';
import { FACEBOOK_PORT, FacebookPort } from '../../../integrations/domain/ports/facebook.port';
import { Conversation } from '../../domain/entities/conversation.entity';
import { Message } from '../../domain/entities/message.entity';
import {
  CONVERSATION_REPOSITORY,
  ConversationRepository,
  MESSAGE_REPOSITORY,
  MessageRepository,
} from '../../domain/repositories/conversation.repository';
import { INBOX_REALTIME_PORT, InboxRealtimePort } from '../ports/inbox-realtime.port';

export interface ReceiveIncomingMessageInput {
  platformPageId: string;
  customerPsid: string;
  text: string;
  metaMessageId: string;
  timestamp: Date;
}

export interface ReceiveIncomingMessageOutput {
  /** true when stored; false when ignored (unknown page / duplicate / empty). */
  stored: boolean;
  conversationId?: string;
  messageId?: string;
  reason?: 'page_not_found' | 'duplicate' | 'empty_text';
}

/**
 * Persist a real Messenger inbound message (webhook path).
 * Always returns ok — Meta retries on non-2xx; callers should still HTTP 200.
 * Realtime emit (ADR-013): only after messageRepository.save when stored===true;
 * recipient = retained page.userId (D-R1 — no second Page lookup).
 */
@Injectable()
export class ReceiveIncomingMessageUseCase implements UseCase<
  ReceiveIncomingMessageInput,
  Result<ReceiveIncomingMessageOutput>
> {
  private readonly logger = new Logger(ReceiveIncomingMessageUseCase.name);

  constructor(
    @Inject(CONVERSATION_REPOSITORY)
    private readonly conversationRepository: ConversationRepository,
    @Inject(MESSAGE_REPOSITORY)
    private readonly messageRepository: MessageRepository,
    @Inject(PAGE_REPOSITORY)
    private readonly pageRepository: PageRepository,
    @Inject(FACEBOOK_PORT)
    private readonly facebook: FacebookPort,
    @Inject(INBOX_REALTIME_PORT)
    private readonly inboxRealtime: InboxRealtimePort,
  ) {}

  async execute(input: ReceiveIncomingMessageInput): Promise<Result<ReceiveIncomingMessageOutput>> {
    const text = input.text?.trim() ?? '';
    if (!text) {
      return ok({ stored: false, reason: 'empty_text' });
    }

    const existing = await this.messageRepository.findByMetaMessageId(input.metaMessageId);
    if (existing) {
      return ok({
        stored: false,
        reason: 'duplicate',
        conversationId: existing.conversationId,
        messageId: existing.id,
      });
    }

    const page = await this.pageRepository.findByPlatformPageId(input.platformPageId);
    if (!page) {
      this.logger.warn(`Incoming message for unknown page ${input.platformPageId} — ignored`);
      return ok({ stored: false, reason: 'page_not_found' });
    }

    // Retain for emit — do not re-query Page (D-R1 / ADR-013 A5).
    const recipientUserId = page.userId;

    const customerName = await this.facebook.resolveCustomerName(
      page.accessToken,
      input.customerPsid,
    );
    const sentAt = input.timestamp;

    let conversation = await this.conversationRepository.findByPageAndPsid(
      page.id,
      input.customerPsid,
    );

    if (!conversation) {
      conversation = new Conversation(
        randomUUID(),
        page.id,
        input.customerPsid,
        customerName,
        sentAt,
        'NEW',
        1,
        sentAt,
        sentAt,
      );
      await this.conversationRepository.save(conversation);
    } else {
      await this.conversationRepository.touchWithIncoming(conversation.id, sentAt, 'NEW');
    }

    const message = new Message(
      randomUUID(),
      conversation.id,
      'IN',
      text,
      input.metaMessageId,
      sentAt,
      sentAt,
    );
    await this.messageRepository.save(message);

    try {
      await this.inboxRealtime.publishInboxInvalidation({
        recipientUserIds: [recipientUserId],
        conversationId: conversation.id,
        messageId: message.id,
      });
    } catch (e) {
      this.logger.warn(
        `inbox realtime non-fatal conversationId=${conversation.id}: ${
          e instanceof Error ? e.message : 'unknown'
        }`,
      );
    }

    return ok({
      stored: true,
      conversationId: conversation.id,
      messageId: message.id,
    });
  }
}
