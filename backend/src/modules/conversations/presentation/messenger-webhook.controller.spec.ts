import { ForbiddenException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MessengerWebhookController } from './messenger-webhook.controller';
import { ReceiveIncomingMessageUseCase } from '../application/use-cases/receive-incoming-message.use-case';

describe('MessengerWebhookController.verify', () => {
  const receiveIncoming = {
    execute: jest.fn(),
  } as unknown as ReceiveIncomingMessageUseCase;

  let controller: MessengerWebhookController;

  beforeEach(() => {
    const config = {
      get: jest.fn((key: string) => {
        if (key === 'MESSENGER_VERIFY_TOKEN') {
          return 'test-verify-token';
        }
        return undefined;
      }),
    } as unknown as ConfigService;
    controller = new MessengerWebhookController(receiveIncoming, config);
  });

  it('returns the challenge when mode and verify_token match', () => {
    const challenge = 'meta-challenge-123';
    expect(controller.verify('subscribe', 'test-verify-token', challenge)).toBe(challenge);
  });

  it('throws ForbiddenException when verify_token is invalid', () => {
    expect(() => controller.verify('subscribe', 'wrong-token', 'meta-challenge-123')).toThrow(
      ForbiddenException,
    );
    expect(() => controller.verify('subscribe', 'wrong-token', 'meta-challenge-123')).toThrow(
      'Invalid verification token',
    );
  });
});
