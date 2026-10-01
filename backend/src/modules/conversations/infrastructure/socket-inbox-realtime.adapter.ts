import { Injectable, Logger } from '@nestjs/common';
import {
  InboxRealtimeInvalidationInput,
  InboxRealtimePort,
} from '../application/ports/inbox-realtime.port';
import { InboxRealtimeGateway } from '../presentation/inbox-realtime.gateway';

/**
 * Emits inbox.message.v1 to user rooms. Never throws to the use case.
 */
@Injectable()
export class SocketInboxRealtimeAdapter implements InboxRealtimePort {
  private readonly logger = new Logger(SocketInboxRealtimeAdapter.name);

  constructor(private readonly gateway: InboxRealtimeGateway) {}

  async publishInboxInvalidation(input: InboxRealtimeInvalidationInput): Promise<void> {
    try {
      this.gateway.emitInboxMessage(input);
    } catch (e) {
      this.logger.warn(
        `inbox realtime emit failed conversationId=${input.conversationId}: ${
          e instanceof Error ? e.message : 'unknown'
        }`,
      );
    }
  }
}
