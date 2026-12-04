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
} from '../../domain/repositories/conversation.repository';

export interface ListConversationsInput {
  userId: string;
  pageId?: string;
}

export interface ConversationListItem {
  id: string;
  pageId: string;
  customerPsid: string;
  customerName: string;
  lastMessageAt: Date;
  status: string;
  unreadCount: number;
}

@Injectable()
export class ListConversationsUseCase implements UseCase<
  ListConversationsInput,
  Result<ConversationListItem[]>
> {
  constructor(
    @Inject(CONVERSATION_REPOSITORY)
    private readonly conversationRepository: ConversationRepository,
    @Inject(PAGE_REPOSITORY)
    private readonly pageRepository: PageRepository,
  ) {}

  async execute(input: ListConversationsInput): Promise<Result<ConversationListItem[]>> {
    const pages = await this.pageRepository.findConnectedByUserId(input.userId);
    if (pages.length === 0) {
      return ok([]);
    }

    let pageId = input.pageId;
    if (pageId) {
      const owned = pages.find((p) => p.id === pageId);
      if (!owned) {
        return err(new Error('Page not found'));
      }
    } else {
      pageId = pages[0].id;
    }

    const conversations = await this.conversationRepository.findByPageId(pageId);
    return ok(
      conversations.map((c) => ({
        id: c.id,
        pageId: c.pageId,
        customerPsid: c.customerPsid,
        customerName: c.customerName,
        lastMessageAt: c.lastMessageAt,
        status: c.status,
        unreadCount: c.unreadCount,
      })),
    );
  }
}
