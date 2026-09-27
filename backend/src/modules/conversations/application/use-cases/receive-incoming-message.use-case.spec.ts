import { ReceiveIncomingMessageUseCase } from './receive-incoming-message.use-case';
import {
  ConversationRepository,
  MessageRepository,
} from '../../domain/repositories/conversation.repository';
import { PageRepository } from '../../../integrations/domain/repositories/page.repository';
import { FacebookPort } from '../../../integrations/domain/ports/facebook.port';
import { Page } from '../../../integrations/domain/entities/page.entity';
import { Message } from '../../domain/entities/message.entity';

describe('ReceiveIncomingMessageUseCase', () => {
  let useCase: ReceiveIncomingMessageUseCase;
  let conversations: jest.Mocked<ConversationRepository>;
  let messages: jest.Mocked<MessageRepository>;
  let pages: jest.Mocked<PageRepository>;
  let facebook: jest.Mocked<FacebookPort>;
  let inboxRealtime: { publishInboxInvalidation: jest.Mock };

  const page = new Page(
    'page-uuid',
    'user-1',
    'platform-page-1',
    'Boutique',
    'page-token',
    'CONNECTED',
    new Date(),
    new Date(),
    new Date(),
  );

  beforeEach(() => {
    conversations = {
      save: jest.fn(),
      findById: jest.fn(),
      findByPageId: jest.fn(),
      findByPageAndPsid: jest.fn().mockResolvedValue(null),
      updateStatus: jest.fn(),
      markRead: jest.fn(),
      touchWithIncoming: jest.fn(),
    };
    messages = {
      save: jest.fn(),
      findByConversationId: jest.fn(),
      findByMetaMessageId: jest.fn().mockResolvedValue(null),
    };
    pages = {
      save: jest.fn(),
      findById: jest.fn(),
      findByPlatformPageId: jest.fn().mockResolvedValue(page),
      findByUserId: jest.fn(),
      findConnectedByUserId: jest.fn(),
      countConnectedByUserId: jest.fn(),
      delete: jest.fn(),
    };
    facebook = {
      listAvailablePages: jest.fn(),
      publishPost: jest.fn(),
      sendMessage: jest.fn(),
      resolveCustomerName: jest.fn().mockResolvedValue('Amina B.'),
      subscribePageMessages: jest.fn(),
    };
    inboxRealtime = {
      publishInboxInvalidation: jest.fn().mockResolvedValue(undefined),
    };
    useCase = new ReceiveIncomingMessageUseCase(
      conversations,
      messages,
      pages,
      facebook,
      inboxRealtime,
    );
  });

  it('stores a new inbound message and emits realtime to retained page.userId', async () => {
    const result = await useCase.execute({
      platformPageId: 'platform-page-1',
      customerPsid: 'psid_9',
      text: 'Bonjour',
      metaMessageId: 'mid_1',
      timestamp: new Date('2026-07-20T12:00:00Z'),
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.stored).toBe(true);
      expect(messages.save).toHaveBeenCalledTimes(1);
      expect(conversations.save).toHaveBeenCalledTimes(1);
      expect(inboxRealtime.publishInboxInvalidation).toHaveBeenCalledWith(
        expect.objectContaining({
          recipientUserIds: ['user-1'],
          conversationId: result.value.conversationId,
          messageId: result.value.messageId,
        }),
      );
    }
  });

  it('does not emit when duplicate', async () => {
    messages.findByMetaMessageId.mockResolvedValue(
      new Message('m1', 'c1', 'IN', 'Bonjour', 'mid_1', new Date(), new Date()),
    );

    const result = await useCase.execute({
      platformPageId: 'platform-page-1',
      customerPsid: 'psid_9',
      text: 'Bonjour',
      metaMessageId: 'mid_1',
      timestamp: new Date(),
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.stored).toBe(false);
      expect(result.value.reason).toBe('duplicate');
    }
    expect(messages.save).not.toHaveBeenCalled();
    expect(inboxRealtime.publishInboxInvalidation).not.toHaveBeenCalled();
  });

  it('realtime failure after save does not fail use case', async () => {
    inboxRealtime.publishInboxInvalidation.mockRejectedValue(new Error('socket down'));
    const result = await useCase.execute({
      platformPageId: 'platform-page-1',
      customerPsid: 'psid_9',
      text: 'Bonjour',
      metaMessageId: 'mid_rt',
      timestamp: new Date(),
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.stored).toBe(true);
    }
  });

  it('always runs dedupe lookup for empty metaMessageId (non-empty text)', async () => {
    const result = await useCase.execute({
      platformPageId: 'platform-page-1',
      customerPsid: 'psid_9',
      text: 'Bonjour',
      metaMessageId: '',
      timestamp: new Date('2026-07-20T12:00:00Z'),
    });

    expect(messages.findByMetaMessageId).toHaveBeenCalledWith('');
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.stored).toBe(true);
    }
    expect(messages.save).toHaveBeenCalledTimes(1);
  });

  it('ignores unknown pages', async () => {
    pages.findByPlatformPageId.mockResolvedValue(null);

    const result = await useCase.execute({
      platformPageId: 'unknown',
      customerPsid: 'psid_9',
      text: 'Hi',
      metaMessageId: 'mid_2',
      timestamp: new Date(),
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.stored).toBe(false);
      expect(result.value.reason).toBe('page_not_found');
    }
    expect(messages.save).not.toHaveBeenCalled();
  });
});
