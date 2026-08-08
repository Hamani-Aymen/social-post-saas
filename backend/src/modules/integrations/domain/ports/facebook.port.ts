/**
 * Port for Facebook / Meta Graph API operations.
 *
 * FakeFacebookAdapter implements this for the prototype.
 * RealFacebookAdapter will swap in behind the same token when Meta credentials exist.
 */
export interface AvailablePage {
  platformPageId: string;
  name: string;
  accessToken: string;
}

export interface PublishPostInput {
  pageAccessToken: string;
  content: string;
  /** Multi-photo paths (empty when publishing video or text-only). */
  photoPaths: string[];
  /** Single video path; mutually exclusive with non-empty photoPaths. */
  videoPath?: string | null;
}

export interface PublishPostResult {
  platformPostId: string;
}

export interface SendMessageInput {
  pageAccessToken: string;
  customerPsid: string;
  text: string;
}

export interface SendMessageResult {
  metaMessageId: string;
}

export interface FacebookPort {
  listAvailablePages(userAccessToken?: string): Promise<AvailablePage[]>;
  publishPost(input: PublishPostInput): Promise<PublishPostResult>;
  sendMessage(input: SendMessageInput): Promise<SendMessageResult>;
  /** Display name for inbox; falls back to `Client {last4}` when Graph fails. */
  resolveCustomerName(pageAccessToken: string, customerPsid: string): Promise<string>;
}

export const FACEBOOK_PORT = Symbol('FacebookPort');
