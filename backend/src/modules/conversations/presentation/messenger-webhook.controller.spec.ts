import { ForbiddenException, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac } from 'crypto';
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

describe('MessengerWebhookController.receive', () => {
  const receiveIncoming = {
    execute: jest.fn().mockResolvedValue(undefined),
  } as unknown as ReceiveIncomingMessageUseCase;

  function buildController(env: Record<string, string | undefined>): MessengerWebhookController {
    const config = {
      get: jest.fn((key: string, defaultValue?: string) => {
        if (key in env) {
          return env[key];
        }
        return defaultValue;
      }),
    } as unknown as ConfigService;
    return new MessengerWebhookController(receiveIncoming, config);
  }

  it('allows unsigned POST when adapter is fake and secret unset', async () => {
    const controller = buildController({ FACEBOOK_ADAPTER: 'fake' });
    const req = { rawBody: Buffer.from('{}'), body: {} } as Parameters<
      MessengerWebhookController['receive']
    >[0];
    await expect(controller.receive(req, undefined)).resolves.toEqual({ status: 'ok' });
  });

  it('returns 503 when adapter is real and FACEBOOK_APP_SECRET is missing', async () => {
    const controller = buildController({ FACEBOOK_ADAPTER: 'real' });
    const req = { rawBody: Buffer.from('{}'), body: {} } as Parameters<
      MessengerWebhookController['receive']
    >[0];
    await expect(controller.receive(req, undefined)).rejects.toThrow(ServiceUnavailableException);
  });

  it('rejects unsigned POST when adapter is real and secret is set', async () => {
    const controller = buildController({
      FACEBOOK_ADAPTER: 'real',
      FACEBOOK_APP_SECRET: 'app-secret',
    });
    const req = { rawBody: Buffer.from('{}'), body: {} } as Parameters<
      MessengerWebhookController['receive']
    >[0];
    await expect(controller.receive(req, undefined)).rejects.toThrow(ForbiddenException);
  });

  it('accepts valid signature when adapter is real', async () => {
    const secret = 'app-secret';
    const body = Buffer.from('{"object":"page"}');
    const controller = buildController({
      FACEBOOK_ADAPTER: 'real',
      FACEBOOK_APP_SECRET: secret,
    });
    const digest = createHmac('sha256', secret).update(body).digest('hex');
    const req = { rawBody: body, body: {} } as Parameters<MessengerWebhookController['receive']>[0];
    await expect(controller.receive(req, `sha256=${digest}`)).resolves.toEqual({ status: 'ok' });
  });
});
