import { Inject, Injectable } from '@nestjs/common';
import { UseCase } from 'common/interfaces/use-case.interface';
import { Result, err, ok } from 'common/types/result';
import {
  PAGE_REPOSITORY,
  PageRepository,
} from '../../../integrations/domain/repositories/page.repository';
import { ConversationStatus } from '../../domain/entities/conversation.entity';
import {
  CONVERSATION_REPOSITORY,
  ConversationRepository,
} from '../../domain/repositories/conversation.repository';

export interface UpdateConversationInput {
  userId: string;
  conversationId: string;
  status?: ConversationStatus;
  markRead?: boolean;
}

@Injectable()
export class UpdateConversationUseCase implements UseCase<
  UpdateConversationInput,
  Result<{ success: true }>
> {
  constructor(
    @Inject(CONVERSATION_REPOSITORY)
    private readonly conversationRepository: ConversationRepository,
    @Inject(PAGE_REPOSITORY)
    private readonly pageRepository: PageRepository,
  ) {}

  async execute(input: UpdateConversationInput): Promise<Result<{ success: true }>> {
    const conversation = await this.conversationRepository.findById(input.conversationId);
    if (!conversation) {
      return err(new Error('Conversation not found'));
    }

    const page = await this.pageRepository.findById(conversation.pageId);
    if (!page || page.userId !== input.userId) {
      return err(new Error('Conversation not found'));
    }

    // ARCHIVED + markRead in one request is rejected (conflicting intents).
    // markRead alone clears unreadCount only — it does not change status.
    if (input.status === 'ARCHIVED' && input.markRead) {
      return err(new Error('Cannot archive and mark read in the same request'));
    }

    if (input.status) {
      const allowed: ConversationStatus[] = ['NEW', 'OPEN', 'ARCHIVED'];
      if (!allowed.includes(input.status)) {
        return err(new Error('Invalid conversation status'));
      }
      await this.conversationRepository.updateStatus(conversation.id, input.status);
    }

    if (input.markRead) {
      await this.conversationRepository.markRead(conversation.id);
    }

    return ok({ success: true as const });
  }
}
