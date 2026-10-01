import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { isInboxRealtimeEnabledFlag } from '../../../config/env.validation';
import { AuthJwtVerifier } from '../../auth/infrastructure/auth-jwt-verifier';
import { InboxRealtimeInvalidationInput } from '../application/ports/inbox-realtime.port';

export const INBOX_MESSAGE_EVENT = 'inbox.message.v1';

/**
 * Inbox realtime gateway (ADR-013).
 * Always registered; when INBOX_REALTIME_ENABLED=false reject with realtime_disabled.
 */
@WebSocketGateway({
  namespace: '/inbox',
  transports: ['websocket'],
  cors: { origin: true },
})
export class InboxRealtimeGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private readonly logger = new Logger(InboxRealtimeGateway.name);
  private readonly expiryTimers = new Map<string, NodeJS.Timeout>();

  @WebSocketServer()
  server!: Server;

  constructor(
    private readonly authJwtVerifier: AuthJwtVerifier,
    private readonly config: ConfigService,
  ) {}

  async handleConnection(@ConnectedSocket() client: Socket): Promise<void> {
    if (!isInboxRealtimeEnabledFlag(this.config.get<string>('INBOX_REALTIME_ENABLED'))) {
      client.emit('error', { code: 'realtime_disabled' });
      client.disconnect(true);
      return;
    }

    // Query-string JWT is never read (ADR-013).
    const token =
      typeof client.handshake.auth?.token === 'string' ? client.handshake.auth.token : '';

    try {
      const user = await this.authJwtVerifier.verifyAccessToken(token);
      // Client may have closed while verify awaited — never arm expiry on a dead socket.
      if (!client.connected) {
        return;
      }
      const room = `user:${user.id}`;
      await client.join(room);
      if (!client.connected) {
        return;
      }
      client.data.userId = user.id;
      this.scheduleExpiryDisconnect(client, user.exp);
      this.logger.debug(`socket connected room=${room}`);
    } catch {
      client.emit('error', { code: 'auth_failed' });
      client.disconnect(true);
    }
  }

  handleDisconnect(@ConnectedSocket() client: Socket): void {
    this.clearExpiryTimer(client.id);
  }

  emitInboxMessage(input: InboxRealtimeInvalidationInput): void {
    if (!isInboxRealtimeEnabledFlag(this.config.get<string>('INBOX_REALTIME_ENABLED'))) {
      return;
    }
    const payload = {
      version: 1 as const,
      type: 'inbox.message' as const,
      conversationId: input.conversationId,
      messageId: input.messageId,
    };
    for (const userId of input.recipientUserIds) {
      this.server.to(`user:${userId}`).emit(INBOX_MESSAGE_EVENT, payload);
    }
  }

  private scheduleExpiryDisconnect(client: Socket, expUnixSeconds: number): void {
    this.clearExpiryTimer(client.id);
    const ms = expUnixSeconds * 1000 - Date.now();
    if (ms <= 0) {
      client.emit('error', { code: 'auth_failed' });
      client.disconnect(true);
      return;
    }
    const timer = setTimeout(() => {
      this.expiryTimers.delete(client.id);
      client.emit('error', { code: 'auth_failed' });
      client.disconnect(true);
    }, ms);
    // Avoid keeping the process alive solely for idle sockets in tests.
    if (typeof timer.unref === 'function') {
      timer.unref();
    }
    this.expiryTimers.set(client.id, timer);
  }

  private clearExpiryTimer(socketId: string): void {
    const existing = this.expiryTimers.get(socketId);
    if (existing) {
      clearTimeout(existing);
      this.expiryTimers.delete(socketId);
    }
  }
}
