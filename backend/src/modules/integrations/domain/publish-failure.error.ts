/**
 * Publish-path failure that may carry a stable client `code` (e.g. VIDEO_PROCESSING_TIMEOUT).
 * `phase` is internal telemetry only — never exposed on the HTTP contract.
 */
export class PublishFailureError extends Error {
  constructor(
    message: string,
    public readonly code?: string,
    public readonly graphVideoId?: string,
    /** Where the timeout/failure occurred; used to avoid false ghost logs. */
    public readonly phase?: 'transfer' | 'poll',
  ) {
    super(message);
    this.name = 'PublishFailureError';
  }
}

/** Stable client error codes for publish (exact strings). */
export const PUBLISH_ERROR_CODES = {
  VIDEO_PROCESSING_TIMEOUT: 'VIDEO_PROCESSING_TIMEOUT',
  VIDEO_PUBLISH_DISABLED: 'VIDEO_PUBLISH_DISABLED',
} as const;
