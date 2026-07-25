import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { UseCase } from 'common/interfaces/use-case.interface';
import { Result, err, ok } from 'common/types/result';
import { FACEBOOK_PORT, FacebookPort } from '../../../integrations/domain/ports/facebook.port';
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

export interface ReplyToConversationInput {
  userId: string;
  conversationId: string;
  text: string;
}

export interface ReplyToConversationOutput {
  id: string;
  conversationId: string;
  direction: string;
  text: string;
  metaMessageId: string | null;
  sentAt: Date;
}

@Injectable()
export class ReplyToConversationUseCase implements UseCase<
  ReplyToConversationInput,
  Result<ReplyToConversationOutput>
> {
  constructor(
    @Inject(CONVERSATION_REPOSITORY)
    private readonly conversationRepository: ConversationRepository,
    @Inject(MESSAGE_REPOSITORY)
    private readonly messageRepository: MessageRepository,
    @Inject(PAGE_REPOSITORY)
    private readonly pageRepository: PageRepository,
    @Inject(FACEBOOK_PORT)
    private readonly facebook: FacebookPort,
  ) {}

  async execute(input: ReplyToConversationInput): Promise<Result<ReplyToConversationOutput>> {
    if (!input.text?.trim()) {
      return err(new Error('Message text is required'));
    }

    const conversation = await this.conversationRepository.findById(input.conversationId);
    if (!conversation) {
      return err(new Error('Conversation not found'));
    }
    if (conversation.status === 'ARCHIVED') {
      return err(new Error('Cannot reply to an archived conversation'));
    }

    const page = await this.pageRepository.findById(conversation.pageId);
    if (!page || page.userId !== input.userId) {
      return err(new Error('Conversation not found'));
    }

    const sendResult = await this.facebook.sendMessage({
      pageAccessToken: page.accessToken,
      customerPsid: conversation.customerPsid,
      text: input.text.trim(),
    });

    const now = new Date();
    const message = new Message(
      randomUUID(),
      conversation.id,
      'OUT',
      input.text.trim(),
      sendResult.metaMessageId,
      now,
      now,
    );
    await this.messageRepository.save(message);

    await this.conversationRepository.save(
      new Conversation(
        conversation.id,
        conversation.pageId,
        conversation.customerPsid,
        conversation.customerName,
        now,
        'OPEN',
        0,
        conversation.createdAt,
        now,
      ),
    );

    return ok({
      id: message.id,
      conversationId: message.conversationId,
      direction: message.direction,
      text: message.text,
      metaMessageId: message.metaMessageId,
      sentAt: message.sentAt,
    });
  }
}
