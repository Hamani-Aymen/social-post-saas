import { Injectable, Logger } from '@nestjs/common';
import {
  InboxRealtimeInvalidationInput,
  InboxRealtimePort,
} from '../application/ports/inbox-realtime.port';

/** Kill switch / disabled path — never emits. */
@Injectable()
export class NoOpInboxRealtimeAdapter implements InboxRealtimePort {
  private readonly logger = new Logger(NoOpInboxRealtimeAdapter.name);

  async publishInboxInvalidation(input: InboxRealtimeInvalidationInput): Promise<void> {
    this.logger.debug(
      `noop inbox invalidation conversationId=${input.conversationId} messageId=${input.messageId}`,
    );
  }
}
