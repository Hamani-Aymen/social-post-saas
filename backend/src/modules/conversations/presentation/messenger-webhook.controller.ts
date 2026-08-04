import {
  Controller,
  ForbiddenException,
  Get,
  Headers,
  HttpCode,
  Logger,
  Post as HttpPost,
  Query,
  RawBodyRequest,
  Req,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiExcludeController, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { ReceiveIncomingMessageUseCase } from '../application/use-cases/receive-incoming-message.use-case';
import { verifyMessengerSignature } from '../infrastructure/messenger-signature';
import { MessengerWebhookBody, parseIncomingMessages } from './messenger-webhook.payload';

/**
 * Meta Messenger webhook — verify handshake + signed receive into the inbox.
 */
@ApiTags('webhooks')
@ApiExcludeController()
@Controller({ path: 'webhooks/messenger', version: '1' })
export class MessengerWebhookController {
  private readonly logger = new Logger(MessengerWebhookController.name);

  constructor(
    private readonly receiveIncoming: ReceiveIncomingMessageUseCase,
    private readonly config: ConfigService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Meta webhook verify handshake' })
  verify(
    @Query('hub.mode') mode: string,
    @Query('hub.verify_token') verifyToken: string,
    @Query('hub.challenge') challenge: string,
  ): string {
    const expected = this.config.get<string>('MESSENGER_VERIFY_TOKEN') ?? 'dev-verify-token';
    if (mode === 'subscribe' && verifyToken === expected) {
      return challenge ?? '';
    }
    throw new ForbiddenException('Invalid verification token');
  }

  @HttpPost()
  @HttpCode(200)
  @ApiOperation({ summary: 'Receive Messenger webhook events' })
  async receive(
    @Req() req: RawBodyRequest<Request>,
    @Headers('x-hub-signature-256') signature: string | undefined,
  ): Promise<{ status: 'ok' }> {
    const adapter = this.config.get<string>('FACEBOOK_ADAPTER', 'fake');
    const appSecret = this.config.get<string>('FACEBOOK_APP_SECRET')?.trim();

    if (adapter === 'real') {
      if (!appSecret) {
        throw new ServiceUnavailableException(
          'FACEBOOK_APP_SECRET required when FACEBOOK_ADAPTER=real',
        );
      }
      const raw = req.rawBody;
      if (!raw || !verifyMessengerSignature(raw, signature, appSecret)) {
        throw new ForbiddenException('Invalid Messenger signature');
      }
    } else if (appSecret) {
      const raw = req.rawBody;
      if (!raw || !verifyMessengerSignature(raw, signature, appSecret)) {
        throw new ForbiddenException('Invalid Messenger signature');
      }
    }

    const body = (req.body ?? {}) as MessengerWebhookBody;
    const events = parseIncomingMessages(body);
    for (const event of events) {
      try {
        await this.receiveIncoming.execute(event);
      } catch (err) {
        this.logger.error(
          `Failed to store inbound message ${event.metaMessageId}: ${
            err instanceof Error ? err.message : String(err)
          }`,
        );
      }
    }

    return { status: 'ok' };
  }
}
