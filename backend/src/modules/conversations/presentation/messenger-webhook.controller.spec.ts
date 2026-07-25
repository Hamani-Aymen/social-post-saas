import { ForbiddenException } from '@nestjs/common';
import { MessengerWebhookController } from './messenger-webhook.controller';
import { ReceiveIncomingMessageUseCase } from '../application/use-cases/receive-incoming-message.use-case';

describe('MessengerWebhookController.verify', () => {
  const receiveIncoming = {
    execute: jest.fn(),
  } as unknown as ReceiveIncomingMessageUseCase;

  let controller: MessengerWebhookController;
  const previousVerifyToken = process.env.MESSENGER_VERIFY_TOKEN;

  beforeEach(() => {
    process.env.MESSENGER_VERIFY_TOKEN = 'test-verify-token';
    controller = new MessengerWebhookController(receiveIncoming);
  });

  afterEach(() => {
    if (previousVerifyToken === undefined) {
      delete process.env.MESSENGER_VERIFY_TOKEN;
    } else {
      process.env.MESSENGER_VERIFY_TOKEN = previousVerifyToken;
    }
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
