import { Inject, Injectable } from '@nestjs/common';
import { UseCase } from 'common/interfaces/use-case.interface';
import { Result, err, ok } from 'common/types/result';
import {
  PAGE_REPOSITORY,
  PageRepository,
} from '../../../integrations/domain/repositories/page.repository';
import {
  CONVERSATION_REPOSITORY,
  ConversationRepository,
  MESSAGE_REPOSITORY,
  MessageRepository,
} from '../../domain/repositories/conversation.repository';

export interface GetMessagesInput {
  userId: string;
  conversationId: string;
}

export interface MessageItem {
  id: string;
  conversationId: string;
  direction: string;
  text: string;
  metaMessageId: string | null;
  sentAt: Date;
}

@Injectable()
export class GetMessagesUseCase implements UseCase<GetMessagesInput, Result<MessageItem[]>> {
  constructor(
    @Inject(CONVERSATION_REPOSITORY)
    private readonly conversationRepository: ConversationRepository,
    @Inject(MESSAGE_REPOSITORY)
    private readonly messageRepository: MessageRepository,
    @Inject(PAGE_REPOSITORY)
    private readonly pageRepository: PageRepository,
  ) {}

  async execute(input: GetMessagesInput): Promise<Result<MessageItem[]>> {
    const conversation = await this.conversationRepository.findById(input.conversationId);
    if (!conversation) {
      return err(new Error('Conversation not found'));
    }

    const page = await this.pageRepository.findById(conversation.pageId);
    if (!page || page.userId !== input.userId) {
      return err(new Error('Conversation not found'));
    }

    // markRead before message fetch: reduces unread even if the client pops early
    // during the subsequent find (reduces Architecture A list race). Trade-off:
    // if find fails after markRead, UI may error while server already cleared unread.
    await this.conversationRepository.markRead(conversation.id);

    const messages = await this.messageRepository.findByConversationId(conversation.id);
    return ok(
      messages.map((m) => ({
        id: m.id,
        conversationId: m.conversationId,
        direction: m.direction,
        text: m.text,
        metaMessageId: m.metaMessageId,
        sentAt: m.sentAt,
      })),
    );
  }
}
