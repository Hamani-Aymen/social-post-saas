import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import {
  AvailablePage,
  FacebookPort,
  PublishPostInput,
  PublishPostResult,
  SendMessageInput,
  SendMessageResult,
  SubscribePageMessagesInput,
} from '../domain/ports/facebook.port';

/**
 * In-memory fake Facebook adapter for the v1 prototype.
 * Returns two pages so the connect picker path is exercisable.
 * Swap for RealFacebookAdapter via FACEBOOK_ADAPTER env when Meta credentials exist.
 */
@Injectable()
export class FakeFacebookAdapter implements FacebookPort {
  async listAvailablePages(_userAccessToken?: string): Promise<AvailablePage[]> {
    return [
      {
        platformPageId: 'fake-page-setif',
        name: 'Boutique Demo Sétif',
        accessToken: 'fake-token-setif',
      },
      {
        platformPageId: 'fake-page-eulma',
        name: 'El Eulma Store',
        accessToken: 'fake-token-eulma',
      },
    ];
  }

  async publishPost(input: PublishPostInput): Promise<PublishPostResult> {
    void input;
    return { platformPostId: `fake_post_${randomUUID().slice(0, 8)}` };
  }

  async sendMessage(input: SendMessageInput): Promise<SendMessageResult> {
    void input;
    return { metaMessageId: `fake_msg_${randomUUID().slice(0, 8)}` };
  }

  async resolveCustomerName(_pageAccessToken: string, customerPsid: string): Promise<string> {
    const suffix = customerPsid.slice(-4) || '0000';
    return `Client ${suffix}`;
  }

  async subscribePageMessages(_input: SubscribePageMessagesInput): Promise<void> {
    // No-op — fake adapter has no Meta subscription surface.
  }
}
