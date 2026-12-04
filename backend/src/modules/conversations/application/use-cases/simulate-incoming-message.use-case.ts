import { Inject, Injectable, Logger } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { UseCase } from 'common/interfaces/use-case.interface';
import { Result, err, ok } from 'common/types/result';
import {
  PAGE_REPOSITORY,
  PageRepository,
} from '../../../integrations/domain/repositories/page.repository';
import { Conversation } from '../../domain/entities/conversation.entity';
import { Message } from '../../domain/entities/message.entity';
import {
  CONVERSATION_REPOSITORY,
  ConversationRepository,
  MESSAGE_REPOSITORY,
  MessageRepository,
} from '../../domain/repositories/conversation.repository';
import { INBOX_REALTIME_PORT, InboxRealtimePort } from '../ports/inbox-realtime.port';

export interface SimulateIncomingMessageInput {
  userId: string;
  pageId?: string;
  customerName?: string;
  text: string;
}

export interface SimulateIncomingMessageOutput {
  conversationId: string;
  messageId: string;
}

/**
 * Dev-only use case: creates/updates a conversation with an inbound message
 * so the inbox loop is demoable without Meta webhooks.
 * Emits inbox invalidation after save (same contract as webhook receive).
 */
@Injectable()
export class SimulateIncomingMessageUseCase implements UseCase<
  SimulateIncomingMessageInput,
  Result<SimulateIncomingMessageOutput>
> {
  private readonly logger = new Logger(SimulateIncomingMessageUseCase.name);

  constructor(
    @Inject(CONVERSATION_REPOSITORY)
    private readonly conversationRepository: ConversationRepository,
    @Inject(MESSAGE_REPOSITORY)
    private readonly messageRepository: MessageRepository,
    @Inject(PAGE_REPOSITORY)
    private readonly pageRepository: PageRepository,
    @Inject(INBOX_REALTIME_PORT)
    private readonly inboxRealtime: InboxRealtimePort,
  ) {}

  async execute(
    input: SimulateIncomingMessageInput,
  ): Promise<Result<SimulateIncomingMessageOutput>> {
    if (!input.text?.trim()) {
      return err(new Error('Message text is required'));
    }

    const pages = await this.pageRepository.findConnectedByUserId(input.userId);
    if (pages.length === 0) {
      return err(new Error('Connect a Facebook Page before simulating messages'));
    }

    let page = pages[0];
    if (input.pageId) {
      const match = pages.find((p) => p.id === input.pageId);
      if (!match) {
        return err(new Error('Page not found'));
      }
      page = match;
    }

    const recipientUserId = page.userId;

    const customerPsid = 'fake_psid_demo_customer';
    const customerName = input.customerName?.trim() || 'Demo Customer';
    const now = new Date();

    let conversation = await this.conversationRepository.findByPageAndPsid(page.id, customerPsid);

    if (!conversation) {
      conversation = new Conversation(
        randomUUID(),
        page.id,
        customerPsid,
        customerName,
        now,
        'NEW',
        1,
        now,
        now,
      );
      await this.conversationRepository.save(conversation);
    } else {
      await this.conversationRepository.touchWithIncoming(conversation.id, now, 'NEW');
    }

    const message = new Message(
      randomUUID(),
      conversation.id,
      'IN',
      input.text.trim(),
      `fake_in_${randomUUID().slice(0, 8)}`,
      now,
      now,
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
        `inbox realtime non-fatal (simulate) conversationId=${conversation.id}: ${
          e instanceof Error ? e.message : 'unknown'
        }`,
      );
    }

    return ok({
      conversationId: conversation.id,
      messageId: message.id,
    });
  }
}
